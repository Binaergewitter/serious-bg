---
title: "Binärgewitter Talk #393: 40C3 Spezial"
date: 2026-12-30 15:00:00
description: "Wir berichten vom 40. Chaos Communication Congress in Hamburg und vergleichen den neuen Veranstaltungsort mit dem CCH und Leipzig. Thema sind außerdem die vollen Hallen, die Fotopolicy, Mitmachangebote, die Ticketsituation und das Projekt Teckids. In den Kongress-News geht es unter anderem um Anthropic, AudioCPP, das neue Jolla-Tablet und eine Backdoor in Anacron. Wir sprechen außerdem über Vorträge zu Bahnfunk und GSM-R-Sicherheit, humanoiden Robotern, Informationsfreiheit, Open Data und digitaler Souveränität sowie über weitere Projekte und Themen von PHP-Sicherheit bis hin zu 3D-Druck und Physiksimulationen."
categories: talk
chapters: https://download.binaergewitter.de/2026-12-29.Binaergewitter.Talk.393.chapters.txt
transcript: https://download.binaergewitter.de/2026-12-29.Binaergewitter.Talk.393-speech.json
audioformats:
  mp3: https://download.binaergewitter.de/2026-12-29.Binaergewitter.Talk.393.mp3
  ogg: https://download.binaergewitter.de/2026-12-29.Binaergewitter.Talk.393.ogg
  opus: https://download.binaergewitter.de/2026-12-29.Binaergewitter.Talk.393.opus
voices:
  l33tname: false
  madmas: false
  ingo: true
  felix: true
  sebastian: false
hoereinstieg: "Wie fühlt sich der Congress am neuen Ort an? Ingo und Felix berichten live vom 40C3 in den Hamburger Messehallen und vergleichen sie mit dem CCH und Leipzig."
---
Wir berichten vom 40. Chaos Communication Congress in Hamburg und vergleichen den neuen Veranstaltungsort mit dem CCH und Leipzig. Thema sind außerdem die vollen Hallen, die Fotopolicy, Mitmachangebote, die Ticketsituation und das Projekt Teckids.
In den Kongress-News geht es unter anderem um Anthropic, AudioCPP, das neue Jolla-Tablet und eine Backdoor in Anacron. Wir sprechen außerdem über Vorträge zu Bahnfunk und GSM-R-Sicherheit, humanoiden Robotern, Informationsfreiheit, Open Data und digitaler Souveränität sowie über weitere Projekte und Themen von PHP-Sicherheit bis hin zu 3D-Druck und Physiksimulationen.

