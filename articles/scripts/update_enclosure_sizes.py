#!/usr/bin/env python3
"""Refresh the exact-URL fallback for podcast enclosure lengths."""

import argparse
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import tempfile
import tomllib
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

MANIFEST = Path(__file__).resolve().parents[2] / "data" / "enclosure_sizes.toml"


def media_url(url):
    parsed = urlsplit(url)
    return parsed.scheme == "https" and parsed.netloc == "download.binaergewitter.de"


def media_size(url):
    try:
        with urlopen(Request(url, method="HEAD"), timeout=20) as response:
            size = int(response.headers.get("Content-Length", "0"))
            if (response.status != 200 or not media_url(response.url) or size <= 0
                    or response.headers.get_content_maintype() != "audio"):
                raise ValueError("No verified audio size")
            return size
    except (OSError, ValueError) as error:
        raise ValueError(f"{url}: {error}") from error


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("urls", nargs="*", help="Refresh or add these exact media URLs. Omit to refresh all entries.")
    args = parser.parse_args()
    sizes = tomllib.loads(MANIFEST.read_text(encoding="utf-8"))
    urls = sorted(set(args.urls or sizes))
    for url in urls:
        if not media_url(url):
            parser.error(f"Expected an HTTPS media URL on download.binaergewitter.de: {url}")

    try:
        with ThreadPoolExecutor(max_workers=8) as pool:
            sizes.update(zip(urls, pool.map(media_size, urls)))
    except ValueError as error:
        parser.exit(1, f"{error}\n")

    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=MANIFEST.parent, delete=False) as output:
        temporary = Path(output.name)
        try:
            output.write("# Exact Content-Length values verified by HEAD on download.binaergewitter.de.\n")
            output.write("# Fallback when Auphonic has no file size.\n")
            for url, size in sorted(sizes.items()):
                output.write(f"{json.dumps(url, ensure_ascii=False)} = {size}\n")
            output.close()
            temporary.chmod(MANIFEST.stat().st_mode & 0o777)
            temporary.replace(MANIFEST)
        finally:
            temporary.unlink(missing_ok=True)

    print(f"Verified {len(urls)} media URLs in {MANIFEST}")


if __name__ == "__main__":
    main()
