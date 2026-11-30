# 0022: Interaktive Karte mit Leaflet (Zoom, Verschieben)

Status: Umgesetzt · Value: 7 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („make the map interactionable“; Wahl: Leaflet + Live-OSM-Kacheln, kein Clustering)
Berührt: package.json, package-lock.json, src/map.js (neu), src/views.js, src/main.js, src/style.css, src/i18n.js, scripts/build-data.mjs (nur Kommentar), agents.md, README.md
Konflikte: ADR 0002 (keine Laufzeit-Abhängigkeit) — gelöst: [ADR-0021](../adrs/0021-interactive-map-leaflet-osm-tiles.md), Ausnahme nur für die Karte · ADR 0018 (statisches Bild) — gelöst: von ADR-0021 teilweise abgelöst, Bild bleibt Offline-Fallback
Hängt ab von: Idee 0015 (i18n `t()`, ändert dieselben Dateien), Idee 0020 (Pin-Formen, die hier übernommen werden)

## Idee

Der Reiter „Map“ zeigt heute ein statisches Bild (Zoom 8) ohne Zoom, und im Ruhrgebiet liegen die
Pins übereinander. Künftig ist er eine echte Leaflet-Karte mit Live-OSM-Kacheln, auf der man
zoomen und verschieben kann. Regeln laut ADR-0021.

## Akzeptanzkriterien

**Abhängigkeit und Laden**
- `leaflet` steht in `dependencies` mit exakter Version (kein `^`): `1.9.4`. Kein CDN.
- Leaflet (JS und `leaflet/dist/leaflet.css`) wird per dynamischem `import()` erst geladen, wenn der
  Map-Reiter geöffnet wird. `npm run build` erzeugt dafür einen eigenen Chunk. Leaflet und
  Leaflet-CSS liegen nicht im Haupt-Chunk. Der Haupt-Chunk wächst nur um den Lade- und Fallback-Code,
  höchstens um 3 kB (gzip 1,5 kB). Größe vorher/nachher im Bericht. `vite.config.js` bleibt unverändert.
- Die Kartenlogik liegt in `src/map.js`. `views.js` liefert nur den Container und die Legende.

**Karte**
- Kacheln von `https://tile.openstreetmap.org/{z}/{x}/{y}.png`, `maxZoom` 16, `minZoom` 7.
  Attribution „© OpenStreetMap contributors“ mit Link auf die Copyright-Seite, immer sichtbar.
- Startansicht: `fitBounds` auf `MAP_BOUNDS` (ganz NRW). `maxBounds` ist etwas größer als NRW,
  sodass man nicht weit aus NRW hinausschieben kann.
- Bedienung: +/−-Knöpfe, Doppelklick, Ziehen, Pinch auf Touch. Das **Mausrad** zoomt erst, nachdem
  man in die Karte geklickt hat (vorher scrollt die Seite normal weiter). Verlässt die Maus die Karte,
  ist das Mausrad wieder aus.
- Die Karte ist auf dem Desktop etwa so groß wie heute (max. 760 px breit) und auf dem Handy höchstens
  70 vh hoch, damit die Seite daneben scrollbar bleibt. Kein horizontales Scrollen bei 375 px.

**Pins**
- Ein Marker pro gefiltertem Rennen mit `geo` an `geo.lat/geo.lon` (nicht mehr `x/y`), als
  `L.divIcon` mit demselben Inneren wie heute (`<span class="dot st-…">`). So gelten die Formen
  aus Idee 0020 weiter. Die Pins behalten beim Zoomen ihre Pixelgröße. Kein Clustering.
- Hover und Tastaturfokus zeigen sofort das Label aus Idee 0018 (Name fett, darunter Ort · Datum).
  Es bleibt innerhalb der Karte, z. B. als Leaflet-Tooltip oder als das vorhandene `.pin-label`.
- Klick, Enter oder Leertaste auf einen Pin öffnen den vorhandenen Detaildialog (auch `race=` im
  Link wie bisher). Pins sind per Tab erreichbar und haben das bisherige `aria-label`.
