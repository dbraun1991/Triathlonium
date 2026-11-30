# 0009: Fahrzeit ab Duisburg für die Events ohne Angabe

Status: Verworfen · Value: 3 · Stand: 2026-12-01
Quelle: User, 2026-11-30 („Duisburg bleibt der Bezugspunkt“)
Berührt: data/2026.json, data/2027.json, README.md
Konflikte: –
Hängt ab von: –

## Idee

Vier Events haben keine Fahrzeit und fallen beim Anreise-Filter heraus: Enni-Triathlon Moers,
IRONMAN 70.3 Duisburg, Menden Cross-Triathlon, Wuppertaler Sparkassen Crosstriathlon.

## Akzeptanzkriterien

- Jeder der drei `new_events`-Einträge (Enni Moers, Menden, Wuppertal) bekommt `travel` im selben Textformat wie die Basisdatei
  (`"112 km / 1:20 Zug"`): Straßen-km ab Duisburg Hbf (OSM-Routing, z. B. openstreetmap.org
  Directions) und ÖPNV-Zeit ab Duisburg Hbf zum Austragungsort an einem Sonntagmorgen.
  IRONMAN 70.3 Duisburg bleibt unverändert bei `"0 km / 0:00"` (Entscheidung User, 2026-12-01).
- `build-data` parst alle drei (km und Minuten nicht `null`); Quelle steht im `note`.
- Satz „Travel time from Duisburg not filled in.“ aus den betroffenen `note`s entfernen.
- README, „Open questions for the maintainer“: Frage zu Duisburg entfernen; bei „The data“ oder
  im Filter-Text festhalten, dass Fahrzeiten ab Duisburg Hbf gelten.
- `npm run build` grün.

## Offene Fragen

- Runner, 2026-12-01: Nur drei der vier Events sind `new_events` (Enni Moers und Wuppertal in
  `data/2027.json` bzw. `data/2026.json`, Menden in `data/2026.json`). **IRONMAN 70.3 Duisburg**
  steht in der Basisdatei `data/triathlons-nrw-2026.json` mit `"0 km / 0:00"` — wird schon
  geparst (km 0, Minuten 0, nicht `null`) und fällt beim Anreise-Filter nicht heraus. Für einen
  Wert „passend zur Regattabahn“ gibt es zwei Wege, beide außerhalb der Kriterien:
  (a) die Basisdatei an dieser Stelle korrigieren (ADR-0006: „fix mistakes in place with a note“),
  (b) `travel` in Overlay-`updates` neu erlauben (`scripts/build-data.mjs`, nicht in `Berührt`).
  Oder (c) IRONMAN bei „0 km / 0:00“ lassen und nur die drei `new_events` füllen?
  Nichts geändert.
- **Antwort User, 2026-12-01: (c)** — IRONMAN bleibt bei „0 km / 0:00“ (die Regattabahn liegt in
  Duisburg), nur die drei `new_events` füllen. Kriterien angepasst.

- **Verworfen, Hauptsitzung 2026-12-01:** Fahrzeit heißt jetzt Auto ([ADR-0022](../adrs/0022-travel-time-by-car.md)). Idee 0023 berechnet sie per Skript für alle Events, auch für diese drei.

## Umsetzung

(trägt der Runner ein)
