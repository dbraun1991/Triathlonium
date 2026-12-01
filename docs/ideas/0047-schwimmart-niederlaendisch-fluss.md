# 0047: Schwimmart auch für Fluss, Teich, Gracht und niederländische Begriffe erkennen

Status: Umgesetzt · Value: 5 · Stand: 2026-12-01
Quelle: Runner, 2026-12-01, bei Idee 0045 (zuerst als 0046 angelegt; umbenannt, weil die Hauptsitzung 0046 parallel vergeben hat)
Berührt: scripts/build-data.mjs, migrations/0009_swim_water.sql (neu), worker/src/index.js, src/data.js (falls nötig), src/views.js, src/i18n.js, src/style.css (falls nötig), README.md, agents.md (Datenfluss)
Konflikte: ADR-0012 (unbekannt = `null`) — gelöst: [ADR-0026](../adrs/0026-swim-type-open-water-by-default-with-water-kind.md)
Hängt ab von: –

## Idee

`swimType()` in `scripts/build-data.mjs` (ADR-0012) erkennt Freiwasser nur an deutschen Wörtern:
`badesee`, `see`, `kanal`, `rhein`, `hafen`, `talsperre`, `regattabahn`. Seit der Grenzregion (ADR-0025)
fehlen deshalb bei mehreren Rennen die Schwimmart und der Filter „Pool / Open water“:
- High Tech Triathlon: Teich / vijver
- Triathlon Eibergen: Fluss Berkel
- Stadstriatlon Zutphen: Vispoortgracht

Bei Wijchen und Geldrop ist das Gewässer unbekannt.

Mögliche Richtung (offen): Wörter wie `fluss`, `teich`, `gracht`, `vijver`, `plas`, `meer`, `rivier`, `zwembad`
ergänzen, oder ein explizites Feld `swim_type` in `new_events` erlauben.

## Akzeptanzkriterien

_Entscheidung User, 2026-12-01: „versuche die niederländischen worte zu matchen. ich würde alles außer pool als
freiwasser bezeichnen. die info sollte aber nicht komplett untergehen.“ → ADR-0026._

**Ableitung in `build-data`**
- `swim_type`: zuerst explizite Freiwasser-Wörter (damit „Badesee“ Freiwasser bleibt), dann Pool-Wörter
  DE + NL (`hallenbad`, `freibad`, `schwimmbad`, `bad\b`, `zwembad`, `pool`, die heutigen Sonderfälle wie
  `erlbad`, `nordbad`) → `pool`; **jeder andere nicht leere Text → `open-water`**. Ohne Text: `null`.
- Neues Feld `swim_water`: `lake` (see, badesee, baggersee, meer, plas, ven), `river` (fluss, rivier,
  Flussnamen, die in den Daten vorkommen, z. B. rhein, maas, waal, ijssel, berkel), `canal` (kanal, kanaal,
  gracht), `harbour` (hafen, haven), `reservoir` (talsperre, stausee, stuwmeer), `pond` (teich, weiher,
  vijver), `rowing` (regattabahn, roeibaan); sonst `null`. Wortliste darf der Runner anhand der echten
  Venue-Texte ergänzen; keine Flussnamen, die auch als Ortsname auftauchen (z. B. „Lippe“ in
  „Lipperland“), ohne Wortgrenze prüfen.
- D1: Migration `swim_water`, `seed.sql` füllt sie, Worker liefert sie. Keine `db:*`-Skripte ausführen.

**Anzeige**
- Badge: „Open water · river“ (DE „Freiwasser · Fluss“), ohne Art nur „Open water“. Pool unverändert.
- Detail: Venue-Text wie heute, dahinter „— Open water · river“; ohne erkannte Art **„— Open water
  (assumed)“** / DE „— Freiwasser (angenommen)“.
- Tabelle Spalte Schwimmen: Text mit Art wie im Badge. Filter (Toolbar-Chips, Tabellen-Spalte) bleiben
  bei Pool / Freiwasser.
- Neue Texte (7 Arten + „assumed“) in `en`, `de`, `fr`, `es`, i18n-Check grün.

**Bericht und Prüfung**
- Tabelle **aller** Events mit Venue-Text → `swim_type` / `swim_water` vorher und nachher. Jede Änderung
  von `pool` ↔ `open-water` eines bisher erkannten Events einzeln begründen (soll es nicht geben).
- Liste der Events mit „(assumed)“ und der Events ohne Venue-Text.
- High Tech Triathlon, Eibergen, Zutphen sind danach Freiwasser mit Art (pond / river / canal).
- `README.md` und `agents.md` (Datenfluss) anpassen. `npm run build` grün. Im Browser kurz geprüft
  (Badge, Detail, Filter „Open water“ zeigt die NL-Rennen).


## Offene Fragen

–

## Umsetzung

**2026-12-01, Runner.**