- Der Home-Pin „🏠 Duisburg“ steht an Duisburg Hbf (51.4297, 6.7762) und ist nicht anklickbar.
- Alle Texte aus den Daten laufen durch `esc()`, bevor sie in HTML landen.

**Zusammenspiel mit dem Rest**
- Filter-, Jahr- und Suchänderungen aktualisieren nur die Marker. Zoom und Ausschnitt bleiben
  erhalten, und die Karte wird nicht neu erzeugt. Beim Wechsel auf List/Calendar und zurück wird die
  Karte sauber entfernt (`map.remove()`) bzw. neu erzeugt, ohne Fehler in der Konsole.
- Legende unter der Karte wie bisher (Formen aus 0020), inkl. Hinweis „keine Rennen“ bei leerer Liste.
- Zoom-Knöpfe haben übersetzte `title`/`aria-label` (EN/DE über `t()`). Der i18n-Check bleibt grün.
- Dunkles Theme: Kacheln bleiben hell. Knöpfe, Label und Legende passen sich an.

**Offline-Fallback (User, 2026-12-01: „keep the static image as offline fallback“)**
- `public/map-nrw.jpg` liegt als `L.imageOverlay` auf `MAP_BOUNDS` **unter** den Kacheln. Laden die
  Kacheln nicht (kein Netz, OSM gesperrt), ist NRW trotzdem zu sehen, nicht grau. Die Pins sitzen
  auf dem Bild an der richtigen Stelle (Stichprobe: Duisburg-Home-Pin und zwei Rennen).
- Schlägt das dynamische `import()` von Leaflet fehl, zeigt der Map-Reiter die bisherige statische
  Ansicht (Bild + Prozent-Pins mit `geo.x/y`, `HOME_PIN`, Hover-Label, Klick → Detail). Das ist
  der heutige `renderMap`, der dafür erhalten bleibt. Kein JS-Fehler, keine leere Fläche.
- Beides im Browser geprüft: Kachel-Requests blockiert → Bild sichtbar, Leaflet-Chunk blockiert →
  statische Ansicht. Ergebnis im Bericht. Ist kein Browser verfügbar, im Bericht „im Browser nicht geprüft“ vermerken. Das ist kein Grund für Rot.

**Aufräumen und Doku**
- `public/map-nrw.jpg`, `scripts/mkmap.py`, `HOME_PIN` und `geo.x/y` bleiben (Fallback).
  `MAP_BOUNDS` in `scripts/build-data.mjs` bleibt und muss weiter zu `mkmap.py` passen. Der Kommentar
  dort nennt zusätzlich ADR-0021 (Startansicht + Overlay). Daten, Worker und D1 bleiben unverändert.
- `agents.md` (Modultabelle inkl. Rolle von Bild/`mkmap.py` als Fallback, Zeile „map view (Leaflet + OSM)“ unter Future Work
  streichen, Leaflet als einzige Laufzeit-Abhängigkeit unter Conventions) und `README.md`
  (Zeile zu `locations.json`/Kartenbild) auf den neuen Stand bringen.
- Im Browser geprüft (z. B. headless Chrome): Zoom ins Ruhrgebiet trennt die Pins, Klick öffnet den
  Dialog, Filterwechsel behält den Zoom, 375 px ohne horizontales Scrollen. Ergebnis im Bericht.
  Ist kein Browser verfügbar, im Bericht „im Browser nicht geprüft“ vermerken. Das ist kein Grund für Rot.
- Falls Idee 0019 (FR/ES) schon umgesetzt ist: neue Texte auch in `fr` und `es`. Sonst nur `en` und `de`.
- `npm run build` grün.

## Offene Fragen

