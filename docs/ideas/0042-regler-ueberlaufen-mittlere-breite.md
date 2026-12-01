# 0042: Regler-Paar läuft bei mittlerer Breite (≈ 521–730 px) seitlich über

Status: Umgesetzt · Value: 6 · Stand: 2026-12-01
Quelle: Runner, 2026-12-01, bei Idee 0035
Berührt: src/style.css
Konflikte: –
Hängt ab von: –

## Idee

Zwischen der Handy-Ansicht (≤ 520 px) und etwa 730 px stehen die beiden Regler (`.ranges`: Fahrzeit +
Startgeld) nebeneinander und brechen nicht um. Die Seite wird breiter als das Fenster und scrollt seitlich.
Das gab es schon vor Idee 0034. Weil 0034 die Ausgaben breiter gemacht hat (für „2 h 59–2 h 59 · 46 courses“),
ist der Bereich größer geworden.

Gemessen in Chrome headless, DE:
- 560 px: `scrollWidth` 642 statt 545.
- 600 px: 662 statt 585.
- 700 px: 712 statt 685.
- Überstehendes Element ist jeweils `.ranges` / `#fee-out`.
- Die Prüfungen von 0028/0029/0034 haben nur 1280 und 375 px gemessen.

Mögliche Richtung (offen): `.ranges` darf umbrechen (`flex-wrap: wrap`), oder die Handy-Anordnung gilt bis zu
einer größeren Breite.

## Akzeptanzkriterien

- Zwischen 376 und 1279 px gibt es **kein horizontales Scrollen** (`scrollWidth` = Viewport-Breite),
  gemessen in 20-px-Schritten in EN, DE, FR und ES, mit Filtern auf und zu. Liegt ein Messpunkt
  daneben, ist die Idee nicht fertig.
- Die Regler brechen bei Platzmangel in eine eigene Zeile um (oder untereinander). Sie werden nicht
  abgeschnitten, und die Spur wird nicht schmaler als heute auf dem Desktop (112 px).
- 375 und 1280 px sehen aus wie vorher (Toolbar-Höhe ±0 px). Maße vorher/nachher im Bericht.
- Gegebenenfalls breite Ausgaben (`#fee-out`, `#travel-out`) in mittleren Breiten unter die Spur
  setzen wie am Handy. Kein Flackern der Breite beim Ziehen (Idee 0021).
- Nur CSS, sofern möglich. `npm run build` grün.

## Offene Fragen

–

## Umsetzung

**2026-12-01, Runner.** Nur CSS (`src/style.css`):
- `.ranges` hat `flex-wrap: wrap; justify-content: center`. Bei Platzmangel stehen Fahrzeit und Startgeld
  untereinander, jeweils mit voller Spur (112 px) und fester Ausgabebreite.
- `.price` hat kein `nowrap` mehr, dafür `text-align: right`.
  - Das war der zweite Grund für seitliches Scrollen: Zwischen ca. 701 und 739 px stehen die Karten zweispaltig
    (je ≈ 323 px), und lange Namen wie „Weseler Sparkassentriathlon“ plus „~29–49 € (+21)“ passten nicht hinein.
  - Die Preisspalte ist `auto`. Sie bleibt einzeilig, solange Platz ist, und bricht nur auf zu engen Karten um
    („~29–49 €“ / „(+21)“).
  - Nebeneffekt: Innen überliefen die Karten schon vorher auch bei 375 px (1–2 Karten) und 1280 px (1–3 Karten,
    unsichtbar, weil kein Seiten-Scrollen). Diese Karten passen jetzt. 716 px, 2027: nur noch „Kamener
    Sparkassentriathlon“ mit +2 px innerhalb der Karte, ohne Seiten-Scrollen.

Test: `npm run build` grün.

Geprüft in Chrome headless (`vite preview`, Liste, Jahr 2027):
- **Vorher** (HEAD `ecf7172`): 43 Messpunkte mit seitlichem Scrollen.
  - DE/FR/ES 536–736 px, EN 636–716 px, Ursache `.ranges` / `#fee-out`.
  - Außerdem 716 px in allen Sprachen, Ursache `.price` in den Karten.
- **Nachher:** 376–1279 px in 20-px-Schritten, EN/DE/FR/ES, bis 520 px mit Filtern zu und auf.
  **0 Messpunkte** mit `scrollWidth` > Viewport.
- **Toolbar-Höhe vorher → nachher (px):**

  | Breite | EN | DE | FR | ES |
  |---|---|---|---|---|
  | 375 (Filter auf) | 463 → 463 | 463 → 463 | 503 → 503 | 503 → 503 |
  | 600 | 316 → 378 | 318 → 380 | 318 → 380 | 318 → 380 |
  | 768 | 235 → 235 | 272 → 334 | 235 → 297 | 235 → 297 |
  | 1024 | unverändert | unverändert | unverändert | unverändert |
  | 1280 | 193 → 193 | 193 → 193 | 232 → 232 | 232 → 232 |

  - 375 und 1280 px sind also ±0. Bei 600/768 px wird die Toolbar +62 px höher, weil die Regler jetzt umbrechen
    statt überzulaufen.
- **Spuren** überall ≥ 112 px (Desktop 112, Handy 300).
- **Ausgaben** fest: Fahrzeit 195 px, Startgeld 156 px. Beim Ziehen des Fahrzeit-Reglers bei 600 px (FR, 24 Werte)
  bleibt die Breite gleich (195 px), die Toolbar-Höhe ebenfalls (380 px). Kein Flackern.
- **Screenshot** 600 px FR (beschrieben): Reihen Ansicht/Jahre, Sprache/Theme, Distanz-Chips, Schwimm- und
  Ausblenden-Chips, Suche + Sortierung, dann „Trajet“ und darunter „Inscription“, jeweils mit Histogramm, Spur und
  Wert, zentriert, nichts abgeschnitten.
- Keine Konsolenfehler.

Nicht geprüft: Kalender-, Tabellen- und Kartenansicht in allen Breiten. Die Toolbar ist dort dieselbe, die Tabelle
scrollt in ihrem eigenen Container (Idee 0027).
