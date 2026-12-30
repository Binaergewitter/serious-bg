#!/usr/bin/env node

/**
 * Hugo Site Tests
 * 
 * Tests for the Binärgewitter Hugo site to ensure:
 * - All audio links are valid
 * - RSS feeds validate
 * - Search index is properly formatted
 * - All pages build correctly
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');
const vm = require('vm');
const os = require('os');
const { execFileSync } = require('child_process');

// Test configuration
const PUBLIC_DIR = path.join(__dirname, '../public');
const TESTS = {
    passed: 0,
    failed: 0,
    errors: []
};

// Helper: Make HTTP/HTTPS request
function fetchUrl(url, timeout = 5000) {
    return new Promise((resolve, reject) => {
        const client = url.startsWith('https') ? https : http;
        const req = client.get(url, { timeout }, (res) => {
            if (res.statusCode >= 200 && res.statusCode < 400) {
                resolve({ status: res.statusCode, headers: res.headers });
            } else {
                reject(new Error(`HTTP ${res.statusCode}`));
            }
        });
        req.on('error', reject);
        req.on('timeout', () => {
            req.destroy();
            reject(new Error('Timeout'));
        });
    });
}

// Helper: Test assertion
function assert(condition, message) {
    if (condition) {
        TESTS.passed++;
        console.log(`✅ ${message}`);
    } else {
        TESTS.failed++;
        TESTS.errors.push(message);
        console.error(`❌ ${message}`);
    }
}

function testAccessibleNames() {
    const home = fs.readFileSync(path.join(PUBLIC_DIR, "index.html"), "utf8");
    assert(/<img class="?header-logo"? alt(?:="")?(?=\s|>)/.test(home), "Decorative header logo explicitly has empty alt text");
    assert(/<input id="?search-input"?[^>]+aria-label="Folgen durchsuchen"/.test(home), "Episode search has a German accessible name");
    const labels = [...home.matchAll(/aria-label="(Weiterlesen: [^"]+)"/g)].map(match => match[1]);
    assert(labels.length > 1 && new Set(labels).size === labels.length, "Read-more links have distinct episode-specific names");
}

// Test 1: Search index is valid JSON
function testSearchIndex() {
    console.log('\n📋 Testing search index...');
    const indexPath = path.join(PUBLIC_DIR, 'index.json');

    try {
        const content = fs.readFileSync(indexPath, 'utf8');
        const data = JSON.parse(content);

        assert(Array.isArray(data), 'Search index is an array');
        assert(data.length > 0, `Search index contains ${data.length} entries`);

        // Check structure of first entry
        if (data.length > 0) {
            const first = data[0];
            assert(first.title, 'Search entries have title field');
            assert(first.permalink, 'Search entries have permalink field');
            assert(first.content, 'Search entries have content field');
        }

        // Check for specific known content
        const hasCephPost = data.some(item => item.title && item.title.includes('356'));
        assert(hasCephPost, 'Search index includes Talk #356 (Ceph post)');

    } catch (err) {
        assert(false, `Search index is valid JSON: ${err.message}`);
    }
}

// Test 2: RSS feeds are valid XML
function testRSSFeeds() {
    console.log('\n📡 Testing RSS feeds...');

    const feedDirs = [
        'podcast_feed/all/mp3',
        'podcast_feed/talk/mp3',
        'podcast_feed/spezial/mp3',
        'podcast_feed/talk/opus',
        'podcast_feed/all/mp3/archive'
    ];

    feedDirs.forEach(dir => {
        const feedPath = path.join(PUBLIC_DIR, dir, 'rss.xml');

        if (fs.existsSync(feedPath)) {
            try {
                const content = fs.readFileSync(feedPath, 'utf8');

                // Basic XML validation
                assert(content.startsWith('<?xml'), `${dir}/rss.xml starts with XML declaration`);
                assert(content.includes('<rss'), `${dir}/rss.xml contains RSS tag`);
                assert(content.includes('<channel>'), `${dir}/rss.xml contains channel tag`);
                assert(content.includes('</rss>'), `${dir}/rss.xml is properly closed`);

                // Check for required podcast elements
                assert(content.includes('<enclosure'), `${dir}/rss.xml contains enclosures`);
                assert(content.includes('download.binaergewitter.de'), `${dir}/rss.xml has audio URLs`);

                // Every enclosure length must be a plain integer. A Go format
                // error such as %!f(int=0) used to leak into the feed here.
                const lengths = content.match(/<enclosure[^>]*\slength="([^"]*)"/g) || [];
                const badLengths = lengths.filter(l => !/length="\d+"/.test(l));
                assert(badLengths.length === 0,
                    `${dir}/rss.xml enclosure lengths are all integers (${badLengths.length} bad of ${lengths.length})`);

                // Verify base feed has at most 100 items
                const isBaseFeed = !dir.match(/\/archive$/);
                if (isBaseFeed) {
                    const itemCount = (content.match(/<item>/g) || []).length;
                    assert(itemCount <= 100, `${dir}/rss.xml (base feed) has at most 100 items (found ${itemCount})`);
                }

                // Verify archive feed exists and has items
                if (dir.endsWith('/archive')) {
                    const itemCount = (content.match(/<item>/g) || []).length;
                    assert(itemCount > 0, `${dir}/rss.xml (archive feed) has items (found ${itemCount})`);
                }

            } catch (err) {
                assert(false, `${dir}/rss.xml is valid: ${err.message}`);
            }
        } else {
            assert(false, `${dir}/rss.xml exists`);
        }
    });
}

function testEnclosureSizes() {
    const mimeTypes = {
        mp3: "audio/mpeg", ogg: "audio/ogg", opus: "audio/ogg", m4a: "audio/mp4",
    };
    for (const codec of Object.keys(mimeTypes)) {
        const feed = fs.readFileSync(path.join(PUBLIC_DIR, "podcast_feed", "all", codec, "archive/rss.xml"), "utf8");
        const enclosures = [...feed.matchAll(/<enclosure url="([^"]+)" length="(\d+)" type="([^"]+)"\s*\/>/g)];
        assert(enclosures.length > 300 && enclosures.every(([, url, size, type]) =>
            Number(size) > 0 && type === mimeTypes[new URL(url).pathname.split(".").pop()]),
        `All ${codec} archive enclosures have a positive size and the correct MIME type`);
    }
    for (const [feed, file, size, type, episode] of [
        ["all/mp3", "2017-03-16.Binaergewitter.Talk.168.mp3", 74928269, "audio/mpeg",
            "2017/03/18/binaergewitter-talk-number-168-jute-phone"],
        ["spezial/m4a", "2015-04-28.Binaergewitter.Spezial.6.m4a", 82465279, "audio/mp4",
            "2015/04/30/binaergewitter-spezial-number-6-programmiersprachen-2015"],
        ["all/opus", "2025-09-29.Binaergewitter.Talk.367.mp3", 130976418, "audio/mpeg",
            "2025/09/30/binaergewitter-talk-number-367-dabei"],
    ]) {
        const url = `https://download.binaergewitter.de/${file}`;
        const xml = fs.readFileSync(path.join(PUBLIC_DIR, "podcast_feed", feed, "archive/rss.xml"), "utf8");
        assert(xml.includes(`<enclosure url="${url}" length="${size}" type="${type}"`),
            `Enclosure metadata matches verified file ${file}`);

        const html = fs.readFileSync(path.join(PUBLIC_DIR, episode, "index.html"), "utf8");
        const audio = html.match(/podlovePlayer\([^,]+,\s*\{"?audio"?:\s*(\[[^\]]*\])/);
        const files = audio ? vm.runInNewContext(audio[1], {}, { timeout: 1000 }) : [];
        const matches = files.filter(file => file.url === url);
        assert(matches.length > 0 && matches.every(file => file.size === size && file.mimeType === type),
            `Podlove uses the same media metadata for ${file}`);

        const jsonLd = html.match(/<script type="?application\/ld\+json"?>(.*?)<\/script>/s);
        const media = jsonLd ? JSON.parse(jsonLd[1]).associatedMedia.filter(file => file.contentUrl === url) : [];
        assert(media.length > 0 && media.every(file => file.encodingFormat === type),
            `JSON-LD uses the same MIME type for ${file}`);
    }
}

// Test 3: Audio links are accessible (sample check)
async function testAudioLinks() {
    console.log('\n🎵 Testing audio links (sample)...');

    const feedPath = path.join(PUBLIC_DIR, 'podcast_feed/all/mp3/rss.xml');

    if (!fs.existsSync(feedPath)) {
        assert(false, 'Feed exists for audio link testing');
        return;
    }

    const content = fs.readFileSync(feedPath, 'utf8');
    const urlMatches = content.match(/https:\/\/download\.binaergewitter\.de\/[^"<]+\.mp3/g);

    if (!urlMatches || urlMatches.length === 0) {
        assert(false, 'Found audio URLs in feed');
        return;
    }

    // Test first 3 audio links
    const samplesToTest = urlMatches.slice(0, 3);

    for (const url of samplesToTest) {
        try {
            const result = await fetchUrl(url);
            assert(
                result.status === 200,
                `Audio file accessible: ${url.split('/').pop()}`
            );
        } catch (err) {
            assert(false, `Audio file accessible: ${url.split('/').pop()} - ${err.message}`);
        }
    }
}

// Test 4: Critical pages exist
// Test 3: Navigation links resolve to existing files
function testNavigationLinks() {
    console.log('\n🧭 Testing navigation links...');
    const indexContent = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');

    // Strip script and style tags to avoid false positives (like search templates)
    const cleanContent = indexContent
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<style[\s\S]*?<\/style>/gi, '');

    // Scan the whole page for internal hrefs
    const hrefMatches = cleanContent.matchAll(/\bhref=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g);

    for (const match of hrefMatches) {
        const href = match[1] || match[2] || match[3];

        // Skip absolute external links or special protocols
        if (href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('irc:') || href.startsWith('#')) continue;

        // Path to check
        let checkPath = href;
        if (checkPath.endsWith('/')) {
            checkPath += 'index.html';
        }
        if (checkPath.startsWith('/')) {
            checkPath = checkPath.substring(1);
        }

        const fullPath = path.join(PUBLIC_DIR, checkPath);
        assert(fs.existsSync(fullPath), `Navigation link "${href}" resolves to ${fullPath}`);
        console.log(`✅ Navigation link "${href}" exists`);
    }
}

function testKeyboardNavigation() {
    const html = fs.readFileSync(path.join(PUBLIC_DIR, "index.html"), "utf8");
    assert(/<body[^>]*>\s*<a[^>]+href=["']?#hauptinhalt/.test(html), "Skip link is the first element in the body");
    assert(/<main[^>]+id="?hauptinhalt"?[^>]+tabindex="?-1"?/.test(html), "Skip link targets a focusable main landmark");
    assert(/<nav[^>]+aria-label="?Hauptnavigation"?/.test(html), "Main navigation landmark has a name");
}

// Test 5: Navigation links don't contain %20 or spaces
function testNoEncodedSpaces() {
    console.log('\n🔗 Testing all HTML files for URL encoding issues...');

    const getAllHtmlFiles = (dir, fileList = []) => {
        const files = fs.readdirSync(dir);
        files.forEach(file => {
            const filePath = path.join(dir, file);
            if (fs.statSync(filePath).isDirectory()) {
                getAllHtmlFiles(filePath, fileList);
            } else if (file.endsWith('.html')) {
                fileList.push(filePath);
            }
        });
        return fileList;
    };

    const htmlFiles = getAllHtmlFiles(PUBLIC_DIR);
    console.log(`  Found ${htmlFiles.length} HTML files to scan.`);
    let totalBadLinks = 0;
    const allBadLinks = [];

    htmlFiles.forEach(filePath => {
        const content = fs.readFileSync(filePath, 'utf8');
        const relPath = path.relative(PUBLIC_DIR, filePath);

        // Check for %20 or literal spaces anywhere in href, src, or window.podcastData
        // Improved regex to handle quoted and unquoted attributes in minified HTML
        const matches = content.match(/(?:href|src|url)\s*[:=]\s*(?:"[^"]*"|'[^']*'|[^>\s]+)/gi) || [];

        const badLinks = matches.filter(match => {
            // Extract the actual URL part
            const valuePart = match.match(/[:=]\s*(?:"([^"]*)"|'([^']*)'|([^>\s]+))/);
            if (!valuePart) return false;
            const url = (valuePart[1] || valuePart[2] || valuePart[3] || '').trim();

            // Only check internal links or podcast data links
            const isInternal = !url.includes('://') && !url.startsWith('mailto:') && !url.startsWith('irc:');
            const isPodcastData = url.includes('podcast_feed');
            const isExplicitBad = url.includes('%20') || url.includes(' ');

            return (isInternal || isPodcastData) && isExplicitBad && !url.startsWith('data:');
        });

        if (badLinks.length > 0) {
            totalBadLinks += badLinks.length;
            allBadLinks.push({ file: relPath, links: badLinks });
        }
    });

    assert(
        totalBadLinks === 0,
        `No HTML files contain links with spaces or %20 (found ${totalBadLinks} across ${allBadLinks.length} files)`
    );

    if (allBadLinks.length > 0) {
        console.log('  Invalid links sample:');
        allBadLinks.slice(0, 3).forEach(item => {
            console.log(`    ${item.file}:`, item.links.slice(0, 3));
        });
    }
}

// Test 6: Isso comments use relative paths without trailing slashes
function testIssoComments() {
    console.log('\n💬 Testing Isso comments configuration...');

    // Find a post page to test
    const postDirs = fs.readdirSync(PUBLIC_DIR)
        .filter(f => /^\d{4}$/.test(f)); // Year directories

    if (postDirs.length === 0) {
        console.log('⚠️  No post directories found to test Isso');
        return;
    }

    // Find first post HTML file
    let testPostPath = null;
    for (const year of postDirs.slice(0, 3)) {
        const yearPath = path.join(PUBLIC_DIR, year);
        const months = fs.readdirSync(yearPath).filter(f => fs.statSync(path.join(yearPath, f)).isDirectory());

        for (const month of months.slice(0, 2)) {
            const monthPath = path.join(yearPath, month);
            const days = fs.readdirSync(monthPath).filter(f => fs.statSync(path.join(monthPath, f)).isDirectory());

            for (const day of days.slice(0, 2)) {
                const dayPath = path.join(yearPath, month, day);
                const posts = fs.readdirSync(dayPath).filter(f => fs.statSync(path.join(dayPath, f)).isDirectory());

                if (posts.length > 0) {
                    testPostPath = path.join(dayPath, posts[0], 'index.html');
                    break;
                }
            }
            if (testPostPath) break;
        }
        if (testPostPath) break;
    }

    if (!testPostPath || !fs.existsSync(testPostPath)) {
        console.log('⚠️  Could not find a post to test Isso configuration');
        return;
    }

    const content = fs.readFileSync(testPostPath, 'utf8');

    // Check for isso-thread element with data-isso-id (handles quoted or unquoted attributes)
    const idMatch = content.match(/id=(?:"isso-thread"|isso-thread)/);
    const dataMatch = content.match(/data-isso-id=(?:"([^"]+)"|([^>\s]+))/);

    if (idMatch && dataMatch) {
        const issoId = dataMatch[1] || dataMatch[2];

        // Should be a relative path
        assert(
            issoId.startsWith('/'),
            'Isso data-isso-id uses relative path (starts with /)'
        );

        // Should NOT have trailing slash (comments stored without it)
        assert(
            !issoId.endsWith('/'),
            'Isso data-isso-id has no trailing slash (matches comment storage format)'
        );

        // Should NOT contain domain or port
        assert(
            !issoId.includes('://') && !issoId.includes(':8080'),
            'Isso data-isso-id contains no domain or port'
        );
    } else {
        console.log('⚠️  Could not find isso-thread element in post');
    }
}

// Test 7: RSS GUIDs use relative URLs for stability
function testRSSGUIDs() {
    console.log('\n📻 Testing RSS feed GUID format...');

    const feedPath = path.join(PUBLIC_DIR, 'rss.xml');

    if (!fs.existsSync(feedPath)) {
        assert(false, 'RSS feed exists');
        return;
    }

    const content = fs.readFileSync(feedPath, 'utf8');

    // Find all GUIDs in the feed
    const guidMatches = content.match(/<guid[^>]*>([^<]+)<\/guid>/g);

    if (!guidMatches || guidMatches.length === 0) {
        assert(false, 'RSS feed contains GUIDs');
        return;
    }

    // Check first few GUIDs
    let validCount = 0;
    let trailingSlashCount = 0;

    guidMatches.slice(0, 5).forEach(guidTag => {
        const guidMatch = guidTag.match(/<guid[^>]*>([^<]+)<\/guid>/);
        if (guidMatch) {
            const guid = guidMatch[1];
            // Should be absolute URL (to match Serious CMS)
            // Should NOT have trailing slash
            if (guid.startsWith('http') && !guid.endsWith('/')) {
                validCount++;
            }
            if (guid.endsWith('/')) {
                trailingSlashCount++;
            }
        }
    });

    assert(
        validCount > 0 && trailingSlashCount === 0,
        `RSS GUIDs match Serious CMS format (absolute, no trailing slash). Found ${validCount} valid, ${trailingSlashCount} with trailing slashes.`
    );

    // The slash-less GUID is not the canonical URL (<link> is), so it must
    // not claim to be a permalink. Without the attribute it defaults to true.
    ['rss.xml', 'podcast_feed/all/mp3/rss.xml'].forEach(feed => {
        const feedContent = fs.readFileSync(path.join(PUBLIC_DIR, feed), 'utf8');
        const guids = feedContent.match(/<guid[^>]*>/g) || [];
        const permalinkGuids = guids.filter(g => !g.includes('isPermaLink="false"'));
        assert(guids.length > 0 && permalinkGuids.length === 0,
            `${feed} GUIDs are all isPermaLink="false" (${permalinkGuids.length} of ${guids.length} without)`);
    });
}

// Test 7b: category feeds only contain episodes of that category
function testCategoryFeedScope() {
    console.log('\n🏷️  Testing category feed scope...');

    ['spezial', 'westcoast'].forEach(cat => {
        const feedPath = path.join(PUBLIC_DIR, 'categories', cat, 'rss.xml');
        if (!fs.existsSync(feedPath)) {
            assert(false, `categories/${cat}/rss.xml exists`);
            return;
        }
        const content = fs.readFileSync(feedPath, 'utf8');
        const titles = [...content.matchAll(/<item>\s*<title>([^<]*)<\/title>/g)].map(m => m[1]);
        const talkTitles = titles.filter(t => /Binärgewitter Talk/i.test(t));
        assert(titles.length > 0 && talkTitles.length === 0,
            `categories/${cat}/rss.xml has only ${cat} episodes (${titles.length} items, ${talkTitles.length} Talk episodes)`);
    });
}

// Test 7c: list-page feeds other than category terms keep the site-wide posts
function testListFeedsNotEmpty() {
    console.log('\n📰 Testing list page feeds are not empty...');

    ['rss.xml', 'post/rss.xml', 'pages/rss.xml', 'podcast_feed/rss.xml', 'categories/rss.xml'].forEach(feed => {
        const feedPath = path.join(PUBLIC_DIR, feed);
        if (!fs.existsSync(feedPath)) {
            assert(false, `${feed} exists`);
            return;
        }
        const itemCount = (fs.readFileSync(feedPath, 'utf8').match(/<item>/g) || []).length;
        assert(itemCount > 0, `${feed} has items (found ${itemCount})`);
    });
}

// Test 8: RSS feeds don't contain %20
function testRSSNoEncodedSpaces() {
    console.log('\n📡 Testing RSS feeds for URL encoding issues...');

    const feeds = [
        'rss.xml',
        'podcast_feed/all/mp3/rss.xml',
        'podcast_feed/talk/mp3/rss.xml'
    ];

    feeds.forEach(feed => {
        const feedPath = path.join(PUBLIC_DIR, feed);
        if (fs.existsSync(feedPath)) {
            const content = fs.readFileSync(feedPath, 'utf8');
            // Check for %20 in url="" or link=""
            const urlMatches = content.match(/(url|link)="[^"]*"/g) || [];
            const encodedSpaceUrls = urlMatches.filter(url => url.includes('%20'));

            assert(
                encodedSpaceUrls.length === 0,
                `No URLs in ${feed} contain %20 encoding (found ${encodedSpaceUrls.length})`
            );
            console.log(`✅ No URLs in ${feed} contain %20 encoding`);
            if (encodedSpaceUrls.length > 0) {
                console.log(`  Found %20 in ${feed}:`, encodedSpaceUrls.slice(0, 3));
            }
        }
    });
}

function testSitemap() {
    console.log('\n🗺️  Testing sitemap...');
    const sitemap = fs.readFileSync(path.join(PUBLIC_DIR, "sitemap.xml"), "utf8");
    const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
    assert(locations.length > 0 && locations.every(url => url.endsWith("/")), "Sitemap contains canonical HTML URLs");
    for (const route of ["", "archives/", "pages/abonnieren/"]) {
        const html = fs.readFileSync(path.join(PUBLIC_DIR, route, "index.html"), "utf8");
        // ?.[1]: a page without a canonical link should fail the assert, not crash the run.
        const canonical = html.match(/<link rel="?canonical"? href="?([^" >]+)/)?.[1];
        assert(canonical && locations.includes(canonical), `Sitemap includes canonical URL for /${route}`);
    }
    const home = fs.readFileSync(path.join(PUBLIC_DIR, "index.html"), "utf8");
    const subscribe = fs.readFileSync(path.join(PUBLIC_DIR, "pages/abonnieren/index.html"), "utf8");
    assert(home.includes("/podcast_feed/all/mp3/rss.xml") && subscribe.includes("/podcast_feed/all/mp3/rss.xml"), "Feed subscription links remain available");
}

// Test 9: Social tags in <head>
function testSocialTags() {
    console.log('\n📱 Testing social meta tags...');
    const indexContent = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');

    // Check og:image and twitter:image use HTTPS
    const ogImageMatch = indexContent.match(/property="og:image" content="([^"]+)"/);
    const twitterImageMatch = indexContent.match(/name="twitter:image" content="([^"]+)"/);

    if (ogImageMatch) {
        assert(ogImageMatch[1].startsWith('https://'), `og:image uses HTTPS: ${ogImageMatch[1]}`);
        console.log('✅ og:image uses HTTPS');
    }
    if (twitterImageMatch) {
        assert(twitterImageMatch[1].startsWith('https://'), `twitter:image uses HTTPS: ${twitterImageMatch[1]}`);
        console.log('✅ twitter:image uses HTTPS');
    }

    // Check og:url matches the real page URL (Hugo emits trailing slashes).
    // A slash-less URL costs every share/crawler a redirect through nginx.
    const ogUrlMatch = indexContent.match(/property="og:url" content="([^"]+)"/);
    if (ogUrlMatch) {
        assert(ogUrlMatch[1].endsWith('/'), `og:url has trailing slash: ${ogUrlMatch[1]}`);
        console.log('✅ og:url has trailing slash');
    }
}

function testHomeAndArchiveMetadata() {
    const home = fs.readFileSync(path.join(PUBLIC_DIR, "index.html"), "utf8");
    const archive = fs.readFileSync(path.join(PUBLIC_DIR, "archives/index.html"), "utf8");
    assert(home.includes("<title>Binärgewitter – Deutschsprachiger Tech-Podcast</title>"), "Home has a German podcast title");
    assert(archive.includes("<title>Alle Podcast-Folgen - Binärgewitter</title>"), "Archive has its own German title");
    assert(/<meta name=["']?description["']? content="Binärgewitter ist ein deutschsprachiger Podcast/.test(home), "Home describes the show");
    assert(/<meta name=["']?description["']? content="Alle Folgen von Binärgewitter im Archiv/.test(archive), "Archive describes the episode collection");
}

// Test 9b: <meta charset> must sit inside the first 1024 bytes of the document
function testCharsetPosition() {
    console.log('\n🔤 Testing charset declaration position...');
    const indexContent = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
    const offset = Buffer.byteLength(indexContent.split(/<meta charset/i)[0], 'utf8');
    assert(indexContent.match(/<meta charset/i) && offset < 1024,
        `<meta charset> appears within the first 1024 bytes (at byte ${offset})`);
}

function testInitialStylesheets() {
    const html = fs.readFileSync(path.join(PUBLIC_DIR, "index.html"), "utf8");
    const head = html.split("</head>")[0];
    for (const css of ["bootstrap-3.2.0/css/bootstrap.min.css", "css/iconfont/style.css", "css/pre.css", "css/github-ribbon.css", "css/navbar.css"]) {
        assert(head.includes(`href=/${css}`) || head.includes(`href="/${css}"`), `Loads /${css} directly in the head`);
        assert(fs.existsSync(path.join(PUBLIC_DIR, css)), `Serves /${css} locally`);
    }
}

// Test 10: RSS Metadata (HTTPS and lastBuildDate)
function testRSSMetadata() {
    console.log('\n📡 Testing RSS metadata...');
    const rssContent = fs.readFileSync(path.join(PUBLIC_DIR, 'rss.xml'), 'utf8');

    // Check itunes:image uses HTTPS
    const itunesImageMatch = rssContent.match(/<itunes:image href="([^"]+)"/);
    if (itunesImageMatch) {
        assert(itunesImageMatch[1].startsWith('https://'), `itunes:image uses HTTPS: ${itunesImageMatch[1]}`);
        console.log('✅ itunes:image uses HTTPS');
    }

    // Check lastBuildDate exists
    assert(rssContent.includes('<lastBuildDate>'), 'RSS contains lastBuildDate');
    console.log('✅ RSS contains lastBuildDate');
}

// Test 11: Nginx Configuration (Redirects)
function testNginxConfig() {
    console.log('\n⚙️ Testing Nginx configuration...');
    const nginxPath = path.join(process.cwd(), 'nginx.conf');
    if (fs.existsSync(nginxPath)) {
        const content = fs.readFileSync(nginxPath, 'utf8');
        assert(content.includes('rewrite ^/blog/(.*)$ /$1 permanent;'), 'Nginx contains /blog/ redirect');
        console.log('✅ Nginx contains legacy /blog/ redirect');
        assert(/^\s*brotli_static on;/m.test(content), 'Nginx serves pre-built Brotli files');
    }

    // The Brotli files nginx serves are only there if the Dockerfile builds them
    const dockerfile = fs.readFileSync(path.join(__dirname, '../Dockerfile'), 'utf8');
    const brotliRun = /RUN brotli(?:.*\\\n)*.*/.exec(dockerfile);
    assert(brotliRun && brotliRun[0].includes('/usr/share/nginx/html/index.json'), 'Dockerfile pre-compresses the search index with Brotli');
}

