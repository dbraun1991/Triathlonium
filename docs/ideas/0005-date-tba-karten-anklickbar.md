# 0005: „Date TBA“-Karten anklickbar machen

Status: Umgesetzt · Value: 4 · Stand: 2026-11-30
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

Runner, 2026-11-30.

- `src/views.js`: TBA-Karten sind `<button class="card tba" data-tba="<id>">`. `renderDetail(r, tbaYear)`
  zeigt bei gesetztem `tbaYear` statt Datum, Status-Badge und Anmelde-Badges den Hinweis
  „2027 date not announced yet — last year: Sunday, 31 May 2026“ (Datumsformat des Detaildialogs,
  über `esc()`); Distanzen, Kosten, Kursangaben, Quelle/Notiz der Vorjahres-Edition und der
  Organiser-Button bleiben.
- `src/main.js`: Klick-Handler erkennt `[data-tba]` und öffnet den Detaildialog mit der Vorjahreszeile.
- `src/style.css`: `cursor: default` und das abgeschaltete Hover der TBA-Karten entfernt (jetzt wie die übrigen).

Prüfung:
- `npm run build` grün; `data/` unverändert.
- Node: 13 TBA-Buttons, kein `div`; Detail ohne Status-Badge, mit Distanzen und Organiser-Button.
- Headless Chrome per DevTools-Protokoll auf dem Build: erste TBA-Karte ist `BUTTON`, fokussierbar,
  Klick öffnet `#detail` mit „Gütersloh · 2027 date not announced yet — last year: Sunday, 31 May 2026“
  und Organiser-Button.
- Fokus-Stil: Karten haben keinen eigenen, also Browser-Standard wie die übrigen.
