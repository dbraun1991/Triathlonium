# 0003: Undatierte Jahre als „Date TBA“ zeigen

Status: Rohidee · Value: 5 [Vorschlag] · Stand: 2026-11-30
Quelle: README „Open questions for the maintainer“; Re-Check 2026-11-30 (14 Events ohne 2027-Datum)
Berührt: src/data.js, src/views.js, src/main.js, src/style.css
Konflikte: ADR 0009 („never invent a date … leave the year out“) — vereinbar, solange kein Datum erfunden wird
Hängt ab von: –

## Idee

Wer das Jahr 2027 filtert, sieht 14 Rennen gar nicht, obwohl sie fast sicher stattfinden.
Statt sie wegzulassen, eine Gruppe „Date TBA“ am Ende der Liste (nicht im Kalender) mit dem
Vorjahresdatum als Hinweis („2026: 19 Jul“).

## Akzeptanzkriterien

(nach Entscheidung) Liste für Jahr Y zeigt Events ohne Edition Y in eigener Gruppe „Date TBA“
mit Vorjahresdatum; Kalender unverändert; kein erfundenes Datum in den Daten.

## Offene Fragen

- Gewünscht (README-Frage)? Nur in der Liste oder auch als Kalender-Hinweis?

## Umsetzung

(trägt der Runner ein)
