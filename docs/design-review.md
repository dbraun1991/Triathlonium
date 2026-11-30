# Design review (2026-11-30)

First look at the site in a real browser (idea 0010). No code was changed; findings rated
high or medium became ideas.

## Setup

- Build `npm run build` at commit `1777b37` (incl. ideas 0001–0008, 0011), served with `vite preview`.
- Google Chrome 158 headless, driven over the DevTools protocol (viewport, colour scheme,
  `prefers-reduced-motion`, real key events, screenshots). Nothing installed.
- Widths 375 px (mobile emulation) and 1280 px; light and dark scheme each; views List / Calendar /
  Map; detail dialog; every filter; keyboard; hero animation with and without reduced motion.
- Data: static fallback (`public/data/events.json`), year 2027 preselected.

## What works

- No horizontal scrolling in any view at 375 or 1280 px (`scrollWidth` = viewport width).
- Every filter changes the result as expected (2027: 33 dated + 13 TBA; Sprint 29+11, Short 24+7,
  Middle 11+0, Pool 13+8, Open water 19+4, New only 6+0, max travel 1:00 h 12+4, search "bonn" 1,
  search "zzz" shows the empty message); chips toggle `aria-pressed`; year tabs 2025 / 2026 / 2027
  show 43 / 45 / 33 races. Theme button and animation speed slider (0 pauses the hero) work.
- Keyboard: Tab order animation slider → view tabs → year tabs → theme → chips → travel → search →
  cards, each with a visible focus outline. Enter opens the dialog from a card, a "Date TBA" card,
  a calendar day and a map pin; focus moves to the close button; Esc closes and focus returns
  to the element that opened it.
- Hero: 7 running animations normally, none with `prefers-reduced-motion: reduce`.
- Detail dialog fits on screen at both widths (337 × 459 px at 375; 560 × 392 px at 1280).
- No console errors or warnings.

## Findings

| # | Where | Problem | Severity | Idea |
|---|---|---|---|---|
| 1 | Calendar, both themes, both widths | Race days lose their distance colour on weekends: `.yd.weekend` (two classes) overrides `.d-sprint` / `.d-short` / `.d-middle` (one class). Almost all races are on weekends, so in light mode the white day number sits on the pale weekend tint and is nearly invisible; in dark mode it shows only as bold white text. Next to "click a highlighted day", the tinted weekends look like the races. | high | [0013](ideas/0013-kalender-renntage-sichtbar.md) |
| 2 | Toolbar, 375 px | The sticky toolbar wraps to six rows (~280 px of an 812 px screen), so about a third of the screen stays covered while scrolling the list, calendar or map. | medium | [0014](ideas/0014-toolbar-mobil-kompakt.md) |
| 3 | Detail dialog, 375 px | Distance cells wrap ("🏊 0.5 / km"), swim venue wraps before the "pool" label. | low | — |
| 4 | List cards, 1280 px | "Registration opens Wed 23 Dec" wraps inside its badge in the three-column grid. | low | — |
| 5 | Map, dark scheme | The bright OSM image is not dimmed in dark mode. | low | — |
| 6 | Map, Ruhr area | Pins overlap (expected per ADR-0018). | low | — |
| 7 | Theme button | "◐" is small and its meaning unclear; it sits apart from the other controls at 375 px. | low | — |
| 8 | Hero, reduced motion | The three athletes are stacked at the same horizontal position. | low | — |
| 9 | Cards / detail | Travel text keeps German "Zug" (data, ADR-0010); new events show "— by train" without a time (idea 0009). | low | — |

Screenshots were taken but not committed (kept out of the repo on purpose).
