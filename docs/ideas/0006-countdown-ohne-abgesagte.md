# 0006: „Next up“-Countdown überspringt abgesagte Rennen

Status: Umgesetzt · Value: 2 · Stand: 2026-12-01
Quelle: Runner, 2026-11-30, bei Idee 0002
Berührt: src/main.js
Konflikte: –
Hängt ab von: Idee 0002

## Idee

`countdown()` in `src/main.js` nimmt das nächste Rennen ab heute, ohne den Status zu prüfen.
Seit ADR-0016 kann eine künftige Edition `cancelled` sein; dann stünde ein abgesagtes Rennen
im Hero als „Next up“. Heute betrifft es keine Daten (einzige Absage: 27 Jun 2026).

## Akzeptanzkriterien

- `countdown()` überspringt Editionen mit `status: "cancelled"` und zeigt das nächste nicht
  abgesagte Rennen.
- Gibt es keins, verhält er sich wie heute ohne künftige Rennen. `npm run build` grün.

## Offene Fragen

– (Hauptsitzung 2026-11-30: ja, überspringen)

## Umsetzung

Runner, 2026-12-01.

- `src/main.js`, `countdown()`: filtert Editionen mit `status: "cancelled"` heraus, bevor das
  nächste Rennen gewählt wird (Kommentar mit Verweis auf ADR-0016).

Prüfung (gebauter Stand in Headless Chrome, Datenkopien im Scratchpad):
- Echte Daten: „Next up: ABRAXAS-Triathlon, Aachen — Sun 2 May (152 days)“ (unverändert).
- ABRAXAS 2027 als `cancelled`: „Next up: Drensteinfurt Triathlon, Drensteinfurt — Sun 16 May“.
- Alle 2027-Editionen `cancelled`: „Season is over — see you next year.“ (wie ohne künftige Rennen).
- `npm run build` grün.
