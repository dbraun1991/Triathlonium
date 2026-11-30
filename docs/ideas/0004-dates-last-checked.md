# 0004: „Dates last checked“ — Stand der Datenbasis anzeigen

Status: Umgesetzt · Value: 6 · Stand: 2026-11-30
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

Runner, 2026-11-30.

- `scripts/build-data.mjs`: prüft `researched` jedes Overlays (`YYYY-MM-DD`, echtes Datum),
  nimmt das jüngste; `events.json` = `{ generated, researched, events }`; `seed.sql` leert `meta`
  und schreibt `('researched', '2026-11-30')`.
- `migrations/0002_meta.sql` (neu): Tabelle `meta (key TEXT PRIMARY KEY, value TEXT)`.
- `worker/src/index.js`: liest `meta` im selben Batch, antwortet `{ researched, events }`
  (`null` ohne Eintrag).
- `src/data.js`: `loadEvents()` liefert `{ events, researched }` für API und Fallback.
- `src/main.js` (einziger Aufrufer): setzt die Zeile „Dates last checked: 30 Nov 2026“
  (`fmtDate` mit Jahr, über `esc()`), bleibt `hidden` ohne Wert.
- `index.html`: `<p class="checked" id="checked" hidden>` als letzte Zeile im (sticky) Toolbar,
  damit sie in Liste und Kalender sichtbar ist. `src/style.css`: `.checked` klein, gedämpft.
- `agents.md`: Schritt 5 „Set `researched` in the overlay file to today's date.“ (Build-Schritt wird 6).

Prüfung:
- `npm run build` grün; `events.json` hat Schlüssel `generated, researched, events`, `researched = 2026-11-30`.
- Build scheitert (in einer Datenkopie) bei fehlendem `researched`, `30.11.2026`, `2026-13-01`, `2026-02-30`.
- Worker mit Fake-D1: `{"researched":"2026-11-30","events":[]}` bzw. `{"researched":null,…}` ohne Meta-Zeile.
- Headless Chrome auf dem gebauten Site (`vite preview`): DOM enthält
  `<p class="checked" id="checked">Dates last checked: 30 Nov 2026</p>`; Screenshot 390×844 zeigt
  die Zeile ohne Scrollen unter den Filtern.
- `db:*`-Skripte nicht ausgeführt; Migration und Worker gegen echtes D1 nicht geprüft.
- Kalenderansicht nicht eigens angeklickt — die Zeile sitzt im Toolbar, der für beide Ansichten gleich ist.
