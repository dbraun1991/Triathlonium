# 0038: Karte — Fahrzeit als Symbolform statt Farbe (kombinierbar mit dem Status)

Status: Agent Ready · Value: 5 · Stand: 2026-12-01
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

(trägt der Runner ein)
