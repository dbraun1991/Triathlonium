# 0005: „Date TBA“-Karten anklickbar machen

Status: Agent Ready · Value: 4 · Stand: 2026-11-30
Quelle: Runner, 2026-11-30, bei Idee 0003
Berührt: src/main.js, src/views.js, src/style.css
Konflikte: –
Hängt ab von: Idee 0003

## Idee

Die Karten der Gruppe „Date TBA“ (Idee 0003) sind nicht anklickbar, weil die Kriterien kein
Verhalten beim Klick festlegen. Damit kommt man dort nicht an Distanzen, Kosten und den
Button „Organiser website ↗“ (Idee 0001).

Möglichkeit: Klick öffnet den Detaildialog mit der Vorjahres-Edition (zeigt dann Datum und
Status des Vorjahres) oder einen eigenen Dialog ohne Datum.

## Akzeptanzkriterien

- Karten der Gruppe „Date TBA“ sind Buttons wie die übrigen Karten (Tastatur, Fokus-Stil).
- Klick öffnet den bestehenden Detaildialog mit den Daten der Vorjahres-Edition (Distanzen,
  Kosten, Organiser-Button), aber mit dem Hinweis „<Jahr> date not announced yet — last year:
  <Datum Vorjahr>“ an Stelle von Datum und Status-Badge.
- Keine Änderung an `data/`. Strings über `esc()`. `npm run build` grün.

## Offene Fragen

– (Hauptsitzung 2026-11-30: Detaildialog mit Vorjahresdaten und Hinweis)

## Umsetzung

(trägt der Runner ein)
