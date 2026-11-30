# Data review notes (2026-09-18, re-checked 2026-10-17 and 2026-11-30)

Findings from the unattended 2027 research run. Nothing here changed
`data/triathlons-nrw-2026.json`; items are for a human to decide.

## Possible errors in the spreadsheet export

| Event | Sheet says (2026) | Found | Source |
|-------|-------------------|-------|--------|
| Sparkassen-Triathlon Dortmund | 2026-09-20 | organiser site says **19 July 2026** (the spreadsheet's date may be the old Kanal course or a typo) | https://sparkassen-triathlon-dortmund.de/ |
| Hückeswagener Triathlon | 2026-06-21 | search results say "end of August 2026", matching 2025 (24 Aug) | https://www.triathlondeutschland.de/aktive/wettkaempfe/veranstaltungskalender/08-2025/40-hueckeswagener-triathlon |
| ITH-Hennesee-Triathlon | 2026-06-27 | a search hit is titled "Cancellation of the 17th ITH Hennesee Triathlon"; not read, so unclear what it refers to | https://www.ith.com/en/news/cancellation-of-the-17th-ith-hennesee-triathlon/ |

Consequence: the "only Dortmund is left in 2026" remark made earlier in this
project's chat rested on the sheet's Dortmund date and is probably wrong.

## 2027 result

15 dates confirmed, 3 tentative, 1 new event (Enni-Triathlon Moers), all in
`data/2027.json` with a `source_url` each. Checked, but no 2027 date found:
Stadtwerke-Ratingen-Triathlon (registration for 2027 is open, date not on the
page), Sparkassen Triathlon Dortmund, Stadtwerke Bochum-Triathlon, Covestro
Triathlon Krefeld, Weseler Sparkassentriathlon, Hückeswagener Triathlon,
Nibelungen-Triathlon Xanten (aggregators say "end of August"), Carglass Köln
Triathlon.

**Not searched at all:** Aachen, Gladbeck, Steinfurt, Gütersloh, Hagen,
Bielefeld, Petershagen (aggregator shows only "June 1–31"), Kamen, Rheine,
Minden, Goch, Siegburg, Hörstel, Höxter, Löhne, Willich, Vreden, Hilchenbach,
Kalkar-adjacent smaller races.

**Other events aggregators list that are not triathlons and were left out:**
Col d'Allrath (Grevenbroich, bike/run), Swim & Run Köln (aquathlon).

## Events not in the original spreadsheet (search on 2026-09-18)

**Added** (`data/2026.json`, ADR-0011): Menden Cross-Triathlon (29 Aug 2026), Wuppertaler
Sparkassen Crosstriathlon (20 Sep 2026) — both cross triathlons. Enni-Triathlon Moers
(2026 debut, 2027 date) was added earlier in `data/2027.json`.

**Leads not added — need a look:**

| Event | Why not added |
|-------|---------------|
| Stadtwerke Dinslaken Triathlon (TV Jahn Hiesfeld) | Held in past years (3rd edition 5 May 2024); the only 2026 date found (18 Sep) is on an aggregator and looks wrong. Adult class is 0.4/21.6/5.6 (roughly sprint). |
| Friesathlon Bonn-Friesdorf (5 Jul 2026, 17th edition) | "Fun triathlon" 0.5/11/8 km — below sprint distance |
| PSD Bank Triathlon Düsseldorf | Sprint/Olympic on the website, but nothing found showing it still runs (last dated result: 2023) |
| Dalkeman (Gütersloh) 2027 | One aggregator says 30 May 2027; not confirmed by the organiser |

**Deliberately excluded:** duathlons (Powerman Alsdorf/Würselen, Mettmann,
Hünsborn, Schleiden), aquathlons / swim-runs (Swim & Run Köln, Haaren, Haan,
Düsseldorf), kids-only events (Riesenbecker and Langenfelder Kindertriathlon),
Familientriathlon Düsseldorf, Eifel Hero Triathlon (discontinued since 2024) and
Raiffeisen Triathlon Hamm (Sieg), which is in Rhineland-Palatinate. "Bonn-Triathlon
Beuel" on one aggregator is the Bonn Triathlon itself (same day, same organiser).

**Further confirmation of a spreadsheet error:** hdsports also lists Dortmund on
19 Jul 2026, as the organiser does — the sheet's 20 Sep is wrong.

**Search limits:** the calendars read were hdsports (NRW, full 2026),
running.life, the NRW federation (partial view) and targeted searches;
triafreunde and ahotu returned no usable list. Small club events not on these
calendars can still be missing.

## Re-check (2026-10-17)

Organiser pages read again a month after the first run. Applied to `data/2027.json`
unless noted otherwise.

**New 2027 dates (all `confirmed` from organiser pages):** ABRAXAS Aachen 2 May,
ELE Gladbeck 23 May, Hagen 23 May (35th; date only in the organiser's logo graphic),
Menden Cross 28 Aug (31st), Xanten 5 Sep (41st), Köln 5 Sep (6th, German middle-distance
championship), Höxter 5 Sep, Vreden 11 Sep (15th), Ratingen 12 Sep (19th).

**Changed:** Oelder Triathlon moved by the organiser from 22 May to **Sat 29 May 2027**
(24th); it was `tentative` 22 May from an aggregator, now `confirmed`.

**Resolved from the table above:**
- Dortmund 2026 was on 19 July (organiser news "Hafen-Premiere", 20 Jul 2026). Set in
  `data/2026.json` as an update; the spreadsheet row is unchanged.
- ITH-Hennesee 2026 (17th, 27 Jun) was **cancelled** because of a DWD heat warning
  (ITH news, published 25 Jun 2026:
  https://www.ith.com/en/news/cancellation-of-the-17th-ith-hennesee-triathlon/).
  Not recorded in the data: there is no `cancelled` status yet (ADR-0009 knows
  `confirmed`/`tentative`/`unverified`). Adding one needs a new ADR plus a badge style.
  Side question: the 2027 race may count as the 17th again, not the 18th.

**Still no 2027 date from the organiser:** Steinfurt, Dalkeman (triathlon-guetersloh.de
does not resolve), Hückeswagen (2026 date still unclear: aggregators split between
21 Jun and 23 Aug), Bielefeld, Petershagen, Bochum, Kindelsberg, Kamen, Rheine,
Minden ("Termin folgt"), Goch, Siegburg (site still shows 2025), Riesenbeck (site
returns 403), Krefeld, Löhne, Willich, Wesel, Dortmund, Wuppertal Cross. Lipperland
(20 Jun, "voraussichtlich") and Borken (aggregator only) stay `tentative`.

## Re-check (2026-11-30)

Organiser pages read for every event that had no 2027 date, plus the two `tentative` ones.

**New 2027 dates (all `confirmed` from organiser pages):** Steinfurt 23 May (16th, from the
2027 Ausschreibung), Bielefeld 27 Jun (31st), Bochum 11 Jul, Krefeld (Covestro) 22 Aug,
Willich 5 Sep (30th), Wesel 11 Sep (16th).

**Judgement call — Bochum:** the homepage states "11.7.2027" without qualifier, but the
Ausschreibung is headed "Vorläufige Ausschreibung für 2027 (Stand 02.10.2026 – Änderungen
vorbehalten)". Recorded as `confirmed`; downgrade to `tentative` if the provisional wording
should count as "voraussichtlich".

**Resolved:** Hückeswagen 2026 was on **21 June 2026** (organiser: "Der 41. ATV Triathlon findet
am 21.06.26 statt", results list dated 21.06.2026). The spreadsheet date is right; the August
dates on aggregators were the old pattern.

**Unchanged:** Lipperland still "voraussichtlich am 20.06.2027" → stays `tentative`. Dortmund:
site still only shows 19 Jul 2026. Petershagen (TuS Wasserstraße): "Nächster Termin: Sommer
2027", no day. Dalkeman: dalkeman.de certificate expired; triathlon-guetersloh.de still shows
31 May 2026 only (one aggregator says 30 May 2027). Hückeswagen, Kindelsberg (tus-muesen.de),
Rheine (sc-altenrheine.de: "immer am zweiten Sonntag im August", registration opens February),
Goch (nesstri.de), Kamen (tvg-kaiserau.de): no 2027 date yet.

**Organiser site not reachable / not found** (DNS, TLS or 403): Minden (svkt07.de TLS error),
Siegburg, Riesenbeck (403 again), Löhne (aquarius), Borken, Wuppertal Cross. Borken stays
`tentative` from the aggregator.

**Working organiser URLs found** (for the next run): triteam-steinfurt.de/triathlon/,
triathlon-bielefeld.de, bochum-triathlon.de, krefeld05.de (covestro-triathlon.de redirects there),
willicher-triathlon.de, triathlon-wesel.de, atv-triathlon.de, tus-wasserstrasse.de/sport/laufen,
triathlon-guetersloh.de, tus-muesen.de (Kindelsberg), sc-altenrheine.de/ausdauer/channel-triathlon,
nesstri.de (Goch), tvg-kaiserau.de. The NRW federation calendar URL used before now returns 404.

**Leads:** Dinslaken — club page tv-jahn-hiesfeld.de lists no dates; still not added.