Geändert:
- `scripts/build-data.mjs`:
  - `swim_water` aus `course.swim`, geprüft in dieser Reihenfolge:
    - `rowing` (regattabahn, roeibaan)
    - `reservoir` (talsperre, stausee, stuwmeer); vor `lake`, wegen „Stausee“
    - `harbour` (hafen, haven)
    - `canal` (kanal, kanaal, gracht)
    - `river` (fluss, rivier, rhein, rijn, nederrijn, maas, waal, ijssel, berkel)
    - `pond` (teich, weiher, vijver)
    - `lake` (…see, meer, plas/plassen, ven)
  - Niederländische Kurzwörter und Flussnamen nur mit Wortgrenze.
  - `swim_type`: Erkannte Gewässerart ergibt `open-water`, sonst Pool-Wörter DE + NL (`zwembad` neu) ergeben `pool`,
    sonst jeder Text `open-water`, ohne Text `null`. `swim_water` gibt es nur bei Freiwasser.
  - `seed.sql` füllt `swim_water`.
- `migrations/0009_swim_water.sql` (neu). `worker/src/index.js` liefert `swim_water`.
- `src/views.js`:
  - Badge „🌊 open water · river“, also auch die Tabellenspalte.
  - Detail „— 🌊 open water · river“; ohne erkannte Art „— 🌊 open water (assumed)“.
  - Die Filter (Chips, Spalte) sind unverändert.
- `src/i18n.js`: `water.lake/river/canal/harbour/reservoir/pond/rowing` und `swim.assumed` in en/de/fr/es.
- `README.md`: Feature „Swim venue“. `agents.md`: Datenfluss und Modultabelle (ADR-0026).
- `src/data.js` und `src/style.css` blieben unverändert.

Test: `npm run build` grün (i18n 158 Schlüssel).

**Vorher → nachher, alle 57 Events** (Typ / Art):

| Typ vorher → nachher | Art | Events |
|---|---|---|
| open-water → open-water | lake | Verler See, Aasee, Möhnesee, Elfrather See (Regatta), Rijkerswoerdse Plassen (Baggersee), Wisseler See, Blausteinsee, Hennesee, Lipperland „See (1\|2]“, Badesee (Nibelungen, Höxter), Vechtesee, Torfmoorsee, Saerbecker Badesee, Feldmark(/Euro)see, PHOENIX See, Borken „See“, Auesee |
| open-water → open-water | river | Bonn „Rhein, keine Wende“, Köln „Rhein, mit Wende“, Rijntocht „Rhein (Nederrijn)“ |
| open-water → open-water | canal | Dortmund-Ems-Kanal, Mittellandkanal, Weert „Kanal Zuid-Willemsvaart“ |
| open-water → open-water | harbour | Münster „Hafenbecken“, „Hafen Stein“ |
| open-water → open-water | reservoir | Bever Talsperre |
| open-water → open-water | rowing | IRONMAN Duisburg „Regattabahn“ |
| pool → pool | – | 21 Events (Hallenbad, Schwimmbad, Freibad, Naturfreibad, Nordbad, Erlbad, „Freibad?“, Zwembad Meekenesch, „heated … pool“, „Heated Neuenhof pool“) |
| **null → open-water** | **pond** | High Tech Triathlon „Teich (vijver) am High Tech Campus“ |
| **null → open-water** | **canal** | Stadstriatlon Zutphen „Vispoortgracht“ |
| **null → open-water** | **river** | Triathlon Eibergen „Berkel (Fluss)“ |
| null → null | – | ohne Venue-Text: Enni-Triathlon Moers, Tri-4-Fun Minden, Triathlon Geldrop, Triathlon Wijchen |

- **Wechsel pool ↔ open-water: 0.** Nur die drei Grenzregion-Rennen ändern sich, wie verlangt.
- **„(assumed)“: keins** mit den heutigen Daten.
- Hennesee und Möhnesee sind eigentlich Talsperren, stehen im Text aber als „…see“ und zählen daher als `lake`. Das
  ist eine Folge der Textregel, es wurde nichts umgedeutet.

Geprüft in Chrome headless:
- Eibergen-Karte: EN „🌊 open water · river“, DE „🌊 Freiwasser · Fluss“.
- Detail: „Berkel (Fluss) — 🌊 open water · river“, DE Bonn „Rhein, keine Wende — 🌊 Freiwasser · Fluss“; Pool
  unverändert „Hallenbad 25m — 🏊 pool“.
- **Filter „Open water“** zeigt die NL-Rennen:
  - 2026: Gelreman (lake), High Tech (pond), Zutphen (canal).
  - 2027: Stein (harbour), Weert (canal), Nordhorn (lake), Gelreman, Rijntocht (river), Eibergen (river); High Tech
    und Zutphen als „Date TBA“.
- Tabellenspalte Schwimmen bei Weert: „🌊 open water · canal“.
- **„(assumed)“-Pfad** mit einem temporären Venue-Text „Hoogeerd“ für Wijchen (danach per `git restore` entfernt):
  - EN „Hoogeerd — 🌊 open water (assumed)“, DE „… (angenommen)“, FR „… (supposé)“, ES „… (supuesto)“.
- Keine Konsolenfehler.
