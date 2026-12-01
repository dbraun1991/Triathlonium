# Filter UI/UX review (2026-12-01)

Analysis of all filter and view controls as one unit (idea 0043), like `design-review.md` (0010) and
`registration-list-review.md` (0032). No code was changed; prototypes were throw-away CSS injected into the
running page and never written to a file. The user decides; afterwards the main session files ideas.

## Setup

- Build of commit `ac52b23` (after ideas 0035, 0039, 0040, 0042), served with `vite preview`. Static data, year 2027.
- Google Chrome 158 headless over the DevTools protocol.
- Viewports:
  - 375 × 812 (phone emulation, filters closed and open)
  - 600 × 960
  - 768 × 1024
  - 1024 × 768
  - 1280 × 800
- Each viewport in light and dark scheme, in EN and ES (the longest texts).
- Toolbar heights were measured while the toolbar is stuck at the top.
- Contrast was computed from the theme colours in `src/style.css`.

## Inventory

### Sticky toolbar, main row (`.row-main`)

| Control | What it does | Default | Link | Counts in "Filters (n)" |
|---|---|---|---|---|
| View tabs List / Calendar / Map | switch view | List; the last view is kept in `localStorage` | `view=` | no |
| Year tabs 2025 / 2026 / 2027 | year shown | year of the next race | `year=` | no |
| "Filters (n)" button (≤ 520 px only) | folds the filter row | closed, never stored | – | – (it is the counter) |
| Language dropdown 🇬🇧 EN … (0035) | UI language | browser language | `lang=` | no |
| ◐ theme button | light / dark | system setting, stored | – | no |

### Sticky toolbar, filter row (`.row-filters`), in DOM order

| Control | What it does | Default | Link | Counts in "Filters (n)" |
|---|---|---|---|---|
| Chips Sprint / Short / Middle | race has that class; OR within the group | none | `dist=` | yes, each chip |
| Chips 🏊 Pool / 🌊 Open water | swim venue; OR within the group | none | `swim=` | yes, each chip |
| ✨ New only (hidden while no race is new) | changed in the last re-check (ADR-0019) | off | `new=1` | yes |
| Hide sold out/cancelled (0040) | drops sold-out and cancelled races | off | `bookable=1` | yes |
| Search box | name or town contains text | empty | `q=` | yes |
| Sort Date / Fee / Travel (List cards only) | list order | Date | `sort=` | no |
| Drive range slider with bar chart (0029/0034) | car minutes; 🚲 = 0 min | any | `travelmin=`, `travel=` | yes, once |
| Fee range slider with bar chart (0028/0034) | cheapest fee | any | `feemin=`, `fee=` | yes, once |
| "Dates last checked: …" (text) | information only | – | – | – |

### In the content

| Where | Control | Link |
|---|---|---|
| List | switch Cards / Table (0027) | `layout=table` |
| Table | sortable column heads | `tsort=`, `tdir=` |
| Table | column filters (each on top of the toolbar): month, name, location, distance, swim, fee (max €), travel (max km, 0037), status | `f.<column>=` |
| Table | "clear column filters" button | – |
| Map | layer switches *Drive time* (shapes, 0038) and *Distance rings* | `drive=1`, `rings=1` |
| Map | zoom buttons | – |
| Hero | animation speed slider (not a filter) | – |

## Sticky toolbar height

| Viewport | EN | ES | Share of the screen |
|---|---|---|---|
| 375 × 812, filters closed | 118 px | 118 px | 14 % |
| 375 × 812, filters open | 463 px | 503 px | 57–62 % |
| 600 × 960 | 378 px | 380 px | **39–40 %** |
| 768 × 1024 | 235 px | 297 px | 23–29 % |
| 1024 × 768 | 232 px | 235 px | **30–31 %** |
| 1280 × 800 | 193 px | 232 px | 24–29 % |

Light and dark have the same heights. No viewport scrolls sideways (fixed by 0042).

What the screenshots show:
- **1280, dark, ES:**
  - Line 1: view tabs and years centred; "🇪🇸 ES" and ◐ at the right.
  - Line 2: five distance and swim chips and "Ocultar agotadas/canceladas".
  - Line 3: search and "Ordenar Fecha".
  - Line 4: both sliders with bar charts, each followed by "todas" and a wide empty output area.
  - Line 5: "Fechas revisadas el 1 dic 2026".
  - Readable throughout. The group borders (distance vs swim) are only a wider gap.
- **1024, light, EN:** the same five lines.
- **600, light, ES:** the same, but the two sliders are stacked, so they take three lines. This is the worst ratio:
  40 % of the screen stays covered while scrolling.
- **375, ES, filters open:**
  - Lines: view and flag; years, "Filtros" and ◐; "Sprint / Distancia olímpica"; "Media distancia"; the two
    swim chips; "Ocultar agotadas/canceladas"; search; "Ordenar"; then both sliders with 300 px tracks; then
    "Fechas revisadas".
  - It is sticky, so with the panel open almost two thirds of the screen is toolbar.
- **375, filters closed:** two lines (118 px). This is fine.

## Findings

