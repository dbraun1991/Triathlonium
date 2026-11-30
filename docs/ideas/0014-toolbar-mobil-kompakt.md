# 0014: Toolbar auf dem Handy kompakter

Status: Rohidee · Value: – · Stand: 2026-11-30
Quelle: Runner, 2026-11-30, bei Idee 0010 (docs/design-review.md, Befund 2, mittel)
Berührt: index.html, src/main.js, src/style.css
Konflikte: –
Hängt ab von: –

## Idee

Bei 375 px bricht die sticky Toolbar in sechs Zeilen um (~280 von 812 px). Beim Scrollen bleibt
ein Drittel des Bildschirms verdeckt.

Nachtrag Runner, 2026-12-01: Seit Idee 0012 (Schieber „Max fee“) ist die Toolbar bei 375 px
364 px hoch — fast die Hälfte eines 812-px-Bildschirms.

## Akzeptanzkriterien

[Vorschlag]
- Bei Breite ≤ 520 px belegt die sticky Toolbar beim Scrollen höchstens ~120 px.
- Alle Filter bleiben erreichbar (z. B. aufklappbar „Filters (n)“ mit Anzahl aktiver Filter, oder
  nur die Zeile mit Ansicht/Jahr bleibt sticky).
- Tastatur und `aria-expanded` bei einem Aufklapp-Button; Desktop unverändert.
- Kein horizontales Scrollen bei 375 px; `npm run build` grün.

## Offene Fragen

- Aufklappbare Filter oder nur Ansicht/Jahr sticky?

## Umsetzung

(trägt der Runner ein)
