---
title: "Binärgewitter Talk #390: Mangiare Linux"
date: 2026-11-24 15:00:00
description: "In dieser Folge sprechen wir über neue Geräte zum Wiederfinden verlegter Gegenstände und digitale Bilderrahmen mit verschlüsseltem Bildversand sowie selbst gehosteten Lösungen. Außerdem behandeln wir aktuelle Meldungen, KI-Datenbanken und lokale Modelle, Sicherheitslücken und die Frage, ob selbst gehostete Anwendungen öffentlich erreichbar sein sollten. Ein weiterer Schwerpunkt sind die Überwachung von Heimspeichern und die Bestimmung des Ladezustands von LFP-Akkus, einschließlich Sebastians Auslesen von Zellendaten mit Home Assistant und einem CAN-Analysator. Zum 3D-Druck sprechen wir über verschiedene Modelle und Projekte; weitere Themen sind ein selbst gedrucktes 10-Zoll-Rack, Reverse Engineering, schreibgeschützte Linux-Systeme und Generationeneinteilungen."
categories: talk
chapters: https://download.binaergewitter.de/2026-11-23.Binaergewitter.Talk.390.chapters.txt
transcript: https://download.binaergewitter.de/2026-11-23.Binaergewitter.Talk.390-speech.json
audioformats:
  mp3: https://download.binaergewitter.de/2026-11-23.Binaergewitter.Talk.390.mp3
  ogg: https://download.binaergewitter.de/2026-11-23.Binaergewitter.Talk.390.ogg
  opus: https://download.binaergewitter.de/2026-11-23.Binaergewitter.Talk.390.opus
voices:
  l33tname: false
  madmas: true
  ingo: true
  felix: true
  sebastian: true
hoereinstieg: "Wie lassen sich LFP-Heimspeicher mit Home Assistant überwachen? Sebastian beschreibt, wie er Zellwerte über einen CAN-Analysator ausliest und warum die Spannung allein den Ladezustand nur begrenzt verrät."
---
In dieser Folge sprechen wir über neue Geräte zum Wiederfinden verlegter Gegenstände und digitale Bilderrahmen mit verschlüsseltem Bildversand sowie selbst gehosteten Lösungen. Außerdem behandeln wir aktuelle Meldungen, KI-Datenbanken und lokale Modelle, Sicherheitslücken und die Frage, ob selbst gehostete Anwendungen öffentlich erreichbar sein sollten.
Ein weiterer Schwerpunkt sind die Überwachung von Heimspeichern und die Bestimmung des Ladezustands von LFP-Akkus, einschließlich Sebastians Auslesen von Zellendaten mit Home Assistant und einem CAN-Analysator. Zum 3D-Druck sprechen wir über verschiedene Modelle und Projekte; weitere Themen sind ein selbst gedrucktes 10-Zoll-Rack, Reverse Engineering, schreibgeschützte Linux-Systeme und Generationeneinteilungen.

## Black Friday