// Test 12: Latest show endpoint exists and is dynamic
function testLatestShow() {
    console.log('\n🔢 Testing latest-show...');
    const latestShowPath = path.join(PUBLIC_DIR, 'latest-show');

    if (fs.existsSync(latestShowPath)) {
        try {
            const content = fs.readFileSync(latestShowPath, 'utf8').trim();
            assert(/^\d+$/.test(content), `latest-show contains a number: ${content}`);

            // Look for the latest published talk post in the articles directory.
            // Hugo excludes future-dated posts unless --buildFuture is used, so the
            // source-side expectation needs to mirror that behavior.
            const articlesDir = path.join(__dirname, '../articles');
            const today = new Date().toISOString().slice(0, 10);
            const files = fs.readdirSync(articlesDir)
                .filter(f => f.endsWith('.md') || f.endsWith('.markdown'))
                .sort()
                .reverse();

            // Find the latest talk article
            let expectedNumber = null;
            for (const file of files) {
                const fileContent = fs.readFileSync(path.join(articlesDir, file), 'utf8');
                // hugo.toml configures publishDate from :filename, so mirror
                // Hugo's future-post filtering using the filename date.
                const publishDate = file.match(/^(\d{4}-\d{2}-\d{2})/i)?.[1];
                if (publishDate && publishDate > today) {
                    continue;
                }

                if (fileContent.match(/categories:\s*talk/)) {
                    const titleMatch = fileContent.match(/title:.*#(\d+)/m);
                    if (titleMatch) {
                        expectedNumber = titleMatch[1];
                        break;
                    }
                }
            }
            if (expectedNumber) {
                assert(content === expectedNumber, `latest-show number ${content} matches latest talk article's number ${expectedNumber}`);
            }
        } catch (err) {
            assert(false, `latest-show is readable: ${err.message}`);
        }
    } else {
        assert(false, 'latest-show exists');
    }
}


function testTopicGuides() {
    const archive = fs.readFileSync(path.join(PUBLIC_DIR, "archives/index.html"), "utf8");
    for (const topic of ["linux-open-source", "selfhosting-homelab"]) {
        const route = `/themen/${topic}/`;
        assert(archive.includes(route), `Archive links to ${route}`);
        const guide = fs.readFileSync(path.join(PUBLIC_DIR, "themen", topic, "index.html"), "utf8");
        const targets = [...new Set([...guide.matchAll(/href="?((?:\/\d{4}\/\d{2}\/\d{2}\/)[^" >]+)/g)].map(match => match[1]))];
        assert(targets.length >= 3, `${topic} has at least three episode links`);
        for (const target of targets) {
            const [pathname, fragment] = target.split("#");
            const episode = fs.readFileSync(path.join(PUBLIC_DIR, pathname, "index.html"), "utf8");
            assert(!fragment || episode.includes(`id=${fragment}>`) || episode.includes(`id="${fragment}">`),
                `${topic} points to an existing episode section at ${target}`);
        }
    }
}

