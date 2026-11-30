# 0011: „New“ — neu oder geändert seit dem letzten Re-Check

Status: Umgesetzt · Value: 6 · Stand: 2026-11-30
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

Runner, 2026-11-30.

- `scripts/build-data.mjs`: `changed()` prüft `changed` (gültiges `YYYY-MM-DD`, nicht nach `researched`
  derselben Datei) für `updates` und `new_events`; Schlüssel nur wenn gesetzt; `seed.sql` schreibt die Spalte.
- **`migrations/0005_changed.sql`** statt `0004_changed.sql`: die Nummer 0004 ist seit Idee 0008
  durch `0004_geo.sql` belegt. Inhalt wie gefordert (`changed TEXT` auf `editions`).
- `worker/src/index.js`: `changed` nur bei gesetztem Wert.
- `data/2027.json`: `"changed": "2026-11-30"` bei genau den sechs genannten Einträgen.
- `src/main.js`: `isNew` je Zeile (`changed` = neuestes `researched`), Filter `newOnly` in `matches()`
  (gilt für Liste, Kalender, Map; TBA-Zeilen fallen heraus), Chip ausgeblendet ohne neue Edition.
- `index.html`: Chip „✨ New only“ (`aria-pressed`, `hidden` bis Daten geladen).
- `src/views.js`: Badge „New“ in Liste, Tagesdialog, Detaildialog; Kalender-Tooltip „(new)“.
- `src/style.css`: `.s-new` gelb (#facc15) mit dunkler Schrift — unterscheidbar von allen anderen Badges.
- `agents.md`: neuer Schritt 6 (Regeln aus ADR-0019), ADR-Spanne 0001–0019. `README.md`: Feld genannt.

Prüfung:
- `npm run build` grün; `events.json`: genau 6 Editionen mit `changed`; `seed.sql` enthält sie.
- Datenkopie: `"30.11.2026"` und `"2026-12-01"` (nach `researched`) lassen den Build scheitern.
- Headless Chrome per DevTools-Protokoll auf dem Build: Chip sichtbar; Liste 2027 33 Karten, 6 Badges „New“,
  13 TBA; nach Klick `aria-pressed="true"`, genau die 6 Rennen, 0 TBA; Kalender 6 Tage mit „(new)“;
  Map 6 Pins; Detaildialog mit Badge; 2026 + Chip → Leerhinweis; Chip aus → wieder alle.
- Nicht geprüft: Ausblenden des Chips bei Datensatz ohne neue Edition (nur Code), dunkles Theme optisch.

Hinweis: `docs/data-review.md` nennt für 2026-11-30 auch die Verlegung von Oelde (22 → 29 May 2027);
laut Kriterien „sonst nirgends“ — Oelde hat daher kein `changed`.