- [Motorola Moto Tag 2](https://www.amazon.de/dp/B0G6KW5NM1?tag=trektrip)
- [Google Pixel Buds Pro 2](https://www.amazon.de/dp/B0D8LHH8CX?tag=trektrip)
- [SONOFF SNZB-06P](https://www.amazon.de/dp/B0CNGKFG9Y?tag=trektrip)
- [Aqara FP300](https://www.amazon.de/dp/B0FG2MD3YP?tag=trektrip)
- [Frameo-Bilderrahmen 15,6 Zoll, 94 % sRGB](https://www.amazon.de/dp/B0FCFMCCD5?tag=trektrip)
- [Frameo-Bilderrahmen 15,6 Zoll, 64 GB](https://www.amazon.de/dp/B0DQCM2GGT?tag=trektrip)
- [Chipolo CARD](https://www.amazon.de/dp/B0FLWG1QSK?tag=trektrip)
- [TRACKCARD One für Android](https://www.amazon.de/dp/B0FLFGB8G2?tag=trektrip)

## Blast from the Past

- [PaperlessPaper - ePaper Spectre]( https://paperlesspaper.de/ )
- [Frameo]( https://www.frameo.com/ )

## Toter der Woche

- https://www.zeit.de/gesellschaft/zeitgeschehen/2026-11/bombendrohungen-schulen-e-mail-daenemark-gxe
- [Krimbrücke](https://www.tagesschau.de/ausland/europa/selenskyj-teilzerstoerung-krim-bruecke-100.html)
- [USA: Alle Flughäfen gesperrt]( https://www.heise.de/news/USA-Alle-Flughaefen-gesperrt-11525181.html )

## Untoter der Woche

- [Jensen Huang]( https://arstechnica.com/ai/2026/11/jensen-huang-reinstated-as-nvidia-ceo-board-chair/ )
  * [Jensen Huangs Nvidia-Kultur](https://www.nytimes.com/2026/11/20/technology/jensen-huang-nvidia-culture.html)
- [Need for Speed Underground 2 im browser]( https://nfsu2.xyz/ )

## AI der Woche

- [AI Shit Code bricht alles beim Update]( https://jepsen.io/analyses/particledb-1.1.4 )
- [OpenViking](https://openviking.ai/)
- [Locale KI Beschleunigung](https://thomaswildetech.com/blog/2026-11-11/two-engines-one-model-basalt-versus-strata-on-the-5090/ )
  - [Geht KI ohne GPU und für unter 1000 Euro? - Video]( https://youtu.be/lpsMArIgy4o?si=S7r4ewYac8Y8PT6N )


## News

- [Domainprobleeme für Codeberg]( https://linuxnews.de/codeberg-wegen-domainproblem-voruebergehend-nicht-erreichbar/ )
- https://www.heise.de/news/Microsoft-Cloud-Ausfall-fuehrte-zu-15-Verletzten-im-Phantasialand-11525711.html
- https://www.heise.de/news/Manjaro-Linux-Projekt-wird-eingetragener-Verein-11526245.html
- https://nginx2root.com/
  - ["engine x"]( https://en.wikipedia.org/wiki/Nginx )
- https://calif.io/java4shell
- https://www.golem.de/news/schadcode-attacken-moeglich-ruby2sshell-luecke-gefaehrdet-zahlreiche-anwendungen-2611-215467.html
- [OpenSSL 4: CVE-2026-121481](https://github.com/advisories/GHSA-83xj-7xh4-4p7x)
- php
- https://stadt-bremerhaven.de/optimizely-schadcode-ueber-web-plattform-trifft-178-unternehmen/
- https://bugs.debian.org/cgi-bin/bugreport.cgi?bug=1154119&pow_referer=
- https://digitalcourage.social/@Lancker/117642480827725894

## Themen

### Batterien

- Homeassistant Monitoring dank KI

## 3D-Druck der Woche

- [Support Fins]( https://printfins.com/ )
  - [support fins (video)]( https://www.youtube.com/watch?v=WGsi5SCurpM )
- [Weihnachtshaus]( https://makerworld.com/en/models/834092-christmas-house-kit-card#profileId-778990 )
- [Skeleton from the wall](https://makerworld.com/de/models/3224961-skeleton-from-the-wall#profileId-3652180)
- [Slimer candy bowl](https://makerworld.com/de/models/3411403-halloween-slimer-ghost-candy-bowl-no-ams#profileId-3885817)

## Mimimi der Woche

- [Rockchip RK3399 in U-Boot](https://docs.u-boot.org/en/latest/board/rockchip/rockchip.html)

## Lesefoo

- [Stop myq homebridge 8191mb from rebooting]( https://kusha.me/blog/stop_myq_homebridge_819lmb_rebooting/ )
- [Amutable Foundations: A technical Overview]( https://amutable.com/blog/amutable-foundations-technical-overview )

## Picks

- [PrintableRacks: Kostenloser 3D-Planer für 10-Zoll-Homelab-Racks](https://printableracks.com/)
- [Generationen](https://www.severint.net/2019/10/21/ueberblick-bezeichnungen-der-generationen/)
- [chimera vocal synth]( https://chimera-vocal-synth.vercel.app/ )

## Ende

## Passend dazu

- [Talk #389 über dynamische Strompreise und Dunkelflaute](/2026/11/11/binaergewitter-talk-number-389/#mimimi-der-woche)
