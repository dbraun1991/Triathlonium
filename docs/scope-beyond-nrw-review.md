# Scope review: races beyond NRW? (idea 0041)

Date: 2026-12-01 · Runner · Research and assessment only. Nothing in `data/`, `src/`, `scripts/` or the ADRs was
changed. The decision is the user's; afterwards the main session writes an ADR and implementation ideas.

## Question

[ADR-0011](adrs/0011-scope-what-counts-as-a-triathlon.md) limits the dataset to swim–bike–run races in NRW. The site measures
everything from Duisburg-Neudorf at the western edge of NRW. So: which races outside NRW are as close as races that are
already listed, how many are there, and what would including them cost?

## Method

- **Finding:** running.life region calendars (allowed for finding by ADR-0009).
  - Read: Gelderland, Overijssel, Limburg (NL), Utrecht, Niedersachsen, Rheinland-Pfalz, Hessen and Belgium (all pages).
  - Noord-Brabant returned HTTP 404 and was covered by web searches instead.
  - Web searches also covered the Nijmegen/Arnhem/Winterswijk area, Emsland/Grafschaft Bentheim, Ostbelgien and
    Westerwald.
  - Kept: swim–bike–run races with a sprint, short or middle class (ADR-0011 rules; cross allowed).
  - Dropped: duathlons, aquathlons, swim-runs, multisport raids, winter triathlons and full-distance-only races
    (IRONMAN Frankfurt, IRONMAN Knokke).
- **Drive times:** a throwaway script in the runner's scratchpad, not in the repo.
  - One Nominatim geocode for the town plus one OSRM route from Duisburg-Neudorf (51.4260, 6.7910), the same server
    as `scripts/car-times.mjs`.
  - Rate: ≤ 1 request/s per service, generic User-Agent.
  - Precision: the town centre, not the venue, so expect ± 5–10 min.
- **Organiser check:** done only for the 14 races within 90 min (1 page/s, no forms).
  - 8 of the 14 organiser sites were reached and confirmed: Weert, High Tech Triathlon, Gelreman, Nordhorn, Apeldoorn,
    Wijchen, Eibergen and Rijntocht.
  - Failed: for Stein, Ostbelgien, Lichtenvoorde and Geldrop the guessed domain was wrong or did not resolve.
  - Zutphen and Holten were not fetched.
  - All other dates are **calendar only**: a hint, not a confirmed date (ADR-0009).
- **Gap:** Noord-Brabant and Dutch Limburg are probably incomplete (one calendar page failed, and the Limburg page
  lists only 6 events). Count the totals below as a lower bound.

## Candidates (47, sorted by car time)

The "Distances" column is as listed; "?" means the calendar shows no distances. Most dates are 2027 calendar slots.