- Runner, 2026-12-01: **Kriterium „der Haupt-Chunk wird nicht größer als vorher“ ist so nicht
  erfüllbar** — umgesetzt, gemessen, zurückgesetzt, Lauf abgebrochen.
  - Vorher: `index-*.js` 23,25 kB (gzip 8,11). Mit Leaflet per `import()`: Leaflet + CSS liegen
    komplett im eigenen Chunk (`map-*.js` 151,5 kB, `map-*.css` 15,1 kB), aber `index-*.js` wird
    25,33 kB (gzip 9,03), also +2,1 kB.
  - Ursache: (1) Jeder dynamische `import()` bringt Vites Preload-Helfer (`vite:preloadError`, ≈1 kB)
    in den Haupt-Chunk. (2) Der von den Kriterien verlangte Lade-/Rückfallcode in `main.js` und
    Container/Legende in `views.js` (≈1 kB). Ein erster Versuch hatte zusätzlich einen gemeinsamen
    Chunk `util.js`/`i18n.js` (7 kB) abgespalten; das ist gelöst (Hilfsfunktionen werden an `map.js`
    übergeben).
  - Möglichkeiten: (a) Kriterium als „Leaflet/Karten-Code nicht im Haupt-Chunk; Haupt-Chunk wächst
    nur um den Ladecode (≈2 kB)“ lesen; (b) zusätzlich `build.modulePreload: false` in
    `vite.config.js` (nicht in `Berührt`; spart nur den Helfer, ≈1 kB bleibt); (c) andere Grenze nennen.
  - Entwurf liegt gitignoriert in `.runner/0022-entwurf.patch` + `.runner/0022-entwurf-map.js`
    (Build grün, i18n 86 Schlüssel; im Browser noch nicht geprüft). `leaflet@1.9.4` ist noch in
    `node_modules` installiert, aber nicht in `package.json`.
  - **Antwort Hauptsitzung, 2026-12-01: (a).** Das Kriterium war zu streng. Neu: Leaflet nicht im
    Haupt-Chunk, Haupt-Chunk höchstens +3 kB (gzip +1,5 kB), kein `modulePreload`-Eingriff.
    Gemessene +2,1 kB (gzip +0,9) erfüllen das. Den Entwurf aus `.runner/` weiterverwenden.

## Umsetzung

Runner, 2026-12-01 (zweiter Anlauf, Entwurf aus `.runner/` weiterverwendet).

- `package.json` / `package-lock.json`: `"leaflet": "1.9.4"` (exakt, aktuelle 1.9.x) in `dependencies`.
- `src/map.js` (neu): Leaflet + `leaflet/dist/leaflet.css`; `show()` erzeugt die Karte einmal und
  tauscht danach nur die Marker; `destroy()` = `map.remove()`; `relabel()` erzeugt sie beim
  Sprachwechsel mit gleichem Ausschnitt neu. Kacheln `tile.openstreetmap.org`, Zoom 7–16,
  `zoomSnap: 0.25`, `fitBounds(MAP_BOUNDS)`, `maxBounds` = NRW + 25 %. `MAP_BOUNDS` als Kopie der
  Werte aus `build-data`/`mkmap.py`. Rückfallbild als `imageOverlay` in eigener Ebene unter den
  Kacheln. Pins = `divIcon` mit `<span class="dot st-…">` (Formen aus 0020, feste 16 px), Tooltip mit
  Name/Ort · Datum (oben/unten am Rand umgeklappt), `aria-label` wie bisher; Klick, Enter, Leertaste
  öffnen den Dialog (Enter selbst behandelt, Leaflets `keypress` war unzuverlässig). Home-Pin
  Duisburg Hbf nicht interaktiv, nicht im Tab-Fokus. Mausrad erst nach Klick in die Karte, aus beim
  Verlassen. `t`/`esc`/`fmtDate` werden von `main.js` übergeben, damit kein gemeinsamer Chunk entsteht.
- `src/views.js`: `renderMapShell` (Container + Legende) und `renderMapLegend`; `renderMap` bleibt
  als statischer Rückfall.
- `src/main.js`: `import('./map.js')` beim ersten Öffnen des Reiters; Fehler → statische Ansicht
  (Warnung in der Konsole, kein Fehler); vor List/Calendar `destroy()`.
