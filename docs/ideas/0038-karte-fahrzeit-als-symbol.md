# 0038: Karte — Fahrzeit als Symbolform statt Farbe (kombinierbar mit dem Status)

Status: Umgesetzt · Value: 5 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („Drive time ändert die farbe in der Karte - wie wäre es mit anderen symbolen 4-eck, dreieck, stern - so wäre kombinierbar“) · Rückfrage beantwortet: „Form × Füllung“ — Form = Fahrzeit, Füllung = Status, Farbe immer Orange
Berührt: src/map.js, src/views.js, src/style.css, src/i18n.js (falls Legendentexte sich ändern), README.md
Konflikte: Idee 0024 (Fahrzeit färbt die Pins, Stufen `#3b0f70`…`#fe9f6d`) — gelöst: diese Idee ersetzt die Färbung durch Formen, Schalter/Link/Stufen bleiben · Idee 0020 (Status über Form: voll / Ring / grauer Ring / ✕) — gelöst: Status wird zur **Füllart** derselben Form, Orange bleibt
Hängt ab von: –

## Idee

Mit „Drive time“ an verlieren die Pins heute ihr Orange und bekommen eine Farbstufe. Künftig
bekommen sie stattdessen eine **Form je Fahrzeitstufe**, und der Status bleibt als Füllart
erkennbar. So sind Fahrzeit und Status gleichzeitig lesbar, die Farbe bleibt Orange.

## Akzeptanzkriterien

**Formen (nur wenn „Drive time“ an ist)**
- Fahrzeit-Stufen wie in Idee 0024, jetzt als Form:
  - ≤ 30 min: **Kreis** ●
  - ≤ 60 min: **Quadrat** ■
  - ≤ 90 min: **Dreieck** ▲ (Spitze oben)
  - \> 90 min: **Stern** ★ (fünfzackig)
  - Rad-Events (`travel.bike`) wie ≤ 30 min (Kreis); Hover-Label „🚲“ wie heute.
  - Ohne Fahrzeit: **Raute** ◆.
- Ist „Drive time“ aus, sehen die Pins exakt aus wie heute (Kreis, Status-Stile aus Idee 0020).

**Füllart = Status (in jeder Form gleich)**
- `confirmed`: voll Orange (`--pin`), weißer Rand.
- `tentative`: weiß gefüllt, orange Umriss.
- `unverified`: weiß gefüllt, grauer Umriss (`--pin-grey`).
- `cancelled`: hellgrau gefüllt mit ✕ darüber.
- Weißer Außenrand und Schatten wie heute, damit die Formen auf OSM-Kacheln lesbar bleiben.

**Technik**
- Die Formen als kleines Inline-SVG im `divIcon` (Kreis, Quadrat, Dreieck, Stern, Raute als `<path>`/
  `<rect>`/`<circle>`), Farben über CSS-Variablen; kein Bild, kein Paket (ADR-0002/0021).
- Alle Formen haben **gleich große optische Fläche** (Stern/Dreieck nicht winziger als der Kreis).
  Klickfläche und Anker bleiben 16 × 16 px mittig; Fokus-Ring und Vergrößerung bei Hover/Fokus wie heute.
- `aria-label` des Pins nennt zusätzlich die Fahrzeitstufe, wenn „Drive time“ an ist
  (z. B. „… · ≤ 60 min“), in allen Sprachen.
- `DRIVE_STEPS` behalten die Minutengrenzen; die Farben der Stufen werden nicht mehr benutzt und entfallen.

**Legende**
- „Drive time:“ zeigt die vier Formen plus Raute „—“ in Orange voll statt der Farbfelder.
- Die Status-Legende bleibt (Kreise mit Füllart), damit Füllart ↔ Status erklärt ist.

**Fallback und Rest**
- Statische Fallback-Karte (ohne Leaflet) unverändert (dort gibt es keinen Schalter).
- Link `drive=1` unverändert.
- `README.md` (Karte: Fahrzeit-Ebene) anpassen.
- Im Browser geprüft: Schalter an/aus, je Form mindestens ein Pin mit jedem vorkommenden Status
  (soweit Daten vorhanden), Zoom-Stufen 7 und 11, hell/dunkel, 375 px. Kontrast der Formen auf
  hellen und dunklen Kachelbereichen im Bericht beschrieben. Ist kein Browser verfügbar: im
  Bericht vermerken, das ist kein Grund für Rot.
- `npm run build` grün, i18n-Check grün.

## Offene Fragen

–

## Umsetzung

**2026-12-01, Runner.**