| Car | km | Race | Place | Region | Distances | Next date | Source | Site language |
|---|---|---|---|---|---|---|---|---|
| 1:01 | 76 | Cross Triathlon Lichtenvoorde | Lichtenvoorde | NL Gelderland | Sprint, Short (cross) | 21 Mar 2027 | calendar only (organiser domain not resolvable) | nl |
| 1:06 | 81 | Smiley Sprint Triathlon | Winterswijk | NL Gelderland | Sprint? | 23 Aug 2026 (one aggregator; doubtful) | calendar only, unconfirmed | ? |
| 1:10 | 93 | Triathlon Geldrop | Geldrop | NL Noord-Brabant | Mini, Sprint | 19 Jun 2027 | calendar only (organiser domain not resolvable) | nl |
| 1:13 | 89 | Stadstriathlon Weert | Weert | NL Limburg | Sprint, Short, Middle (+ full) | 12–13 Jun 2027 | organiser (stadstriathlonweert.nl) | nl |
| 1:15 | 91 | Triathlon Eibergen | Eibergen | NL Gelderland | Sprint? (not shown) | 5 Sep 2027 | organiser (triathloneibergen.nl, "save the date") | nl |
| 1:16 | 100 | High Tech Triathlon | High Tech Campus | NL Noord-Brabant | Sprint?, Short | 6 Sep 2026 (no 2027 yet) | organiser for 2026 (hightechtriathlon.com) | nl/en |
| 1:17 | 110 | Triathlon Wijchen | Niftrik | NL Gelderland | Sprint, Short | 27 Jun 2027 | organiser (triathlonwijchen.nl) | nl |
| 1:19 | 112 | Gelreman Triatlon | Elst | NL Gelderland | Short, Middle (+ full) | 28 Aug 2027 | organiser (gelreman.nl) | nl |
| 1:22 | 122 | Rijntocht | Renkum | NL Gelderland | Sprint, Short (cross) | 28 Aug 2027 | organiser (rijntocht.nl, "save the date") | nl |
| 1:23 | 116 | Triathlon Stein | Stein | NL Limburg | Sprint, Short | 30 May 2027 | calendar only (guessed domain is not the organiser) | nl |
| 1:25 | 123 | Triathlon Apeldoorn | Apeldoorn | NL Gelderland | Short (1/40/10) | 5 Sep 2026 (no 2027 yet); calendar 4 Sep 2027 | organiser for 2026 (triathlonapeldoorn.nl) | nl |
| 1:26 | 116 | Stadstriatlon Zutphen | Zutphen | NL Gelderland | Mini, Sprint | 13 Sep 2026 (aggregator) | calendar only (not fetched) | nl |
| 1:26 | 128 | Ostbelgien Triathlon | Eupen | BE Liège | Middle | 1 Aug 2027 (2026: full by 30 Jun) | calendar only (guessed domain not resolvable) | de |
| 1:29 | 131 | Nordhorner Triathlon | Nordhorn | DE Niedersachsen | ? (not shown) | 4 Jul 2027 | organiser (nordhorner-triathlon.de) | de |
| 1:31 | 132 | Triathlon Veenendaal | Veenendaal | NL Utrecht | ? (not shown) | 29 Aug 2026; 2027 unclear | calendar only | nl |
| 1:34 | 126 | Triathlon Rosmalen | Rosmalen | NL Noord-Brabant | ? | unknown | calendar only | nl |
| 1:36 | 134 | Rivierenland Triathlon | Buren | NL Gelderland | Sprint, Short | 4 Jul 2027 | calendar only | nl |
| 1:36 | 132 | Long Course Weekend Maastricht | Maastricht | NL Limburg | Middle (+ full) | 21–23 May 2027 | calendar only | nl/en |
| 1:36 | 132 | IRONMAN 70.3 Maastricht-Limburg | Maastricht | NL Limburg | Middle | 5 Sep 2027 (sold out) | calendar only | en |
| 1:37 | 136 | Raiffeisentriathlon | Hamm (Sieg) | DE Rheinland-Pfalz | ? (not shown) | 11 Jul 2027 | calendar only | de |
| 1:39 | 144 | Heuvelrug Triathlon | Woudenberg | NL Utrecht | Sprint, Short | 18 Sep 2027 | calendar only | nl |
| 1:39 | 154 | Löwentriathlon | Freilingen | DE Rheinland-Pfalz | Sprint, Short, Middle | 29–30 May 2027 | calendar only | de |
| 1:39 | 159 | Dreikirchener Triathlon | Dreikirchen | DE Rheinland-Pfalz | ? (not shown) | 27 Jun 2027 | calendar only | de |
| 1:40 | 147 | Triathlon van Epe | Epe | NL Gelderland | Short, Middle | 22 Aug 2027 | calendar only | nl |
| 1:44 | 137 | The Cave Triathlon | Kanne | BE Limburg | Sprint, Middle | 24 Jul 2027 | calendar only | nl/en |
| 1:44 | 133 | Hoeks Triatlon Lommel | Lommel | BE Limburg | Sprint, Short | 8 Aug 2027 | calendar only | nl |
| 1:44 | 156 | Triathlon d'Oupeye | Oupeye | BE Liège | promo? | 27 Sep 2026 (aggregator) | calendar only | fr |
| 1:45 | 155 | Triathlon Holten | Holten | NL Overijssel | Sprint, Short | 2–3 Jul 2027 | calendar only (organiser not fetched) | nl/en |
| 1:45 | 174 | Emsland Triathlon | Meppen | DE Niedersachsen | Sprint | 22 Aug 2026 (aggregator) | calendar only | de |
| 1:46 | 138 | Tilburgse Triathlon | Tilburg | NL Noord-Brabant | Sprint, Short | 12 Sep 2026 (aggregator) | calendar only | nl |
| 1:50 | 138 | XTERRA Ardennes / La Gileppe Trophy | Lac de la Gileppe | BE Liège | Sprint, Short, Middle (cross + road) | 6–8 Aug 2027 | calendar only | fr/en |
| 1:50 | 138 | Team Triathlon eXperience TTX | Lac de la Gileppe | BE Liège | team | 26 Jun 2027 | calendar only | fr |
| 1:52 | 158 | Triatlon Vroomshoop | Vroomshoop | NL Overijssel | ? | 5 Sep 2026 (aggregator) | calendar only | nl |
| 1:55 | 166 | Triathlon Zwolle | Zwolle | NL Overijssel | Sprint, Short | 18 Sep 2027 | calendar only | nl |
| 1:55 | 197 | Linden Triathlon | Heede | DE Niedersachsen | Sprint, Short | 27 Jun 2027 | calendar only | de |
| 1:56 | 158 | Triathlon des Hautes Fagnes | Robertville | BE Liège | Short, Middle | 30 May 2027 | calendar only | fr |
| 1:58 | 170 | Tri Bütgenbach | Bütgenbach | BE Liège | Sprint | 13 Jun 2027 | calendar only | de/fr |
| 2:02 | 174 | Triathlon IJsselmuiden | IJsselmuiden | NL Overijssel | Sprint | 17 Apr 2027 | calendar only | nl |
| 2:13 | 193 | Triathlon de la Salm | Vielsalm | BE Luxembourg | Sprint, Short, Middle | 10–11 Jul 2027 | calendar only | fr |
| 2:14 | 209 | Erich-Fill-Triathlon | Taunusstein | DE Hessen | Sprint, Short | 16 May 2027 | calendar only | de |
| 2:17 | 190 | Twistesee-Triathlon | Bad Arolsen | DE Hessen | Sprint, Short | 12 Sep 2027 | calendar only | de |
| 2:24 | 201 | Mittelmosel Triathlon | Bullay | DE Rheinland-Pfalz | Sprint | 20 Jun 2027 | calendar only | de |
| 2:29 | 235 | Hamelner Triathlon | Hameln | DE Niedersachsen | Sprint | 23 May 2027 | calendar only | de |
| 2:33 | 202 | Burgwald Triathlon | Bottendorf | DE Hessen | Sprint, Short | 13 Jun 2027 | calendar only | de |
| 2:34 | 257 | Silbersee-Triathlon | Stuhr | DE Niedersachsen | Sprint, Short | 26 Jul 2026; 2027 planned | calendar only | de |
| 2:34 | 215 | Edersee-Triathlon | Waldeck | DE Hessen | ? (not shown) | 26 Jun 2027 (fully booked) | calendar only | de |
| 2:54 | 263 | CherryMan | Witzenhausen | DE Hessen | ? | 12 Jun 2027 | calendar only | de |

