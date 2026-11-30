# 0010: Design-Review im echten Browser

Status: Umgesetzt · Value: 5 · Stand: 2026-11-30
Quelle: User, 2026-11-30 (seit Projektstart offen, agents.md „design review in a real browser“)
Berührt: docs/design-review.md (neu), docs/ideas/ (neue Rohideen), agents.md
Konflikte: –
Hängt ab von: Idee 0005, Idee 0007, Idee 0008

## Idee

Die Seite wurde nie in einem echten Browser angesehen. Der Runner prüft sie, nachdem die
sichtbaren Ideen (Map, Anmeldestart, TBA-Karten) umgesetzt sind, und legt Mängel als Ideen ab.
Er **ändert dabei keinen Code**.

## Akzeptanzkriterien

- `npm run dev` (oder `npm run build` + `vite preview`) und im Browser ansehen (Claude in Chrome
  oder ein vorhandener Headless-Browser; nichts dafür installieren, was in `package.json` landet).
- Geprüft und mit Screenshot oder Beschreibung festgehalten: 375 px und 1280 px Breite, helles und
  dunkles Farbschema, je List / Calendar / Map, Detaildialog, alle Filter, Tastatur-Navigation
  (Tab, Enter, Esc im Dialog), Hero-Animation inkl. `prefers-reduced-motion`.
- `docs/design-review.md`: Datum, geprüfte Umgebungen, Befunde als Tabelle (Ort, Problem,
  Schwere hoch/mittel/niedrig).
- Jeder Befund mit Schwere hoch oder mittel wird eine eigene **Rohidee** mit Vorschlag für
  Akzeptanzkriterien (keine Values, kein Agent Ready).
- `agents.md`: Satz „Not yet done: … a design review in a real browser“ auf den Stand bringen.
- `npm run build` grün (unverändert).

## Offene Fragen

–

## Umsetzung

Runner, 2026-11-30. Kein Code geändert.

- `docs/design-review.md` (neu): Umgebung (Build `1777b37`, `vite preview`, Chrome 158 headless per
  DevTools-Protokoll — nichts installiert), was funktioniert, Befundtabelle mit 9 Befunden
  (1 hoch, 1 mittel, 7 niedrig).
- Rohideen: **0013** Kalender-Renntage am Wochenende ohne Farbe (hoch), **0014** Toolbar auf dem
  Handy belegt ~⅓ des Bildschirms (mittel) — je mit `[Vorschlag]`-Kriterien und offener Frage.
- `agents.md`: Status-Absatz auf den Stand gebracht.

Prüfung (Kriterium → wie):
- 375 und 1280 px, hell und dunkel, je List / Calendar / Map + Detaildialog: 20 Screenshots +
  Messung `scrollWidth` und überstehende Elemente (keine).
- Alle Filter: jeder Chip, Anreise-Regler, Suche (Treffer und leer), Jahre, Theme, Animationsregler —
  Kartenzahlen im Bericht.
- Tastatur: echte Key-Events (Tab ×18, Enter, Esc) auf Karte, TBA-Karte, Kalendertag, Map-Pin.
  Ein erster Lauf ohne `text: "\r"` meldete fälschlich „Enter öffnet nichts“ — Testartefakt, im
  zweiten Lauf korrigiert.
- Hero: `document.getAnimations()` 7 laufend / 0 mit `prefers-reduced-motion: reduce`.
- `npm run build` grün (unverändert).

Screenshots liegen nur im Scratchpad der Sitzung, nicht im Repo; der Bericht beschreibt sie.