| # | Area | Finding | Severity |
|---|---|---|---|
| 1 | Tablet / small desktop | Between 521 and ~1100 px the whole filter row is sticky and covers 23–40 % of the screen (600 px: 39–40 %; 1024 × 768: 30 %). The phone already solves this with "Filters (n)", but that only applies up to 520 px. | **high** |
| 2 | Feedback | No visible total of matching races in List and Map. The count only appears inside a slider output once that slider is set, and in the Calendar heading. With chips or search alone you cannot see how many races are left. | **high** |
| 3 | Feedback | No "reset all filters". You have to undo every chip, the search and both sliders by hand. Also, the empty state ("No races match these filters. 🏊💨") offers no way out. "Filters (n)" shows the active count only on phones. | **medium** |
| 4 | Phone | With the filter panel open the sticky toolbar is 463–503 px (57–62 % of 812). The panel stays sticky while you scroll the results under it, so in practice you must close it again to see results. | **medium** |
| 5 | Grouping | The groups are not labelled. Distance chips and swim chips look the same and are separated only by spacing; the group names exist only as `aria-label`. That chips OR within a group and AND across groups is not visible. | medium |
| 6 | Grouping / order | The order is: what (distance, swim) → status (new, bookable) → search → sort → where/cost (sliders). Sort is not a filter, yet it sits among them, and it disappears in Table, Calendar and Map, which shifts the row. Search, probably the most direct tool, is in the middle. | medium |
| 7 | Clarity | The two status chips use opposite logic and wording: "✨ New only" (keep only) vs "Hide sold out/cancelled" (remove). The second chip is the widest control in the bar (206 px EN, wider in ES). | low |
| 8 | Clarity | The slider outputs reserve a fixed 195 px / 156 px (0021/0034, no jumping) but say only "any" most of the time, which leaves wide gaps (see 1280). The bar charts carry no axis or legend, by design. | low |
| 9 | Space | "Dates last checked: …" is information, not a control, yet it adds a line (~26 px) to the sticky bar at every width. | low |
| 10 | Interplay | Table column filters repeat toolbar filters: distance, swim, fee (max € vs fee range), travel (max km vs drive minutes), and status (vs "Hide sold out/cancelled"). Both apply at once, and the table filters only count in their own "clear" button, not in "Filters (n)". The units now differ on purpose (km vs min, 0037). | medium |
| 11 | Interplay | The map layer switches live inside the map, which is fine and consistent with Leaflet. The link carries every state (0016), which works. | – (ok) |
| 12 | Accessibility | The selected view and year tab is white text on accent `#1e9bd7`: **3.12 : 1**, below 4.5 : 1 for 16 px semibold text. `#1576a6` gives 5.03 : 1 on white text and still 3.27 : 1 against the dark surface. | medium |
| 13 | Accessibility | Range thumbs are 16 × 16 px on desktop, below the 24 px target size (WCAG 2.5.8; the phone has 22 px). All other targets are ≥ 29 px high. | low |
| 14 | Accessibility | Inactive chips: the border is only 1.3 : 1 (light) and 1.28 : 1 (dark) against the bar. The label text itself is fine (≥ 14 : 1), so the chip is still identifiable. | low |
| 15 | Accessibility (ok) | Tab order: animation slider → view tabs → years → language → theme → chips → bookable → search → sort → drive min/max → fee min/max → Cards/Table → cards. It is logical. Focus is visible on all controls (sliders on the thumb). Every control has an accessible name. Labels are ≥ 5 : 1. | – |
| 16 | Top row on phones (idea 0036) | A fourth view tab with text does not fit in two lines (segment 357–368 px > 351 px in DE/FR/ES). The variants are rated below. | (see 0036) |

### Idea 0036: where the "Sign-up" list could live

| Variant (from 0036) | Fits on 375 px | Assessment |
|---|---|---|
| (a) 📝 only on phones, tabs with 10 px padding | yes (305–340 px) | Works, but the only icon-only tab next to three text tabs looks inconsistent, and 📝 alone is hard to read. |
| (c) all four tabs as icons on phones | yes (254 px) | Saves space but loses the clear labels of List / Calendar / Map. |
| (d) third button in the list switch "Cards / Table / Sign-up" | yes (no toolbar change) | The registration list is another arrangement of the *same filtered list* (grouped by registration start instead of race date), so it belongs next to Cards / Table. It costs no toolbar space and fits variant C below. **Recommended.** |

## Arrangement variants

The toolbar heights were measured with throw-away CSS injected into the page, in EN / ES.

### A: today's rows, cleaned up

```
[ List | Calendar | Map ]  [ 2025 | 2026 | 2027 ]                      [🇬🇧 EN ▾] (◐)
 Sprint  Short  Middle  │  🏊 Pool  🌊 Open water  │  ✨ New only  ✓ Bookable only
 [ Search name or town…        ]   Drive ▁▃▅▇▅▃ ●────● any    Fee ▂▅▇▃▁ ●────● any
 33 races · Reset filters                                   (Sort ▾ next to Cards|Table)
```
- "Dates last checked" moves out of the sticky bar (under the list heading), and Sort moves to the list.
- Group dividers (│) are added, plus a count and a "Reset filters" link.
- Measured with only the two removals: 1280 EN 193 → **167 px**, ES 232 → 167 px; 1024 232 → 206 px;
  768 235 → 209 px; 600 378 → 314 px; 375 closed 118 → 95 px.
