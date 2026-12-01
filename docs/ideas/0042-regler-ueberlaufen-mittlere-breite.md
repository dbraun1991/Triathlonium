# 0042: Regler-Paar läuft bei mittlerer Breite (≈ 521–730 px) seitlich über

Status: Agent Ready · Value: 6 · Stand: 2026-12-01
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

(trägt der Runner ein)