Geändert:
- `src/views.js`:
  - Neues `driveShape(shape, status)` erzeugt ein Inline-SVG (`viewBox` 26 × 26) mit weißem Halo und der Form in
    der Füllart des Status; `cancelled` bekommt zusätzlich ein rotes ✕.
  - Die Formen haben die gleiche Fläche wie ein Kreis mit r = 7 und sind auf ihre Bounding-Box zentriert: Quadrat
    12,4, gleichseitiges Dreieck 18,9, fünfzackiger Stern R = 10,2 (innen R/2), Raute mit halber Diagonale 8,8.
  - Die Legende „Drive time:“ zeigt die vier Formen und die Raute „—“, alle voll Orange, statt der Farbfelder.
- `src/map.js`:
  - `DRIVE_STEPS` enthält jetzt Minutengrenze, Form und Text, die Farben sind entfernt. `driveStep()`: 🚲 = Kreis,
    ohne Zeit = Raute.
  - Bei „Drive time“ an steckt das SVG im `divIcon`. Klickfläche und Anker bleiben 16 × 16, das SVG ragt ohne
    Zeiger-Ereignisse über den Rand.
  - Das `aria-label` bekommt „ · ≤ 60 min“ angehängt, bei 🚲 den Text `travel.bike`, ohne Zeit `map.noDrive`.
  - Ist der Schalter aus, ist das Markup unverändert (`.dot`).
- `src/main.js`: reicht `driveShape` über die Helfer an `map.js` weiter. So importiert der Karten-Chunk weiterhin
  nur Leaflet (in `DATEIEN.txt` nachgetragen).
- `src/style.css`:
  - Füllarten `.shape.st-*`: confirmed voll `--pin` mit weißem Rand, tentative weiß mit orangem Umriss,
    unverified weiß mit grauem Umriss, cancelled hellgrau mit rotem ✕.
  - Halo 5 px weiß, Schatten wie beim Punkt.
  - Hover und Fokus: Skalierung 1,4 und Ring wie beim Punkt.
  - Die alte Regel `.swatch` ist entfernt.
- `src/i18n.js`: `map.noDrive` in en/de/fr/es.
- `README.md`: Abschnitt „Map layers“.

Test: `npm run build` grün (i18n: 128 Schlüssel, en/de/fr/es gleich).

Geprüft in Chrome headless (`vite preview`, Live-OSM-Kacheln):
- **Schalter aus:** 45 Pins als `.dot`, also genau wie vorher.
- **Schalter an** (Klick setzt `drive=1`):
  - 2026: Dreieck unverified 12 / confirmed 1, Kreis unverified 4, Quadrat unverified 12 / confirmed 2,
    Stern unverified 13 / cancelled 1.
  - 2027: Dreieck, Kreis, Quadrat und Stern confirmed, dazu Stern und Quadrat tentative.
  - 2025: nur unverified.
  - Damit kommt jede Form mit jedem vorhandenen Status vor. Die Raute ist nur in der Legende zu sehen,
    weil alle Events eine Fahrzeit haben.
  - Ein zweiter Klick schaltet zurück zu den Punkten, der Link verliert `drive=1`.
- **aria-label:**
  - EN: „ABRAXAS-Triathlon, Aachen — Sun 3 May (unverified) · ≤ 90 min“.
  - DE: „… (ungeprüft) · ≤ 30 min“.
- **Tastatur:** Ein fokussierter Pin wird 1,4-fach größer und bekommt einen Ring von 2 px; der Tooltip öffnet sich.
  Den Hover-Stil konnte ich nicht prüfen: Headless Chrome meldet `hover: none`. Er steht in derselben Media-Query
  wie der bisherige Punkt-Stil. Der Tooltip öffnet sich beim Hover.
- **Screenshots** (beschrieben):
  - Zoom 7, hell: Alle Formen sind klar unterscheidbar. Die weißen Umrisse heben sich vom grünen und beigen
    Kachelgrund ab, auch in Städten (Essen, Dortmund) und im Grau der Autobahnen.
  - Der abgesagte Stern bei Arnsberg ist hellgrau mit rotem ✕ und gut erkennbar.
  - Zoom 11, hell (Iserlohn/Menden): Das Dreieck bleibt gleich groß (feste Pixelgröße) und scharf.
  - Dunkles Theme: Die Kacheln bleiben hell. Die Pins sehen gleich aus, die Legende steht hell auf dunkel und
    ist lesbar.
  - 375 px: Karte 351 px breit, kein horizontales Scrollen. Die Legende bricht sauber in drei Zeilen um, die
    Formen sind auch bei dichter Lage im Ruhrgebiet unterscheidbar.
- Keine Konsolenfehler.

Nicht geprüft: Hover mit echter Maus (headless ohne `hover`), Firefox/Safari, echtes Touch-Gerät.