## Comparison with today's NRW list

Of the 46 NRW races in `events.json` (car times, ADR-0022):

| Car time from Neudorf | NRW races today |
|---|---|
| ≤ 60 min (incl. 1 by bike) | 19 |
| ≤ 90 min | 32 |
| > 90 min | **14**: Verl 91, Dalkeman 93, Möhnesee 94, Kindelsberg 94, Hennesee 96, Harsewinkel 99, Sassenberg 101, Bielefeld 102, Steinbeck 103, Lipperland 111, Aquarius 121, Minden 130, Wasserstraße 140, Höxter 158 |
| > 120 min | 4 |

So 14 races outside NRW (61–90 min) are **closer** than 14 races that are already listed, and none is within 60 min.
The nearest are Lichtenvoorde (61), Winterswijk (66, doubtful), Geldrop (70), Weert (73), Eibergen (75), Eindhoven (76)
and Wijchen (77).

## Variants

| Variant | Additional races | Of which confirmed by organiser | Notes |
|---|---|---|---|
| **A** NRW only (status quo) | 0 | – | Nothing to do. |
| **B60** NRW + outside ≤ 60 min | 0 | – | Pointless: nothing is that close. |
| **B90** NRW + outside ≤ 90 min | 14 (13 if the doubtful Winterswijk entry is dropped): 12 NL, 1 DE (Nordhorn), 1 BE (Eupen) | 8 | Mostly the Dutch border region (Achterhoek, Nijmegen/Arnhem, Eindhoven, Weert). |
| **B120** NRW + outside ≤ 120 min | 37: 23 NL, 6 DE, 8 BE | 8 | Adds Twente/Zwolle, Utrecht, Maastricht, Westerwald, Emsland and East Belgium; almost doubles the yearly research. |
| **C** NRW + German neighbours ≤ 90 min (no foreign races) | 1 (Nordhorn) | 1 | With ≤ 120 min: 6 (Nordhorn, Heede, Meppen, Freilingen, Hamm/Sieg, Dreikirchen). Little gain, because the close races are in NL. |
| **D** radius instead of border: everything ≤ 90 min, NRW included | +14 outside, −14 NRW races over 90 min | 8 | Same size (~46). Drops Bielefeld, Höxter, Minden etc., which contradicts the "NRW" promise of the site. |