- `src/i18n.js`: `map.zoomIn` / `map.zoomOut` (EN/DE), Check 86 Schlüssel.
- `src/style.css`: `.lmap` (max. 760 px, Seitenverhältnis des Bildes, max. 70 vh, eigener
  Stapelkontext unter der sticky Toolbar), `.map > img` statt `.map img` (sonst würden die Kacheln
  verzerrt), Tooltip/Zoom-Knöpfe/Attribution in Theme-Farben (Selektoren mit `.lmap`, weil
  `leaflet.css` später lädt).
- `scripts/build-data.mjs`: Kommentar zu `MAP_BOUNDS` nennt ADR-0021.
- `agents.md` (Modultabelle, Conventions, Future Work) und `README.md` (Zeile `locations.json`).

**Chunk-Größen:** vorher `index-*.js` 23,25 kB (gzip 8,11). Nachher `index-*.js` 25,33 kB (gzip 9,03)
= +2,08 kB (gzip +0,92), innerhalb der Grenze +3 kB / +1,5 kB. Leaflet + Kartencode im eigenen Chunk
`map-*.js` 151,6 kB (gzip 44,6), CSS `map-*.css` 15,1 kB. Startseite lädt nur `index-*.js`.
`vite.config.js` unverändert.

**Prüfung (Headless Chrome per DevTools-Protokoll, gebauter Stand; für Hover mit Zeigegerät-Flags):**
- Map 2027: Karte 760 × 630 px, 33 Pins, alle per Tab erreichbar, `aria-label` wie bisher, kein
  `title`; Attribution „Leaflet | © OpenStreetMap contributors“; Zoom-Knöpfe „Zoom in/out“
  (DE: „Vergrößern/Verkleinern“); Home-Pin nicht interaktiv; Legende mit den Formen aus 0020.
- Startansicht: NRW-Fläche 554 × 548 px in 760 × 630 (vorher ohne `zoomSnap` nur ≈ 320 px), auf
  375 px 330 × 326 in 351 × 347.
- Mausrad: vor dem Klick scrollt die Seite und die Karte bleibt; nach Klick auf eine leere Stelle zoomt
  ein Radschritt von 7 auf 9 (Seite scrollt nicht); nach dem Verlassen scrollt wieder die Seite.
- Zoom ins Ruhrgebiet trennt die Pins (kleinster Abstand 10 → 38 px).
- Hover Bochum: Tooltip „Stadtwerke-Bochum-Triathlon / Bochum · Sun 11 Jul“ innerhalb der Karte;
  alle 33 Pins in der Startansicht: Tooltip immer innerhalb. Fokus zeigt den Tooltip.
- Klick öffnet Bochum, URL `race=stadtwerke-bochum-triathlon`, Schließen entfernt es; Enter und
  Leertaste öffnen.
- Filter „Sprint“: 29 Pins, Bochum bleibt auf demselben Pixel, gleiche Leaflet-Instanz.
- Wechsel List → Map → Calendar → Map: genau eine Leaflet-Instanz, 33 Pins, keine Konsolenfehler.
- Sprache DE auf der Karte: Ausschnitt bleibt, Zoom-Titel und Attribution deutsch.
- Dunkles Theme: Zoom-Knöpfe und Attribution in `--surface`/`--text`, Kacheln hell.
- 375 px: kein horizontales Scrollen, Karte 351 × 347 (≤ 70 vh = 568).
- **Kacheln blockiert:** 0 Kacheln, Rückfallbild geladen; Home-Pin bei 25,75 / 50,62 % (erwartet
  25,59 / 50,40), Bonn 34,55 / 81,29 (34,6 / 81,3), Bielefeld 74,24 / 23,93 (74,06 / 23,8).
- **Leaflet-Chunk blockiert:** statische Ansicht mit Bild und 33 Pins, Hover-Label sichtbar, Klick
  öffnet den Dialog; nur eine Konsolen-Warnung, kein JS-Fehler.
- `npm run build` grün. Touch/Pinch nicht geprüft (Leaflet-Standard).
