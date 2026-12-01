# 0044: Grenzregion — Feld `region`, Badge, Kartenausschnitt und Name (Code)

Status: Umgesetzt · Value: 6 · Stand: 2026-12-01
Quelle: User, 2026-12-01 (Scope B90, Name, Badge) · [ADR-0025](../adrs/0025-scope-nrw-plus-border-region-90-min.md) · Bericht [scope-beyond-nrw-review.md](../scope-beyond-nrw-review.md)
Berührt: scripts/build-data.mjs, migrations/0008_region.sql (neu; nächste freie Nummer nehmen), worker/src/index.js, src/data.js, src/views.js, src/map.js, src/i18n.js, src/style.css, scripts/mkmap.py, public/map-nrw.jpg, README.md, agents.md
Konflikte: ADR-0011 (nur NRW) — gelöst: ADR-0025
Hängt ab von: –

## Idee

Technische Vorbereitung, damit Rennen aus der Grenzregion eingetragen werden können (Daten folgen in
Idee 0045): Datenfeld, Badge, größerer Kartenausschnitt, neuer Name.

## Akzeptanzkriterien

**Daten und Pipeline**
- `build-data` akzeptiert ein optionales Feld `region` an Events in `new_events` der Overlays. Erlaubt:
  `NL`, `BE`, `NI`, `RP`, `HE`. Andere Werte und `region` in der Basisdatei → Abbruch mit klarer
  Meldung. Ausgabe im JSON als `region` (fehlt bei NRW-Rennen).
- D1: Migration mit Spalte `region`, `seed.sql` füllt sie, der Worker liefert sie (gleiche Form wie
  das statische JSON). Keine `db:*`-Skripte ausführen.

**Anzeige**
- Badge bei Rennen mit `region`: 🇳🇱 für `NL`, 🇧🇪 für `BE`, sonst das Kürzel (`NI`, `RP`, `HE`) mit
  `title`/`aria-label` mit dem ausgeschriebenen Namen über `t()` (z. B. „Netherlands“ / „Niederlande“,
  „Lower Saxony“ / „Niedersachsen“). In Liste, Tabelle (bei Ort), Detail und Kartentooltip.
- Kein Länderfilter.
- Titel/Hero über `t()`: `doc.title` EN „Triathlonium — Triathlon Calendar NRW & border region“, DE
  „Triathlonium — Triathlon-Kalender NRW & Grenzregion“; `hero.eyebrow` EN „North Rhine-Westphalia &
  beyond“, DE „NRW und Umgebung“; FR/ES entsprechend. Hero darf auf dem Handy nicht umbrechen, wo er
  es heute nicht tut (sonst kürzere Form vorschlagen, `Klärung nötig`).

**Karte**
- `MAP_BOUNDS` in `scripts/build-data.mjs`, `src/map.js` und `scripts/mkmap.py` gleich: Westgrenze
  ≈ 5.3 °E (Eindhoven/Geldrop/Weert passen hinein), übrige Grenzen bleiben.
- `scripts/mkmap.py` einmal ausführen (Regeln dort: OSM-Kacheln, Tile-Policy, höchstens wie bisher)
  und `public/map-nrw.jpg` neu erzeugen; Home-Pin-Position aus der Ausgabe übernehmen. Bildgröße im
  Bericht (heute ~150 KB, höchstens +50 %).
- Startansicht der Leaflet-Karte zeigt NRW weiterhin vollständig.

**Doku**
- `agents.md`: Was-ist-das-Absatz und Konventionen (Scope ADR-0011 + ADR-0025), Datenfluss (`region`),
  ADR-Bereich 0001–0025. (ADR-Index und Vorwärts-Zeile in ADR-0011 hat die Hauptsitzung schon eingetragen.)
- `README.md`: Scope und Name.

**Prüfung**
- Mit einem **temporären** Test-Event (`region: "NL"`) lokal geprüft: Badge in Liste, Tabelle,
  Detail, Karte; danach wieder entfernt (nicht committen). Ungültige `region` bricht den Build ab.
- Im Browser geprüft (Desktop, 375 px), beschrieben. `npm run build` grün.

## Offene Fragen

–

## Umsetzung

**2026-12-01, Runner.**

Geändert:
- `scripts/build-data.mjs`:
  - `REGIONS = NL, BE, NI, RP, HE`. Ein `region` in `new_events` wird geprüft und nur ausgegeben, wenn es gesetzt ist.
  - Ein ungültiger Wert bricht ab: „region must be one of NL, BE, NI, RP, HE (got "FR")“.
  - `region` in der Basisdatei bricht ebenfalls ab: „… has a region — the base file is NRW only (ADR-0025)“.
  - `seed.sql` füllt die neue Spalte. `MAP_BOUNDS.west` geht von 5.85 auf 5.3.
- `migrations/0007_region.sql` (neu): `ALTER TABLE events ADD COLUMN region TEXT`. Das ist die nächste freie Nummer.
  0026 plant noch `0007_transit.sql` und muss beim Umsetzen auf 0008 ausweichen. Keine `db:*`-Skripte ausgeführt.