## Blast from the Past
- [Teckids e.V.]( https://teckids.org/ ): Danke für das Ticket!
  - [Teckids auf dem 40C3]( https://teckids.org/blog/2026/12/40c3/ )
  - [40C3-Talk: The EU Kids Act or: The End of the Internet as We Know It]( https://media.ccc.de/v/40c3-3069-the-eu-kids-act-or-the-end-of-the-internet-as-we-know-it )
- [Digitalcourage]( https://digitalcourage.de/ ) und die [BigBrotherAwards]( https://bigbrotherawards.de/ )


## AI der Woche
- [Meshy: 3D-Modelle per KI]( https://www.meshy.ai/de )
- [Anthropic macht Anthropic-Dinge: Betrugserkennungs-Test aus Claude Desktop entfernt]( https://support.claude.com/en/articles/19289096-removing-a-fraud-prevention-test-from-claude )
- [audio.cpp: wie llama.cpp, nur für Audio-Modelle]( https://github.com/0xShug0/audio.cpp )

## News
- [Jolla smartPad mit Sailfish OS]( https://commerce.jolla.com/pages/smartpad )
  - [Heise: Google-freies Sailfish-OS-Tablet mit optionalem E-Ink-Cover]( https://www.heise.de/news/Jolla-kuendigt-Google-freies-Sailfish-OS-Tablet-mit-optionalem-E-Ink-Cover-an-11568388.html )
  - ["Schönes Tablet habt ihr dort. Wäre doch schade, wenn ihm ein Home-Assistant Dashboard zustoßen würde"]( https://blog.binaergewitter.de/2025/05/02/binaergewitter-talk-number-358-tablet/ )
- [Backdoor in anacron]( https://www.openwall.com/lists/oss-security/2026/12/24/12 )
  - [Ubuntu: USN-9926-1]( https://ubuntu.com/security/notices/USN-9926-1 ) (betroffen ist 26.10)
  - [Debian: CVE-2026-159651]( https://security-tracker.debian.org/tracker/CVE-2026-159651 )

## Themen

### 40C3: Model Citizens
- Messe statt CCH: volle Hallen, weite Wege, Einbahnstraßen-Treppen und Container-Hörsäle
  - [Fahrplan]( https://events.ccc.de/congress/2026/hub/de/schedule/ ), [c3nav]( https://40c3.c3nav.de/ ), [c3queue]( https://c3queue.de/ )
  - [Alle Aufzeichnungen auf media.ccc.de]( https://media.ccc.de/c/40c3 )
- [40C3 Top-Up: Der Congress hat ein Loch in der Kasse]( https://events.ccc.de/2026/12/27/40c3-top-up/ )
- [Creature Cards]( https://creaturecards.de/index ): Kreaturen per NFC sammeln
  - [Projektseite im Hub]( https://events.ccc.de/congress/2026/hub/de/project/creature-cards-game/ )
- [SSHG: Stickerselbsthilfegruppe]( https://events.ccc.de/congress/2026/hub/de/event/sshg-stickerselbsthilfegruppe-sticker-self-help-group/ )
  - [SSHG-Wiki]( https://sshg.cybahn.de )
- AYYYY EYYYY auf dem Kongress: weniger als letztes Jahr

### Vorträge
- [Securing Future Railway Radio – What we can learn from GSM-R]( https://media.ccc.de/v/40c3-3252-securing-future-railway-radio-what-we-can-learn-from-gsm-r )
  - [Heise: Warum ein geknackter Bahnfunk noch keinen Zug steuert]( https://www.heise.de/news/40C3-Warum-ein-geknackter-Bahnfunk-noch-keinen-Zug-steuert-11572289.html )
  - [Bundesweiter GSM-R-Ausfall im Juni]( https://www.zdfheute.de/panorama/fehler-bahnfunk-ausfall-bahn-100.html )
  - ETCS-Spezifikationen: [SUBSET-037]( https://www.era.europa.eu/system/files/2023-01/sos3_index010_-_subset-037_v320.pdf ), [SUBSET-114]( https://www.era.europa.eu/system/files/2023-01/sos3_index079_-_subset-114_v110.pdf ), [SUBSET-137]( https://www.era.europa.eu/system/files/2023-01/sos3_index083_-_subset-137_v100.pdf )
- [Treffen sich chaos citizens und model citizens in Brandenburg …]( https://media.ccc.de/v/40c3-3722-treffen-sich-chaos-citizens-und-model-citizens-in-brandenburg )
  - [Verstehbahnhof in Fürstenberg/Havel]( https://www.verstehbahnhof.de/ )
  - Mate, um den Osten zu retten: [Treibstoff Mate-Sirup]( https://caamate.de/products/verstehbahnhof-treibstoff )
- [Zwei Beine, viel Hype: Humanoide Roboter zwischen Fußballplatz und Fabrikhalle]( https://media.ccc.de/v/40c3-3278-zwei-beine-viel-hype-humanoide-roboter-zwischen-fuballplatz-und-fabrikhalle )
  - [Heise: Viel Hype, geringe Alltagstauglichkeit]( https://www.heise.de/news/40C3-Humanoide-Roboter-viel-Hype-geringe-Alltagstauglichkeit-11572445.html )
- [Gestrickte Subversion – 250 Jahre politisches Stricken]( https://media.ccc.de/v/40c3-3131-gestrickte-subversion-250-jahre-politisches-stricken-in-kriegen-revolutionen-aktivismus-und-widerstand ) (Anke Domscheit-Berg)
- [Fragend schreiten wir voran – Best of Informationsfreiheit]( https://media.ccc.de/v/40c3-2716-fragend-schreiten-wir-voran-best-of-informationsfreiheit ) (Arne Semsrott, [FragDenStaat]( https://fragdenstaat.de/ ))
  - [Heise: Semsrott im Interview]( https://www.heise.de/news/Semsrott-im-Interview-Warum-er-trotz-Angriffen-aufs-IFG-nicht-klein-beigibt-11573255.html )
  - [Brandenburg will das Recht auf Akteneinsicht einschränken]( https://www.tagesspiegel.de/potsdam/brandenburg/bei-vielen-einrichtungen-der-offentlichen-versorgung-brandenburgs-innenminister-will-recht-auf-akteneinsicht-einschranken-16454811.html ): Ruft eure Abgeordneten an!
- [Dyson-Sphäre vs. Galaktisches Imperium: Wer ist mächtiger?]( https://events.ccc.de/congress/2026/hub/de/event/megastrukturen-und-galaktische-imperien-oder-wie-man-eine-dyson-sphare-baut/ ) (Heiner Wolf, keine Aufzeichnung)
  - [FUTR: Fictional Universe Taxonomy Research]( https://www.futr.space/ )
- [Fixing php2shell]( https://media.ccc.de/v/40c3-3932-fixing-php2shell )
  - [Folien]( https://speakerdeck.com/edorian/fixing-php2shell-a-retrospective-40c3 )
  - [PHP Security Advisory]( https://github.com/php/php-src/security/advisories/GHSA-w8hw-w9fx-j79w )

### Bahn und Open Data
- [Das Bahnchaos]( https://events.ccc.de/congress/2026/hub/de/event/das-bahnchaos/ ): Treffen der Bahnbubble
- [Transitous]( https://transitous.org/ ): freie ÖPNV-Routenplanung auf offenen Daten
  - [Session auf dem 40C3]( https://events.ccc.de/congress/2026/hub/de/event/transitous-free-and-open-public-transport-routing/ )
- [Opening Public Transport Data using EU Regulation]( https://events.ccc.de/congress/2026/hub/de/event/opening-public-transport-data-using-eu-regulation/ )
- [NeTEx and SIRI: Hands-On Introduction]( https://events.ccc.de/congress/2026/hub/de/event/netex-and-siri-hands-on-introduction-to-european-transport-data-standards/ )
  - [FOSDEM 2026: OpenStation, NeTEx und SIRI für Bahnhöfe]( https://archive.fosdem.org/2026/schedule/event/WQS9YL-openstation/ )
- [Pünktlichkeitskarte der europäischen Bahnen]( https://chuuchuu.com/2026wrapped )
  - [Post auf Mastodon]( https://mastodon.social/@chuuchuu/117767162434212260 )

### Hochschul-IT
- [Hochschul-IT: Freiheit, FOSS und Verantwortung]( https://events.ccc.de/congress/2026/hub/de/event/hochschul-it-freiheit-foss-und-verantwortung/ ): Open Source nutzen heißt auch Open Source finanzieren
  - [HIFIS]( https://hifis.net/ ) und [GWDG]( https://gwdg.de/ )

## 3D-Druck der Woche
- [CNC Kitchen: "Foodsafe" 3D-Druck (Video)]( https://www.youtube.com/watch?v=pdzOv-UZ3dE )

## Mimimi der Woche

## Lesefoo
- [Recovery of the Morris Worm's original source code]( https://www.stratosphereips.org/blog/2026/12/26/hunting-for-the-worm )
  - [40C3-Talk: Hunting for the Worm]( https://media.ccc.de/v/40c3-3056-hunting-for-the-worm-the-recovery-of-the-morris-worm-s-original-source-code-after-38-years )

## Picks
- [Jiggle Physics in Microsoft Excel (Video)]( https://www.youtube.com/watch?v=2v4gI2tIaNg )

## Passend dazu

- [Sondersendung #372 vom 39C3](/2025/12/30/binaergewitter-talk-number-372-sondersendung/#39c3)
