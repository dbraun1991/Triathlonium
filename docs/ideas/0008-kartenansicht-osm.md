# 0008: Kartenansicht als dritter Reiter (OpenStreetMap)

Status: Agent Ready · Value: 7 · Stand: 2026-11-30
Quelle: User, 2026-11-30
Berührt: index.html, src/main.js, src/views.js, src/style.css, scripts/build-data.mjs, scripts/mkmap.* (neu), data/locations.json (neu), public/map-nrw.jpg (neu), agents.md, README.md
Konflikte: ADR 0002 (keine Laufzeit-Abhängigkeiten) — gelöst: [ADR-0018](../adrs/0018-map-view-static-osm-image.md) (statisches OSM-Bild, keine Bibliothek)
Hängt ab von: –

## Idee

Neben List und Calendar ein Reiter **Map**: NRW-Karte mit einem Pin je gefiltertem Rennen.
Vorbild (darf gelesen werden, nichts dort ändern): `~/code/devland/ChristmasMarket` —
`scripts/mkmap.py` baut aus OSM-Kacheln ein statisches Bild und gibt Pin-Positionen in Prozent
aus; `index.html` dort zeigt die `.pin`-Links und die Attribution.

## Akzeptanzkriterien

- `data/locations.json`: `{ "<Eventname>": { "lat": …, "lon": … } }` für **alle** Events
  (Schwimm-/Startort, sonst Ortsmitte), Koordinaten aus OpenStreetMap/Nominatim, 4 Nachkommastellen.
  `build-data` lässt den Build bei unbekanntem Namen scheitern und gibt die Koordinaten je Event aus.
- Ein Skript in `scripts/` (Node oder Python wie im Vorbild) erzeugt `public/map-nrw.jpg` aus
  OSM-Kacheln, eine Zoomstufe, die ganz NRW zeigt; User-Agent ohne persönliche Daten, Kachel-Cache
  außerhalb des Repos. Bild ≤ 600 KB, eingecheckt. Build und CI laden keine Kacheln.
- Die Umrechnung lat/lon → Prozent passt zur Bildkante (Web-Mercator), Pins liegen sichtbar am Ort.
- Toolbar hat drei Reiter List / Calendar / Map (gleiches Tab-Muster, `aria-selected`).
- Map zeigt Pins für die Rennen, die die aktuellen Filter (Jahr, Distanz, Schwimmart, Anreise,
  Suche) zeigen; Pin-Farbe oder -Form unterscheidet den Status; Klick öffnet den Detaildialog;
  Pins per Tastatur erreichbar, Name als Tooltip/Label.
- Duisburg (Bezugspunkt der Fahrzeiten) ist als eigener Marker erkennbar.
- Attribution „© OpenStreetMap contributors“ mit Link auf https://www.openstreetmap.org/copyright
  immer sichtbar. Karte auf 375 px Breite ohne horizontales Scrollen.
- `agents.md` (Module Layout, Data flow) und README nennen Map, Skript und `data/locations.json`.
- Keine neue npm-Abhängigkeit in `dependencies`; `npm run build` grün.

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
