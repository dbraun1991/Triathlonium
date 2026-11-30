# 0022: Interaktive Karte mit Leaflet (Zoom, Verschieben)

Status: Agent Ready · Value: 7 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („make the map interactionable“; Wahl: Leaflet + Live-OSM-Kacheln, kein Clustering)
Berührt: package.json, package-lock.json, src/map.js (neu), src/views.js, src/main.js, src/style.css, src/i18n.js, scripts/build-data.mjs (nur Kommentar), public/map-nrw.jpg (löschen), scripts/mkmap.py (löschen), agents.md, README.md
Konflikte: ADR 0002 (keine Laufzeit-Abhängigkeit) — gelöst: [ADR-0021](../adrs/0021-interactive-map-leaflet-osm-tiles.md), Ausnahme nur für die Karte · ADR 0018 (statisches Bild) — gelöst: von ADR-0021 abgelöst
Hängt ab von: Idee 0015 (i18n `t()`, ändert dieselben Dateien), Idee 0020 (Pin-Formen, die hier übernommen werden)

## Idee

Der Reiter „Map“ zeigt heute ein statisches Bild (Zoom 8) ohne Zoom, und im Ruhrgebiet liegen die
Pins übereinander. Künftig ist er eine echte Leaflet-Karte mit Live-OSM-Kacheln, auf der man
zoomen und verschieben kann. Regeln laut ADR-0021.

## Akzeptanzkriterien

**Abhängigkeit und Laden**
- `leaflet` steht in `dependencies` mit exakter Version (kein `^`), aktuelle stabile 1.9.x. Kein CDN.
- Leaflet (JS und `leaflet/dist/leaflet.css`) wird per dynamischem `import()` erst geladen, wenn der
  Map-Reiter geöffnet wird. `npm run build` erzeugt dafür einen eigenen Chunk, und der Haupt-Chunk
  wird nicht größer als vorher (Größe vorher/nachher im Bericht).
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
- Ohne Netz zu OSM bleibt die Karte grau, aber die Pins funktionieren, und die Seite hat keinen JS-Fehler.

**Aufräumen und Doku**
- `public/map-nrw.jpg`, `scripts/mkmap.py` und `HOME_PIN` (Prozentwerte) entfallen.
  `MAP_BOUNDS` in `scripts/build-data.mjs` bleibt. Der Kommentar dort verweist auf ADR-0021 statt auf
  `mkmap.py`. `geo.x/y` bleiben in Daten, Worker und D1 unverändert (keine Migration, keine `db:*`-Skripte).
- `agents.md` (Modultabelle, Datenfluss, Zeile „map view (Leaflet + OSM)“ unter Future Work
  streichen, Leaflet als einzige Laufzeit-Abhängigkeit unter Conventions) und `README.md`
  (Zeile zu `locations.json`/Kartenbild) auf den neuen Stand bringen.
- Im Browser geprüft (z. B. headless Chrome): Zoom ins Ruhrgebiet trennt die Pins, Klick öffnet den
  Dialog, Filterwechsel behält den Zoom, 375 px ohne horizontales Scrollen. Ergebnis im Bericht.
- `npm run build` grün.

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