- Effort: `index.html`, `src/main.js` (count, reset), `src/style.css`, `src/i18n.js`. Low risk.
- It does not solve finding 1: at 600 px the bar is still 33 % of the screen.

### B: groups with small headings

```
 DISTANCE              SWIM                   STATUS                     SEARCH
 Sprint Short Middle   🏊 Pool  🌊 Open water   ✨ New  ✓ Bookable only    [ name or town… ]
 DRIVE  ▁▃▅▇▅▃ ●────● any              FEE  ▂▅▇▃▁ ●────● any
```
- The clearest grouping, and finding 5 is solved.
- Measured with a grid prototype: 1280 EN 193 → **231 px** (+38), ES 271 px; 600 px ES 420 px; 375 open 497–537 px.
- The headings cost height everywhere, which makes findings 1 and 4 worse.
- Effort: `index.html`, `src/style.css`, `src/i18n.js` (headings). Medium risk (layout at all widths).

### C: filters as a fold-out panel on every width (recommended)

```
sticky:  [ List | Calendar | Map ]  [ 2025 | 2026 | 2027 ]  [ Filters (3) ▾ ]   [🇬🇧 EN ▾] (◐)
         33 races · Sprint ✕ · ≤ 60 € ✕ · "see" ✕ · Reset            ← summary of active filters

opened (below the bar, not sticky; groups as in B):
 DISTANCE Sprint Short Middle    SWIM 🏊 Pool 🌊 Open water    STATUS ✨ New only ✓ Bookable only
 SEARCH [ name or town… ]        DRIVE ▁▃▅▇▅▃ ●────● any       FEE ▂▅▇▃▁ ●────● any
```
- This is the phone pattern (0014) extended to all widths. A one-line summary with removable chips shows the
  active filters, the count and "Reset". The opened panel can have headings (B) because it is not sticky.
- Measured with the filter row folded: 1280 / 1024 **90 px**, 768 / 600 **134 px**, 375 118 px.
  The summary line would add ~28 px.
- On desktop the filters are one click away instead of always visible. On a site with few filters that many
  people do use, this is a real trade-off.
  - Middle ground: **C from 1100 px down**, and A above it.
- Effort: `index.html`, `src/main.js` (summary chips, reset, open state not stored), `src/style.css`,
  `src/i18n.js`, plus the 0039 scroll logic (toolbar height changes when the panel opens). Medium risk.

## Quick wins (independent of the variant)

1. Show the number of matching races in List and Map, e.g. next to the Cards / Table switch ("33 races"), as the
   Calendar does. (Finding 2)
2. "Reset filters": a button in the empty state, and next to the count while any filter is set. (Finding 3)
3. Selected tab background `#1576a6` instead of `#1e9bd7`, so white text reaches 5.03 : 1. (Finding 12)
4. Move "Dates last checked" out of the sticky bar: −26 px at every width. (Finding 9)
5. Move Sort out of the filter row, to the list next to Cards / Table, where it applies. (Finding 6)
6. Same wording for both status chips, e.g. "✨ New only" + "✓ Bookable only" (keeps only bookable races). (Finding 7)
7. Range thumbs 20–24 px on desktop (`--thumb`; the bar charts align automatically). (Finding 13)
8. Inactive chip border at ≥ 3 : 1, e.g. `--muted` at 50 %. (Finding 14)
9. Table: drop the column filters that duplicate the toolbar (distance, swim, fee, status), or count them in
   "Filters (n)". (Finding 10; travel-in-km stays, because the toolbar works in minutes.)

## Recommendation

**Variant C from about 1100 px down, A above it, plus quick wins 1–5.** Idea 0036 as variant **(d)**
(Cards / Table / Sign-up).

- The biggest problems are the sticky bar eating 30–40 % of tablet and small-laptop screens, and the missing
  count and reset. C fixes the first, and its summary line fixes the second.
- On wide screens, A keeps every filter one glance away and only drops the two lines that are not filters.
- B alone makes the bar taller. Its headings belong inside C's opened panel instead.
- (d) puts the registration list where it belongs (another way to arrange the filtered list) and costs no
  toolbar space.

## Open decisions for the user

1. Variant: C below ~1100 px + A above (recommended), C everywhere, A only, or B.
2. Breakpoint for the fold-out panel: 1100 px (recommended) or another width.
3. Which quick wins to take, and in which order. Recommended first: 1, 2, 3, 4.
4. Wording of the status chips (quick win 6): "✓ Bookable only" or keep "Hide sold out/cancelled".
5. Table column filters that duplicate the toolbar: remove, keep, or count them in "Filters (n)".
6. Idea 0036: variant (d) (recommended), (a) or (c).
7. Accent colour for the selected tab: `#1576a6`, or another shade with ≥ 4.5 : 1.
