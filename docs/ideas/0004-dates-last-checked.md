# 0004: „Dates last checked“ — Stand der Datenbasis anzeigen

Status: Agent Ready · Value: 6 · Stand: 2026-11-30
Quelle: User, 2026-11-30 („last updated“-Feld, damit kommuniziert ist, auf welchem Stand die Seite ist)
Berührt: scripts/build-data.mjs, migrations/0002_meta.sql (neu), worker/src/index.js, src/data.js, src/main.js, src/views.js oder index.html, src/style.css, agents.md
Konflikte: ADR 0003 (API und statisches JSON liefern dieselbe Form) — gelöst: beide liefern `researched` auf oberster Ebene
Hängt ab von: –

## Idee

Nutzer sollen sehen, wie aktuell die Termine sind. Maßgeblich ist der letzte Re-Check, nicht
die Build-Zeit: `events.json` hat zwar `generated`, das ändert sich aber bei jedem Deploy.
Das richtige Datum steht als `researched` in den Overlays (`data/<jahr>.json`).

Entscheidungen des Users (2026-11-30): ein Datum = jüngstes `researched` aller Overlays;
angezeigt als kleine Zeile über der Liste bei Toolbar/Filtern.

## Akzeptanzkriterien

- `scripts/build-data.mjs` ermittelt das jüngste `researched` (ISO-Datum) aller Overlay-Dateien.
  Fehlt `researched` in einem Overlay oder ist es kein gültiges `YYYY-MM-DD`, scheitert der Build.
- `public/data/events.json` enthält es auf oberster Ebene: `{ generated, researched, events }`.
- D1: neue Migration `migrations/0002_meta.sql` mit Tabelle `meta (key TEXT PRIMARY KEY, value TEXT)`;
  `worker/seed.sql` schreibt `('researched', '<datum>')`. Die `db:*`-Skripte werden **nicht** ausgeführt.
- Worker `GET /api/events` antwortet `{ researched, events }` (Wert aus `meta`, `null` falls fehlt).
- `src/data.js`: `loadEvents()` liefert `{ events, researched }` für beide Pfade (API und Fallback);
  alle Aufrufer angepasst.
- Über der Liste/beim Toolbar steht „Dates last checked: 30 Nov 2026“ (englisches UI, ADR-0010;
  Datumsformat wie sonst auf der Seite, über `esc()`). Sichtbar in Listen- und Kalenderansicht,
  ohne Scrollen auf Mobilbreite. Fehlt der Wert, entfällt die Zeile.
- `agents.md`, Abschnitt „Adding or updating dates“: neuer Schritt „Set `researched` in the
  overlay file to today's date.“
- `npm run build` grün; die Zeile erscheint im Build mit 30 Nov 2026.

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
