# 0003: Undatierte Jahre als „Date TBA“ zeigen

Status: Agent Ready · Value: 5 · Stand: 2026-11-30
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

(trägt der Runner ein)
