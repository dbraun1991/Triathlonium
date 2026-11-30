# 0009: Fahrzeit ab Duisburg für die Events ohne Angabe

Status: Agent Ready · Value: 3 · Stand: 2026-11-30
Quelle: User, 2026-11-30 („Duisburg bleibt der Bezugspunkt“)
Berührt: data/2026.json, data/2027.json, README.md
Konflikte: –
Hängt ab von: –

## Idee

Vier Events haben keine Fahrzeit und fallen beim Anreise-Filter heraus: Enni-Triathlon Moers,
IRONMAN 70.3 Duisburg, Menden Cross-Triathlon, Wuppertaler Sparkassen Crosstriathlon.

## Akzeptanzkriterien

- Jeder der vier `new_events`-Einträge bekommt `travel` im selben Textformat wie die Basisdatei
  (`"112 km / 1:20 Zug"`): Straßen-km ab Duisburg Hbf (OSM-Routing, z. B. openstreetmap.org
  Directions) und ÖPNV-Zeit ab Duisburg Hbf zum Austragungsort an einem Sonntagmorgen.
  Duisburg selbst: Wert passend zum Austragungsort (Regattabahn).
- `build-data` parst alle vier (km und Minuten nicht `null`); Quelle steht im `note`.
- Satz „Travel time from Duisburg not filled in.“ aus den betroffenen `note`s entfernen.
- README, „Open questions for the maintainer“: Frage zu Duisburg entfernen; bei „The data“ oder
  im Filter-Text festhalten, dass Fahrzeiten ab Duisburg Hbf gelten.
- `npm run build` grün.

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
