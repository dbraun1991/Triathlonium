# 0006: „Next up“-Countdown überspringt abgesagte Rennen

Status: Rohidee · Value: – · Stand: 2026-11-30
Quelle: Runner, 2026-11-30, bei Idee 0002
Berührt: src/main.js
Konflikte: –
Hängt ab von: Idee 0002

## Idee

`countdown()` in `src/main.js` nimmt das nächste Rennen ab heute, ohne den Status zu prüfen.
Seit ADR-0016 kann eine künftige Edition `cancelled` sein; dann stünde ein abgesagtes Rennen
im Hero als „Next up“. Heute betrifft es keine Daten (einzige Absage: 27 Jun 2026).

## Akzeptanzkriterien

(fehlt — vor „Agent Ready“ eintragen)

## Offene Fragen

- Abgesagte Rennen beim Countdown einfach überspringen?

## Umsetzung

(trägt der Runner ein)