// Test 13: Isso comments only on articles (not pages)
function testIssoExclusion() {
    console.log('\n💬 Testing Isso exclusion on pages...');

    // Article should have it
    const articlePath = path.join(PUBLIC_DIR, '2025/12/29/binaergewitter-talk-number-372/index.html');
    if (fs.existsSync(articlePath)) {
        const content = fs.readFileSync(articlePath, 'utf8');
        assert(content.includes('id="isso-thread"'), 'Article contains Isso thread');
        console.log('✅ Article contains Isso thread');
    }

    // Page should NOT have it
    const livePath = path.join(PUBLIC_DIR, 'pages/live/index.html');
    if (fs.existsSync(livePath)) {
        const content = fs.readFileSync(livePath, 'utf8');
        assert(!content.includes('id="isso-thread"'), 'Live page does NOT contain Isso thread');
        console.log('✅ Live page correctly excludes Isso thread');
    }
}

// Test 9: All articles have required front matter
function testArticleFrontMatter() {
    console.log('\n📝 Testing article front matter...');

    const articlesDir = path.join(__dirname, '../articles');
    const files = fs.readdirSync(articlesDir).filter(f => f.endsWith('.md') || f.endsWith('.markdown'));

    let validCount = 0;
    let invalidCount = 0;

    files.forEach(file => {
        const content = fs.readFileSync(path.join(articlesDir, file), 'utf8');

        // Check for required front matter
        const hasTitle = /^title:/m.test(content);
        const hasDate = /^date:/m.test(content);

        if (hasTitle && hasDate) {
            validCount++;
        } else {
            invalidCount++;
            if (invalidCount <= 3) {
                console.log(`  ⚠️  ${file} missing required front matter`);
            }
        }
    });

    assert(
        invalidCount === 0,
        `All ${files.length} articles have required front matter (${validCount} valid, ${invalidCount} invalid)`
    );
}

