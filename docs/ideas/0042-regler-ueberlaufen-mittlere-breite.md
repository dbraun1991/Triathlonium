# 0042: Regler-Paar läuft bei mittlerer Breite (≈ 521–730 px) seitlich über

Status: Rohidee · Value: – · Stand: 2026-12-01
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

(fehlt — Hauptsitzung)

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
