# 0017: Liste sortieren nach Datum, Preis oder Fahrzeit

Status: Umgesetzt · Value: 4 · Stand: 2026-12-01
Quelle: User, 2026-12-01
Berührt: index.html, src/main.js, src/views.js, src/style.css, agents.md
Konflikte: –
Hängt ab von: Idee 0016 (Parameter `sort` im Link)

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
- Parameter `sort=fee|travel` im Link (Mechanik aus Idee 0016; Standard `date` ohne Parameter).
  Kein `localStorage`.
- `agents.md`, Module Layout: `src/main.js` nennt die Sortierung.
- `npm run build` grün.

## Offene Fragen

–

## Umsetzung

Runner, 2026-12-01.

- `index.html`: `<label class="field" id="sort-field">Sort <select id="sort">` (Date / Fee / Travel)
  in der Filterzeile hinter der Suche — auf dem Handy also unter „Filters“ (die eingeklappte
  Toolbar aus Idee 0014 bleibt bei 118 px).
- `src/main.js`: `ordered()` sortiert nach Datum oder aufsteigend nach `cost.min` / `travel.minutes`,
  fehlende Werte ans Ende, Gleichstand und Leerwerte nach Datum; gilt für Liste und TBA-Gruppe.
  `#sort-field` nur in der Listenansicht sichtbar. URL-Parameter `sort=fee|travel` in
  `writeUrl`/`readUrl` (ungültig → ignoriert). Kein `localStorage`.
- `src/views.js`: `renderList(rows, tba, flat)` — bei Fee/Travel ohne Monatsüberschriften; jede
  Karte nennt dann das Datum in der Ortszeile („Sun 20 Jun · Lage · 2:40 h by train“,
  `fmtDate`-Standardformat, bei Absage durchgestrichen). TBA-Gruppe bleibt am Ende.
- `src/style.css`: Stil für `#sort`, `[hidden]` für das Feld, Abstand der flachen Liste.
- `agents.md`: Module Layout nennt die Sortierung und `sort`.

Prüfung (Headless Chrome per DevTools-Protokoll, Werte gegen `events.json` geprüft):
- Date: Monatsüberschriften wie bisher, URL sauber.
- Fee: 33 Karten aufsteigend (27, 29, 30, 32, 34 …), 6 ohne Preis am Ende; nur Überschrift „Date TBA“;
  TBA intern 25 … 65, dann 2 ohne Preis; URL `?sort=fee`.
- Travel: aufsteigend (0, 25, 30 …), 2 ohne Fahrzeit am Ende; TBA 40 … 200, dann 1 ohne; `?sort=travel`.
- Auswahl sichtbar in List, ausgeblendet in Calendar und Map.
- Laden mit `?sort=fee` → Auswahl „fee“, flache Liste; `?sort=bogus` → Date, URL sauber.
- `localStorage` nur `view`. 375 px: kein horizontales Scrollen, Toolbar eingeklappt 118 px.
- `npm run build` grün.
