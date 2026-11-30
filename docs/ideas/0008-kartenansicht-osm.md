# 0008: Kartenansicht als dritter Reiter (OpenStreetMap)

Status: Umgesetzt · Value: 7 · Stand: 2026-11-30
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

Runner, 2026-11-30.

- `data/locations.json` (neu): alle 46 Events, Nominatim (OSM), 4 Nachkommastellen. Benannter
  Schwimmort, wenn er im Kurs-Text steht und ≤ 15 km von der Ortsmitte liegt (z. B. Verler See,
  Elfrather See, Regattabahn Duisburg, Hennesee, Phoenix-See), sonst Ortsmitte (bei Freibad/Hallenbad
  ohne Namen). Korrigiert: „Verl“ lieferte zuerst **Werl** → Verler See; Löhne = Ortsmitte.
  Kamen statt der Tippfehler-Location „Karmen“ gesucht (Datenfeld unverändert).
- `scripts/mkmap.py` (neu, Python + Pillow wie im Vorbild): Zoom 8, Grenzen 5.85–9.47° O /
  50.31–52.54° N, Kachel-Cache `~/.cache/triathlonium-osm-tiles`, User-Agent ohne persönliche Daten,
  12 Kacheln einmalig geladen. Gibt die Position des Duisburg-Markers aus.
- `public/map-nrw.jpg` (neu): 659×651 px, 150 KB.
- `scripts/build-data.mjs`: liest `locations.json` (unbekannter Name → Build-Fehler), setzt
  `geo: { lat, lon, x, y }` mit Web-Mercator-Prozenten; `MAP_BOUNDS` = Grenzen des Skripts.
- **Zusätzlich zu `Berührt`** (ADR-0003, gleiche Form von API und JSON): `migrations/0004_geo.sql`
  (`lat`, `lon`, `map_x`, `map_y` auf `events`), `seed.sql` schreibt sie, `worker/src/index.js` gibt `geo` zurück.
- `index.html`: dritter Reiter „Map“. `src/main.js`: rendert `renderMap`, merkt sich `map` als Ansicht.
- `src/views.js`: `renderMap` — `<button class="pin st-<status>" data-id>` je gefiltertem Rennen
  (Klick → vorhandener Detaildialog, Tastatur über Tab, Name/Ort/Datum/Status als `title` und
  `aria-label`), 🏠-Marker „Duisburg“, Attribution als `figcaption` auf der Karte, kleine Legende.
- `src/style.css`: Karte (max. 760 px), Pins in den Statusfarben, Marker, Attribution, Legende.
- `agents.md` (Data flow, Module Layout) und `README.md` („The data“) nennen Map, Skript und Datei.

Prüfung:
- `npm run build` grün; alle 46 Events haben `geo`; `dist/map-nrw.jpg` vorhanden; keine `dependencies`.
- Kopie mit unbekanntem Namen → `locations.json: unknown event "Nirgendwo"`.
- Headless Chrome (gebauter Stand, Ansicht Map, 2027): Reiter „Map“ `aria-selected="true"`,
  33 Pins (31 confirmed grün, 2 tentative orange = alle 2027-Rennen), Attribution vorhanden.
  Screenshots 1100 px und 375 px: Pins liegen auf Münster, Bielefeld, Köln, Aachen usw.,
  Duisburg-Marker zwischen Moers und Essen, kein horizontales Scrollen auf 375 px.
- Klick, Tastaturbedienung und Filterwechsel im Browser nicht durchgeklickt (gleicher Code wie Liste:
  `filtered()` und der `[data-id]`-Klick-Handler). `db:*` nicht ausgeführt.

Nicht geändert: `agents.md` → „Features & Future Work“ nennt noch „map view (Leaflet + OSM)“.
Im Ruhrgebiet überlappen Pins (laut ADR-0018 erwartet).