- `worker/src/index.js`: liefert `region` nur, wenn gesetzt (gleiche Form wie das statische JSON).
- `src/views.js`:
  - `regionBadge(r)` erzeugt `<span class="region" role="img" title/aria-label="t(region.XX)">`, mit 🇳🇱 / 🇧🇪 bzw.
    `NI` / `RP` / `HE`.
  - Das Badge steht hinter dem Ort in Liste (Karte und flache Liste), Tagesdialog, Tabelle (Spalte Ort), Detail und
    im Label der statischen Karte.
  - `HOME_PIN.left` 25.99 → 35.76 (Ausgabe von `mkmap.py`), Bild-`width` 659 → 759.
- `src/map.js`: `MAP_BOUNDS` West 5.3. Im Tooltip steht das Badge hinter dem Ort. `regionBadge` kommt über die
  Helfer aus `main.js`, damit der Karten-Chunk weiter nur Leaflet importiert.
- `src/main.js`: reicht `regionBadge` an `map.js` weiter (in `DATEIEN.txt` nachgetragen).
- `src/style.css`: Stil `.region` (klein, fett, `--muted`); `.lmap` hat `aspect-ratio` 759 / 651.
- `src/i18n.js`, in en/de/fr/es:
  - `doc.title` und `hero.eyebrow` neu, dazu `region.NL/BE/NI/RP/HE`.
  - FR/ES: Die wörtliche Form („Rhénanie-du-Nord-Westphalie et au-delà“, „Renania del Norte-Westfalia y alrededores“)
    bricht bei 375 px um. Deshalb gilt die kurze Form wie im Deutschen: „NRW et alentours“ / „NRW y alrededores“
    (je 1 Zeile).
- `index.html`: statischer `<title>` und Hero-Text.
- `scripts/mkmap.py`: `W_LON` 5.3. Einmal ausgeführt; 4 neue OSM-Kacheln (Z 8, Cache außerhalb des Repos,
  User-Agent wie bisher).
- `public/map-nrw.jpg`: 659 × 651 → **759 × 651 px**, 153 405 → **175 808 Byte (+15 %**, Grenze +50 %).
- `agents.md`: Was-ist-das-Absatz, Datenfluss (`region`), Scope-Konvention (ADR-0011 + ADR-0025), ADR-Bereich
  0001–0025, Zeile zu `map-nrw.jpg`.
- `README.md`: Einleitung und Scope-Zeile (Name, Regionen, Badge).
- `src/data.js` blieb unverändert: Das Feld läuft ohne Code durch.

Test: `npm run build` grün (i18n: 134 Schlüssel, en/de/fr/es gleich).

Geprüft mit einem **temporären** Test-Event „ZZ Test Triathlon NL“ (`region: "NL"`, Weert, 51.2519 / 5.7067,
73 min) in `data/2027.json`, `locations.json` und `travel-car.json`. Danach per `git restore` entfernt, nicht
committet:
- **Build:** `region: "NL"` steht im JSON, `seed.sql` endet auf `…, 'NL');`. Kartenposition x 9,75 % (also
  innerhalb des neuen Ausschnitts).
- **Browser** (Chrome headless):
  - Liste: „Weert 🇳🇱 · 🚗 89 km · 1:13“, `title`/`aria-label` „Netherlands“ bzw. DE „Niederlande“, `role="img"`.
  - Tabelle: Ort „Weert 🇳🇱“. Detail: „Weert 🇳🇱 · Sunday, 13 June 2027 unverified · source“.
  - Leaflet-Tooltip: „ZZ Test Triathlon NL / Weert 🇳🇱 · Sun 13 Jun“.
  - NRW-Rennen (z. B. Moers) haben kein Badge.
- **Titel:**
  - EN: „Triathlonium — Triathlon Calendar NRW & border region“, Hero „North Rhine-Westphalia & beyond“.
  - DE: „… Triathlon-Kalender NRW & Grenzregion“, Hero „NRW und Umgebung“.
- **Hero bei 375 px:** einzeilig in EN, DE, FR und ES, kein seitliches Scrollen. Bei 320 px bricht die EN-Form
  um; vorher war sie einzeilig.
- **Karte:**
  - Die Startansicht zeigt ganz NRW plus Eindhoven/Weert. Der Test-Pin liegt innerhalb der Startansicht.
  - Screenshot (beschrieben): Pins von Aachen bis Minden, links Eindhoven, Roermond, Weert. Das statische Bild ist
    759 × 651.
  - Am Rand des Bild-Overlays (5,3 °E / 50,31 °N) zeigt der Screenshot eine feine helle Linie, während die Kacheln
    laden. Die gab es vorher am alten Rand genauso.
- `npm run build` nach dem Entfernen: wieder 46 Events, keins mit `region`.

Nicht geprüft: Worker/D1 live (keine Cloudflare-Ressourcen, ADR-Vorgabe). `map.alt` („Map of North
Rhine-Westphalia …“) nennt die Grenzregion noch nicht; die Kriterien nennen es nicht, deshalb unverändert.
