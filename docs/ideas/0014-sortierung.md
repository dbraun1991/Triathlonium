# 0014: Liste sortieren nach Datum, Preis oder Fahrzeit

Status: Agent Ready · Value: 4 · Stand: 2026-12-01
Quelle: User, 2026-12-01
Berührt: index.html, src/main.js, src/views.js, src/style.css, agents.md
Konflikte: –
Hängt ab von: Idee 0013 (Parameter `sort` im Link)

## Idee

Wer das günstigste oder das nächstgelegene Rennen sucht, will die Liste danach sortieren.

## Akzeptanzkriterien

- Auswahl „Sort“ in der Toolbar (`<select id="sort">`): Date (Standard), Fee, Travel. Sichtbar nur
  in der Listenansicht; Kalender und Karte bleiben unverändert.
- Date: Liste wie bisher, nach Monaten gruppiert.
- Fee: aufsteigend nach `cost.min`; Travel: aufsteigend nach `travel.minutes`. Gleichstand → nach
  Datum. Zeilen ohne Wert kommen ans Ende (nach Datum).
- Bei Fee/Travel ist die Liste flach (keine Monatsüberschriften). Jede Karte zeigt dann das Datum
  mit Monat (z. B. „Sun 3 May“, gleiches Format wie sonst), damit es ohne Überschrift lesbar ist.
- Die „Date TBA“-Gruppe bleibt in allen Sortierungen am Ende, intern ebenfalls nach dem
  gewählten Kriterium sortiert.
- Parameter `sort=fee|travel` im Link (Mechanik aus Idee 0013; Standard `date` ohne Parameter).
  Kein `localStorage`.
- `agents.md`, Module Layout: `src/main.js` nennt die Sortierung.
- `npm run build` grün.

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
