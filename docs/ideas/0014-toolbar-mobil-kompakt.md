# 0014: Toolbar auf dem Handy kompakter

Status: Umgesetzt · Value: 6 · Stand: 2026-12-01
Quelle: Runner, 2026-11-30, bei Idee 0010 (docs/design-review.md, Befund 2, mittel)
Berührt: index.html, src/main.js, src/style.css
Konflikte: –
Hängt ab von: –

## Idee

Bei 375 px bricht die sticky Toolbar in sechs Zeilen um (~280 von 812 px). Beim Scrollen bleibt
ein Drittel des Bildschirms verdeckt.

Nachtrag Runner, 2026-12-01: Seit Idee 0012 (Schieber „Max fee“) ist die Toolbar bei 375 px
364 px hoch — fast die Hälfte eines 812-px-Bildschirms.

## Akzeptanzkriterien

- Bei Breite ≤ 520 px belegt die sticky Toolbar beim Scrollen höchstens ~120 px.
- Bei ≤ 520 px: sticky bleibt die Zeile mit Ansicht und Jahr plus ein Knopf „Filters“, der die
  Filterzeile (Distanz, Schwimmart, New only, Max travel, Max fee, Suche) auf- und zuklappt.
  Standard: zugeklappt. Sind Filter aktiv, zeigt der Knopf die Anzahl, z. B. „Filters (2)“
  (jeder gedrückte Chip, jeder Schieber ≠ „any“, nicht leere Suche zählt einzeln).
- Der Klappzustand wird nicht gespeichert (kein `localStorage`).
- Tastatur und `aria-expanded` bei einem Aufklapp-Button; Desktop unverändert.
- Kein horizontales Scrollen bei 375 px; `npm run build` grün.

## Offene Fragen

- ~~Aufklappbare Filter oder nur Ansicht/Jahr sticky?~~ **User, 2026-12-01: aufklappbare Filter.**

## Umsetzung

Runner, 2026-12-01.

- `index.html`: Knopf `#filters-toggle` („Filters“, `aria-expanded`, `aria-controls="filters"`) in der
  Zeile mit Ansicht/Jahr; Filterzeile bekommt `id="filters"`.
- `src/main.js`: Klick klappt `.toolbar.open` und setzt `aria-expanded` (nicht gespeichert);
  `render()` zählt aktive Filter einzeln (Chips inkl. New only, Max travel ≠ any, Max fee ≠ any,
  nicht leere Suche) → „Filters (n)“.
- `src/style.css`: Knopf nur bei ≤ 520 px sichtbar; dort ist die Filterzeile ohne `.open`
  ausgeblendet, und Toolbar-Abstände sowie Segment-Knöpfe sind etwas kompakter (nur in diesem
  Breakpoint, sonst bliebe sie bei 140 px).

Prüfung (Headless Chrome per DevTools-Protokoll, gebauter Stand):
- 375 px, eingeklappt und gescrollt: Toolbar 118 px (vorher 364 px), „Dates last checked“ bleibt sichtbar.
- Aufgeklappt: alle Filter sichtbar (338 px), `aria-expanded="true"`.
- Sprint + New only + Max travel 1:00 + Max fee 60 € + Suche „x“ → „Filters (5)“, auch zugeklappt.
- Tastatur: Fokus auf dem Knopf, Enter öffnet, Leertaste schließt.
- `localStorage` bleibt leer (Klappzustand nicht gespeichert).
- Kein horizontales Scrollen bei 375 px. 1280 px: Knopf ausgeblendet, Filter sichtbar,
  Toolbar-Höhe 171 px wie vorher.
- `npm run build` grün.