## Consequences of B90 / B120 (affected files)

- **Name and wording:** the title "Triathlons in NRW", the hero, the `doc.title` texts in `src/i18n.js`, `README.md`
  and `agents.md`.
  - A new ADR is needed, superseding the "in NRW" part of ADR-0011.
  - A name like "Triathlons around NRW" / "NRW & border region" would fit.
- **Map:**
  - `MAP_BOUNDS` (in `scripts/build-data.mjs`, `src/map.js` and `scripts/mkmap.py`) ends at longitude 5.85 E today.
  - Geldrop (5.56), Eindhoven (5.45), Weert (5.71) and Wijchen (≈ 5.70) lie west of it, so the bounds need to move to
    ≈ 5.3 E; Eupen and Nordhorn are already inside.
  - `public/map-nrw.jpg` must be regenerated with `mkmap.py`, and the home pin percentage in `views.js` changes.
  - B120 also needs ≈ 52.6 N for Zwolle/IJsselmuiden and Emsland.
  - The start view would show a bit more NL; NRW stays central.
- **Data:**
  - The base file `data/triathlons-nrw-2026.json` stays NRW only (ADR-0006: do not restructure).
  - New races would come in as `new_events` in `data/2026.json` / `data/2027.json`, plus `data/locations.json`, plus
    a run of `scripts/car-times.mjs` for `data/travel-car.json`.
  - They have no fees or distances from the spreadsheet, so those have to be researched too (like Enni-Triathlon Moers).
  - Research effort per year: B90 needs about 14 more organiser sites, B120 about 37. Today there are 46.
  - Of the 14 closest, 6 organiser sites were not found with an obvious domain, so researching each new race takes
    real time once.
- **Language:**
  - All B90 sites except Nordhorn and Eupen are Dutch-only (the High Tech Triathlon also has English).
  - Race names stay original (ADR-0010), which is fine. Notes would be written from Dutch sources.
  - B120 adds French-language Belgian sites.
- **Licence:** Dutch races usually need a day licence for non-NTB members.
  - None of the fetched organiser pages was checked for this; it should be noted per race only where the organiser
    states it, as the task requires.
  - This is not a blocker.
- **Filter:**
  - The drive-time slider (ideas 0029/0034) already does the job; a separate "region/country" filter is not needed
    for B90.
  - A small country badge (🇳🇱 / 🇧🇪 / "Nds.") in cards, table and detail would help orientation.
  - For B120 a country filter could become useful, but the slider is still the main tool.
- **Scope rules:** the sprint/short/middle rule fits Dutch "1/8" and "1/4" (= sprint and short).
  - Several Dutch races also offer "1/16" or mini distances, which are ignored as today.
  - Cross races (Lichtenvoorde, Rijntocht) would carry `format: "cross"` as in NRW.

## Recommendation

**B90: NRW stays complete, plus races outside NRW up to 90 min by car.**

- It matches what the site is for: picking races reachable from Duisburg-Neudorf.
- It roughly offsets the 14 NRW races that are already further away, without dropping any of them (D would break the
  "NRW" promise).
- The cost is moderate: about 14 more sites per year, a map bounds change, and one ADR.
- C brings almost nothing, because the close races are Dutch.
- B120 almost doubles the research for races that are further away than most of the list.

Open decisions for the user:

1. Variant: B90 (recommended), B120, C, D or A.
2. The radius limit: 90 min (recommended) or another value.
3. The name or title of the site once it is no longer NRW only.
4. Whether to show a country badge, and whether a country filter is wanted (not recommended for B90).
5. Whether the drive-time radius should also apply to future NRW additions (recommended: no, NRW stays complete).
6. How to handle races without a reachable organiser site (Stein, Lichtenvoorde, Geldrop, Eupen): research further,
   or list them only as `unverified` from the calendar, as the spreadsheet did for NRW.