function testEpisodeListeningGuides() {
    const pilots = [
        ["2026/10/17", 388, "Wie lebt eingestellte Open-Source-Software weiter?", "/2017/09/24/binaergewitter-spezial-7-nixos/"],
        ["2026/11/11", 389, "Wie setzt Sebastian KI beim Programmieren ein?", "/2026/10/17/binaergewitter-talk-number-388/#ai-der-woche"],
        ["2026/11/24", 390, "Wie lassen sich LFP-Heimspeicher mit Home Assistant überwachen?", "/2026/11/11/binaergewitter-talk-number-389/#mimimi-der-woche"],
        ["2026/12/30", 393, "Wie fühlt sich der Congress am neuen Ort an?", "/2025/12/30/binaergewitter-talk-number-372-sondersendung/#39c3"],
    ];
    for (const [date, number, question, related] of pilots) {
        const html = fs.readFileSync(path.join(PUBLIC_DIR, date, `binaergewitter-talk-number-${number}`, "index.html"), "utf8");
        assert(html.includes(question) && html.includes(">Passend dazu</h2>"), `Episode ${number} has an editorial guide and related episodes`);
        assert(/\shref=(?:"#kapitel"|'#kapitel'|#kapitel(?=[\s>]))/.test(html) && /\sid=(?:"kapitel"|'kapitel'|kapitel(?=[\s>]))/.test(html), `Episode ${number} links directly to the server-rendered chapters`);
        const [pathname, fragment] = related.split("#");
        const target = fs.readFileSync(path.join(PUBLIC_DIR, pathname, "index.html"), "utf8");
        const links = [...html.matchAll(/\shref=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map(match => match[1] ?? match[2] ?? match[3]);
        const ids = [...target.matchAll(/\sid=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map(match => match[1] ?? match[2] ?? match[3]);
        assert(links.includes(related) && (!fragment || ids.includes(fragment)), `Episode ${number} links to the expected existing archive section ${related}`);
    }
}

function testListeningGuideMutations() {
    for (const [name, mutate] of [
        ["wrong chapter ID", html => html.replace(/id=("?)kapitel\1(?=[\s>])/g, 'id="kapitel-falsch"')],
        ["missing archive links", html => html.replace(/href=("?)(\/\d{4}\/[^" >]+)\1/g, 'href="#missing"')],
        ["changed archive fragments", html => html.replace(/#(?:ai|mimimi)-der-woche/g, '#missing')],
        ["missing target fragments", html => html.replace(/id=("?)(?:ai|mimimi)-der-woche\1(?=[\s>])/g, 'id="missing"')],
    ]) {
        let failures = 0;
        vm.runInNewContext(`(${testEpisodeListeningGuides.toString()})()`, {
            PUBLIC_DIR, path,
            fs: { readFileSync: (file, encoding) => mutate(fs.readFileSync(file, encoding)) },
            assert: condition => { if (!condition) failures++; },
        });
        assert(failures > 0, `Listening guide checks reject ${name}`);
    }
}

function testOptionalListeningGuides() {
    const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-listening-guides-'));
    try {
        for (const dir of ['layouts/post', 'layouts/_default', 'layouts/partials', 'content/post']) {
            fs.mkdirSync(path.join(fixture, dir), { recursive: true });
        }
        fs.writeFileSync(path.join(fixture, 'hugo.toml'), 'baseURL="https://example.test/"\n[params]\ndate_format="2006-01-02"\n');
        fs.writeFileSync(path.join(fixture, 'layouts/_default/baseof.html'), '{{ block "main" . }}{{ end }}');
        for (const file of ['post/single', ...['episode_extras', 'episode_meta', 'podcast_controls', 'podlove', 'podlove_config', 'transcript_vtt'].map(name => `partials/${name}`)]) {
            fs.copyFileSync(path.join(__dirname, '../layouts', `${file}.html`), path.join(fixture, 'layouts', `${file}.html`));
        }
        const cases = [
            ['absent', '', true, false],
            ['empty', 'hoereinstieg: ""', true, false],
            ['null', 'hoereinstieg: null', true, false],
            ['nochapters', 'hoereinstieg: "Ein Einstieg"', true, true],
            ['noaudio', 'hoereinstieg: "Ein Einstieg"', false, true],
            ['escaped', 'hoereinstieg: "<script>alert(1)</script> & Text"', true, true],
        ];
        for (const [name, guide, audio] of cases) {
            fs.writeFileSync(path.join(fixture, 'content/post', `${name}.md`), `---\ntitle: Fixture\ndate: 2020-01-01\n${guide}\nchapters: unparsed.chapters.txt\n${audio ? 'audioformats: { ogg: fixture.ogg }\ntranscript: https://example.test/fixture-speech.json\n' : ''}---\nShownotes.\n`);
        }
        execFileSync('hugo', ['--minify'], { cwd: fixture, stdio: 'pipe' });
        for (const [name, , audio, guide] of cases) {
            const html = fs.readFileSync(path.join(fixture, 'public/post', name, 'index.html'), 'utf8');
            const header = html.match(/<header>(.*?)<\/header>/s)[1];
            assert(!header.includes('href=#kapitel') && !header.includes('href="#kapitel"') && !html.includes('episode-chapters'), `${name}: no chapter jump without rendered chapters`);
            assert(header.includes('<p>') === guide && (!guide || name === 'escaped' || header.includes('Ein Einstieg')) && html.includes('Shownotes.'), `${name}: optional guide preserves shownotes and expected introduction`);
            assert(html.includes('podlovePlayer') === audio && html.includes('Transkript (JSON)') === audio && html.includes('fixture.ogg') === audio, `${name}: player, audio and transcript remain available when audio exists`);
            if (name === 'escaped') {
                assert(/&lt;script(?:&gt;|>)alert\(1\)&lt;\/script(?:&gt;|>) &(?:amp;)? Text/.test(header) && !header.includes('<script>'), 'Listening guide escapes HTML');
            }
        }
    } finally {
        fs.rmSync(fixture, { recursive: true, force: true });
    }
}

// Test: Every episode with audio links its own transcript, and feeds offer WebVTT
function testTranscripts() {
    console.log('\n📜 Testing transcripts...');

    const articlesDir = path.join(__dirname, '../articles');
    const files = fs.readdirSync(articlesDir).filter(f => f.endsWith('.md') || f.endsWith('.markdown'));
    const audioRe = /^  (?:mp3|ogg|opus|m4a): (\S+)\.(?:mp3|ogg|opus|m4a)\s*$/m;

    let episodes = 0;
    const missing = [];
    const mismatched = [];

    files.forEach(file => {
        const content = fs.readFileSync(path.join(articlesDir, file), 'utf8');
        const frontMatter = content.split('\n---\n')[0];
        const audio = frontMatter.match(audioRe);
        if (!audio) return;
        episodes++;

        // The transcript must belong to this episode's audio (#358 once linked #357's)
        const transcript = frontMatter.match(/^transcript: (\S+)\s*$/m);
        if (!transcript) {
            missing.push(file);
        } else if (transcript[1] !== `${audio[1]}-speech.json`) {
            mismatched.push(`${file}: ${transcript[1]}`);
        }
    });

    missing.slice(0, 3).forEach(f => console.log(`  ⚠️  ${f} has no transcript`));
    mismatched.slice(0, 3).forEach(f => console.log(`  ⚠️  ${f}`));
    assert(missing.length === 0, `All ${episodes} episodes with audio have a transcript (${missing.length} missing)`);
    assert(mismatched.length === 0, `All transcripts match their episode's audio file (${mismatched.length} mismatched)`);

    const rssContent = fs.readFileSync(path.join(PUBLIC_DIR, 'rss.xml'), 'utf8');
    const jsonCount = (rssContent.match(/<podcast:transcript url="[^"]+-speech\.json" type="application\/json"/g) || []).length;
    const vttCount = (rssContent.match(/<podcast:transcript url="[^"]+\.vtt" type="text\/vtt"/g) || []).length;
    assert(jsonCount > 0 && vttCount === jsonCount, `RSS offers a WebVTT transcript for every JSON transcript (${vttCount}/${jsonCount})`);
    const episode = fs.readFileSync(path.join(PUBLIC_DIR, "2026/06/21/binaergewitter-talk-number-382/index.html"), "utf8");
    const schema = JSON.parse(episode.match(/<script type=["']?application\/ld\+json["']?>(.*?)<\/script>/s)[1]);
    assert(schema["@type"] === "PodcastEpisode" && !("transcript" in schema), "PodcastEpisode omits the unsupported transcript property");
    assert(episode.includes(">Transkript (JSON)</a>") && episode.includes(">Transkript (WebVTT)</a>"), "Episode HTML still links both transcript formats");
}

// Main test runner
// Sprechzeit: the numbers are built by Hugo and referenced under a fingerprinted name
function testSprechzeit() {
    console.log('\n🎙️  Testing Sprechzeit data...');

    const html = fs.readFileSync(path.join(PUBLIC_DIR, 'sprechzeit', 'index.html'), 'utf8');
    const src = /data-src="?([^"\s>]+)/.exec(html);
    assert(src && /^\/sprechzeit\/data\.[0-9a-f]{16,}\.json$/.test(src[1]), 'Sprechzeit page references fingerprinted data');
    if (!src) return;

    const data = JSON.parse(fs.readFileSync(path.join(PUBLIC_DIR, src[1]), 'utf8'));
    const withData = data.episodes.filter(e => e.data);
    assert(withData.length >= data.episodes.length * 0.95, `Sprechzeit has numbers for ${withData.length} of ${data.episodes.length} episodes`);
    assert(withData.every(e => e.hash && e.words.swear && e.data.who.length && e.data.segsDelta.length), 'Sprechzeit episodes are complete');
    assert(withData.every(e => e.data.segsDelta.every(s => s[0] < e.data.who.length)), 'Sprechzeit segments point at a speaker');
    const players = data.episodes.filter(e => e.player && fs.existsSync(path.join(PUBLIC_DIR, e.player)));
    assert(players.length === data.episodes.length, `Sprechzeit has a Podlove player for ${players.length} of ${data.episodes.length} episodes`);
    if (players.length) {
        const ep = JSON.parse(fs.readFileSync(path.join(PUBLIC_DIR, players[0].player), 'utf8'));
        assert(ep.title && ep.audio.some(a => a.url === players[0].mp3), 'Sprechzeit player episode matches its audio');
    }
    assert(/data-player-config=/.test(html), 'Sprechzeit page carries the player settings');

    const buildEpisodes = vm.runInNewContext(
        fs.readFileSync(path.join(__dirname, '../assets/js/sprechzeit.js'), 'utf8')
            .replace(/\}\)\(\);\s*$/, 'return buildEpisodes;\n})();'),
        { document: { getElementById: () => ({}), readyState: 'loading', addEventListener() {} } }
    );
    const fixtures = withData.slice(0, 3).map((e, i) => ({
        ...e, data: { ...e.data, segsDelta: [
            [[0, 6, 4], [1, 2, 3], [0, -1, 2]],
            [[0, 0, 1], [1, 0, 2]],
            []
        ][i] }
    }));
    assert(JSON.stringify(buildEpisodes(fixtures).map(e => e.data.segs)) === JSON.stringify([
        [[0, 6, 4], [1, 8, 3], [0, 7, 2]], [[0, 0, 1], [1, 0, 2]], []
    ]), 'Sprechzeit decoder handles overlapping starts, negative deltas, per-episode resets and empty segments');
    assert(buildEpisodes(data.episodes).every(e => !e.data || e.data.segs.every(s =>
        s.every(Number.isSafeInteger) && s[1] >= 0 && s[1] + s[2] <= e.data.dur + 1
    )), 'Sprechzeit browser reconstructs valid segment times for every episode');

    const wordsSrc = /data-words="?([^"\s>]+)/.exec(html);
    assert(wordsSrc && /^\/sprechzeit\/words\.[0-9a-f]{16,}\.txt$/.test(wordsSrc[1]), 'Sprechzeit page references fingerprinted word index');
    if (!wordsSrc) return;
    const words = new Map(fs.readFileSync(path.join(PUBLIC_DIR, wordsSrc[1]), 'utf8').trim().split('\n').map(l => {
        const sp = l.indexOf(' ');
        return [l.slice(0, sp), l.slice(sp + 1).split(' ').map(Number)];
    }));
    assert(words.size > 1000, `Sprechzeit word index has ${words.size} words`);
    const common = (words.get('und') || []).length;
    assert(common >= withData.length * 0.9, `Sprechzeit word index finds a common word in ${common} episodes`);
    assert([...words.values()].every(ids => ids.every(id => id < data.episodes.length)), 'Sprechzeit word index points at existing episodes');
}

async function runTests() {
    console.log('🧪 Running Hugo Site Tests\n');
    console.log('='.repeat(50));

    // Check if public directory exists
    if (!fs.existsSync(PUBLIC_DIR)) {
        console.error('❌ Public directory not found. Run `hugo` first.');
        process.exit(1);
    }

    // Run tests
    testSearchIndex();
    testAccessibleNames();
    testRSSFeeds();
    testEnclosureSizes();
    testNavigationLinks();
    testKeyboardNavigation();
    testNoEncodedSpaces();
    testIssoComments();
    testRSSGUIDs();
    testCategoryFeedScope();
    testListFeedsNotEmpty();
    testRSSNoEncodedSpaces();
    testSitemap();
    testSocialTags();
    testHomeAndArchiveMetadata();
    testCharsetPosition();
    testInitialStylesheets();
    testRSSMetadata();
    testNginxConfig();
    testLatestShow();
    testIssoExclusion();
    testTopicGuides();
    testArticleFrontMatter();
    testEpisodeListeningGuides();
    testListeningGuideMutations();
    testOptionalListeningGuides();
    testTranscripts();
    testSprechzeit();
    await testAudioLinks();

    // Summary
    console.log('\n' + '='.repeat(50));
    console.log(`\n📊 Test Results: ${TESTS.passed} passed, ${TESTS.failed} failed\n`);

    if (TESTS.failed > 0) {
        console.error('❌ Some tests failed:');
        TESTS.errors.forEach(err => console.error(`  - ${err}`));
        process.exit(1);
    } else {
        console.log('✅ All tests passed!');
        process.exit(0);
    }
}

// Run tests
runTests().catch(err => {
    console.error('❌ Test runner error:', err);
    process.exit(1);
});
