# 0047: Schwimmart auch für Fluss, Teich, Gracht und niederländische Begriffe erkennen

Status: Agent Ready · Value: 5 · Stand: 2026-12-01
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

(trägt der Runner ein)
