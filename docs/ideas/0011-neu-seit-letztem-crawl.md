# 0011: „New“ — neu oder geändert seit dem letzten Re-Check

Status: Agent Ready · Value: 6 · Stand: 2026-11-30
Quelle: User, 2026-11-30 (Idee aus einer abgebrochenen Sitzung, neu aufgenommen)
Berührt: scripts/build-data.mjs, migrations/0004_changed.sql (neu), worker/src/index.js, index.html, src/main.js, src/views.js, src/style.css, data/2027.json, agents.md, README.md
Konflikte: ADR 0009 (Quellenregel) — gelöst: [ADR-0019](../adrs/0019-changed-date-and-new-badge.md), `changed` ist nur ein Datum des Re-Checks, kein neuer Vertrauensgrad
Hängt ab von: –

## Idee

Wer die Seite wieder besucht, sieht nicht, was der letzte Re-Check gebracht hat. Termine, die
neu gefunden, verschoben, bestätigt oder abgesagt wurden, sollen ein Badge „New“ bekommen, und
ein Filter-Chip „New only“ zeigt nur diese. Regeln laut ADR-0019.

## Akzeptanzkriterien

- `build-data` übernimmt `changed` aus Overlay-`updates` und `new_events` in die Edition
  (`events.json` und `seed.sql`). Der Build scheitert, wenn `changed` kein gültiges `YYYY-MM-DD` ist
  oder später als das `researched` derselben Datei liegt. Ohne `changed` fehlt der Schlüssel.
- Migration `migrations/0004_changed.sql`: nullable Spalte `changed TEXT` auf `editions`. Der Worker
  gibt sie nur bei gesetztem Wert zurück (gleiche Form wie das JSON). `db:*` wird nicht ausgeführt.
- Daten: `"changed": "2026-11-30"` in `data/2027.json` bei genau diesen sechs Einträgen (Re-Check
  2026-11-30, `docs/data-review.md`): Steinfurter Volksbank Triathlon, Bielefeld, Bochum,
  Krefeld (Covestro), Willich, Wesel. Sonst nirgends.
- „New“ heißt: `changed` gleich dem neuesten `researched` (dem Datum aus „Dates last checked“).
- Badge „New“ in der Liste, im Tagesdialog des Kalenders, im Kalender-Tooltip („(new)“ wie
  „(cancelled)“) und im Detaildialog. Lesbar in hell und dunkel, farblich von den vorhandenen
  Badges unterscheidbar.
- Chip „New only“ in der Filterleiste (`aria-pressed` wie die anderen Chips). Aktiv zeigt er in
  allen Ansichten nur Zeilen mit neuer Edition; „Date TBA“-Zeilen verschwinden dann. Gibt es im
  geladenen Datensatz keine neue Edition, ist der Chip ausgeblendet.
- `agents.md`, „Adding or updating dates“: Schritt ergänzt — `changed` auf das heutige Datum setzen,
  wenn ein Datum neu eingetragen wird, sich `date` oder `status` ändert oder ein Event neu
  hinzukommt (Regeln aus ADR-0019). README nennt das Feld kurz bei „The data“. ADR-Spanne in
  `agents.md` („0001–0018“) auf 0019 erweitern.
- Strings über `esc()`; `npm run build` grün.

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
