# 0003: Undatierte Jahre als „Date TBA“ zeigen

Status: Umgesetzt · Value: 5 · Stand: 2026-11-30
Quelle: README „Open questions for the maintainer“; Re-Check 2026-11-30 (14 Events ohne 2027-Datum)
Berührt: src/data.js, src/views.js, src/main.js, src/style.css, README.md
Konflikte: ADR 0009 („never invent a date … leave the year out“) — vereinbar, solange kein Datum erfunden wird
Hängt ab von: –

## Idee

Wer das Jahr 2027 filtert, sieht 14 Rennen gar nicht, obwohl sie fast sicher stattfinden.
Statt sie wegzulassen, eine Gruppe „Date TBA“ am Ende der Liste (nicht im Kalender) mit dem
Vorjahresdatum als Hinweis („2026: 19 Jul“).

## Akzeptanzkriterien

- Ist ein einzelnes Jahr Y gefiltert, zeigt die Liste am Ende eine Gruppe „Date TBA“ mit allen
  Events, die keine Edition Y haben, aber eine Edition Y-1.
- Jede Karte dort zeigt statt Datum den Hinweis „Last year: <Datum Y-1>“ (gleiches Datumsformat
  wie sonst) und kein Status-Badge.
- Die übrigen Filter (Distanz, Schwimmart, Anreise, Suche) gelten auch für die Gruppe.
- Kalenderansicht unverändert; ohne Jahresfilter keine Gruppe.
- Keine Änderung an `data/` oder der Ausgabe von `build-data`; alles im Frontend.
- Strings über `esc()`; `npm run build` grün.

## Offene Fragen

– (entschieden 2026-11-30: ja, nur Liste)
- Die README-Frage „date TBA“ ist damit beantwortet; der Runner entfernt sie aus `README.md`.

## Umsetzung

Runner, 2026-11-30.

- `src/data.js`: `tbaRows(events, year)` — Events ohne datierte Edition `year`, aber mit einer
  in `year - 1`; liefert Zeilen der Vorjahres-Edition. Kein Datum wird erfunden.
- `src/main.js`: Filter ohne Jahr in `matches()` ausgelagert; gilt für Liste und TBA-Gruppe.
  `render()` übergibt die TBA-Zeilen (nach Vorjahresdatum sortiert) nur an `renderList`;
  der Kalender bekommt sie nicht.
- `src/views.js`: `renderList(rows, tba)` hängt die Gruppe „Date TBA“ an. Karten zeigen
  „Last year: Sun 31 May“ (Standardformat von `fmtDate`, über `esc()`), Distanz/Schwimm/Format-
  Badges, kein Status-Badge. Ist die Hauptliste leer, die TBA-Gruppe aber nicht, erscheint die Gruppe.
- `src/style.css`: `.card.tba` (breitere erste Spalte, kein Hover-Effekt), `.last-year`.
- `README.md`: Frage „date TBA“ aus „Open questions for the maintainer“ entfernt.

Prüfung:
- `npm run build` grün; `data/` und `build-data` unverändert.
- `tbaRows` auf `events.json`: 2027 → 13 Events, 2026/2025 → 0. Die Idee nennt 14; nach den
  aktuellen Daten fehlt 13 Events das 2027-Datum, und jedes davon hat ein 2026-Datum.
- Headless Chrome auf dem Build (Standardjahr 2027, Liste): Abschnitte May … September, dann
  „Date TBA“ mit 13 `card tba`, Texte „Last year: Sun 31 May“ usw., kein Status-Badge in der Gruppe.
- Filter: gleicher `matches()`-Pfad wie die Liste (Code geprüft); Klicken der Filter im Browser
  nicht geprüft. Kalenderansicht: Code unverändert, im Browser nicht angeklickt.

Entscheidung offen gelassen: Die TBA-Karten sind nicht anklickbar (die Kriterien sagen nichts
zum Klick). Als Rohidee 0005 abgelegt.
