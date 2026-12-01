# Registration list review (2026-12-01)

UI/UX check for idea 0032: where should "When does which registration open?" live? No code was
changed. The variants were tried as throwaway prototypes that were injected into the running page
over the DevTools protocol. Nothing was written to `src/`. The decision is the user's.

## Setup

- Built at commit `170c589` (ideas 0028, 0030 and 0031 included) and served with `vite preview`.
- Google Chrome headless over the DevTools protocol, 1280 px and 375 px (mobile emulation), light
  scheme, English UI, year 2027, static data.
- Prototype code: a few lines of JS per variant, injected after page load. It reorders or replaces
  DOM nodes and adds one `<style>`. It lived only in the session scratchpad and is not committed.

## The data after idea 0031

| | Races 2027 (dated) |
|---|---|
| Registration start known | **15** of 33 (45 %) |
| … with time | 10 |
| … still ahead on 1 Dec 2026 | 10 (6 of them within 30 days) |
| … already open | 5 (2 of them sold out: Bonn, Köln) |
| Sold out without a known start | 2 (Möhnesee, IRONMAN 70.3 Duisburg) |
| Start unknown | 16 |
| No date yet ("Date TBA") | 13 more events |

Starts cluster between late October and early February: 11 of 15 fall in **2026**, the year
before the race. Only 4 fall in 2027. That matters for the calendar variant.

Does a list carry at this density? Yes. Ten upcoming starts with date and mostly time, in a period
when people are deciding, are exactly what the question "what opens next?" needs. The unknown group
is large (16), but it is honest, and it shrinks with every re-check.

## Variants

### A — in the list view: sort "Registration" and/or chip "Registration soon"

Prototype: The option "Registration" was added to the Sort select, and a chip "⏰ Registration soon"
went into the filter row. The flat list (as with sort = fee) was reordered by start: upcoming first,
then open, sold out, unknown. Each card got an extra line "📝 Registration opens Wed 23 Dec, 12:00".

What the screenshots show:
- **Desktop:** Order and lines work. But every card now carries the start **twice**: the existing
  ADR-0017 badge "Registration opens Wed 23 Dec" plus the new line. Cards grow by one or two lines
  (Aasee: 6 rows of badges and text).
- **Clarity:** The big date tile on each card still shows the **race** day (6 SUN, 11 SUN, 23 SUN …).
  The list, however, is ordered by **registration** day. The tiles jump around (6 → 11 → 23 → 27 →
  13 → 29), which reads like a sorting bug. This is the main risk of confusing race and
  registration dates.
- **375 px:** The sort select and the chip sit in the folded "Filters" panel (idea 0014), so the
  feature is hidden behind one tap. The cards stay readable.

Assessment:
- Discoverability: low to medium (a select option, plus a chip in the panel on phones).
- Clarity: weak; the race date tile contradicts the order.
- Phones: OK.
- Filters, sort, URL: fits naturally (`sort=reg`; the chip would be a new parameter such as `regsoon=1`).
- Effort: `src/main.js` (SORT_KEY, chip state, URL), `src/views.js` (card line), `src/i18n.js`,
  `index.html`. Small, about +0.5 kB in the main chunk.

### B — a column in the table (idea 0027)

Not prototyped, because the table does not exist yet (0027 is `Agent Ready`). Sketch:

```
Desktop                                                           375 px (table scrolls inside its box)
| Date ▲ | Race          | Town      | Dist. | Fee   | Registration ▾      |   | Date  | Race         | Reg. ▾        |
|--------|---------------|-----------|-------|-------|---------------------|   |-------|--------------|---------------|
| 29 May | Oelder Tri    | Oelde     | S     | 39–45 | 23 Dec 2026, 12:00  |   | 29 May| Oelder Tri   | 23 Dec, 12:00 |
| 13 Jun | Aasee Tri     | Bocholt   | S K M | 51–139| 13 Dec 2026, 12:00  |   | 13 Jun| Aasee Tri    | 13 Dec, 12:00 |
| 06 Jun | Bonn Tri      | Bonn      | S K   | …     | sold out            |   | 06 Jun| Bonn Tri     | sold out      |
| 02 May | ABRAXAS       | Aachen    | S K   | 39    | unknown             |   | 02 May| ABRAXAS      | unknown       |
```

Assessment:
- Discoverability: medium, for people who use the table.
- Clarity: good, because race date and registration are separate, labelled columns.
- Phones: a wide table on a phone is always a compromise.
- Filters and sort: inherits whatever 0027 builds (column sort and filter).
- Effort: very small once 0027 exists (one column definition plus a sort key).
- Not usable before 0027.

### C — own tab "Registrations"

Prototype: a fourth view tab "Registrations" next to List / Calendar / Map. It holds one heading per
group with a counter: **Opening soon (10)**, **Open now (3)**, **Sold out (4)**, **Start unknown (16)**.
Each group is a table: *Registration opens* (date · time, or "time ?"), *Race* (name + town),
*Race day*, *Status* pill.

What the screenshots show:
- **Desktop:** Clear. The first column is unmistakably the registration moment, and the race day has
  its own, quieter column. "Opening soon" with 10 rows fits on one screen, and the row heights are
  even. This is the only variant that answers "what opens next?" in one glance.
- **375 px:** The table fits without horizontal scrolling (`scrollWidth` = 375); the race-day column is
  hidden there, and names wrap to two lines. **Problem:** The fourth tab "Registrations" makes the
  view switch so wide that it runs under the round theme button (top right). It needs a shorter
  label on phones (e.g. "Sign-up", or an icon) or a different place for the theme button.
- Toolbar filters (distance, swim, fee, travel, search) can apply unchanged. The year tabs then mean
  "races in year Y", and their registrations mostly lie in Y−1. That needs one sentence under the
  heading ("Registrations for races in 2027").

Assessment:
- Discoverability: high (a top-level tab).
- Clarity: best of all variants.
- Phones: good apart from the tab label.
- Filters: work as they are.
- Sort select: not needed, since the view has its own fixed order (hide it as in the calendar).
- URL: `view=reg` (idea 0016); `race=` opens the detail as elsewhere.
- Effort:
  - `src/views.js`: a new `renderRegistrations`, reusing `regField()` from idea 0030.
  - `src/main.js`: view id, render switch, sort-field visibility.
  - `index.html`: the tab button.
  - `src/i18n.js`: about 8 keys in 4 tables.
  - `src/style.css`: a small table style.
  - About +1.5–2 kB in the main chunk, since it is plain markup and no library.

### D — mark registration days in the calendar

Prototype: Registration days got a dashed orange ring in the year calendar.

What the screenshots show:
- **Desktop:** Only **4 of 15** starts can be shown in the 2027 calendar (1 Jan twice, 1 Feb twice).
  The other 11 are in 2026, and the 2026 calendar is about 2026 races, so a reader would have to
  look at the "wrong" year. The dashed ring is easy to miss next to the filled race circles. It
  reads as "something on that day", not "registration for the race in June".
- **375 px:** The ring is even smaller and needs a tooltip to be understood. Tooltips do not exist on
  touch.

Assessment:
- Discoverability: low.
- Clarity: poor (no link to the race without hovering, and the year split).
- Phones: poor.
- Effort: small (`src/views.js` + CSS).
- **Not recommended.**

## Recommendation

**Variant C, an own "Registrations" tab**, with the toolbar filters applied and the year tabs
meaning "races in that year". It is the only variant where race date and registration date cannot
be confused. It also answers the question directly and works on a phone. With 10 upcoming starts
(6 within 30 days), a list carries. The cost is moderate and stays in the main chunk without a
library.

Later and optional:
- **B** as a cheap add-on once the table (0027) exists.
- **A** only without the race-date tile, or not at all.
- **D** is not recommended.

## Open decisions for the user

1. **Tab yes/no and its name.** "Registrations" is too long for the phone segment.
   - Candidates: "Sign-up", DE "Anmeldung", FR "Inscriptions", ES "Inscripción".
   - Alternatively a short label only on phones, or an icon 📝.
   - Should the theme button move instead?
2. **Year meaning:** Should the tab show registrations for races of the selected year (recommended)?
   Or for all upcoming races regardless of year?
3. **Groups:** Keep "Open now" and "Sold out" as their own groups? Should "Start unknown" (16 rows)
   be collapsed by default?
4. **Row content:** Add a link to the organiser in each row, or does opening the race detail on click
   suffice (recommended, consistent with the other views)?
5. **Time zone note:** Should times say "(Berlin time)"? Today the detail field (idea 0030) does not.
6. **"Soon" window:** Should "Opening soon" be all future starts (prototype) or only the next 30 days?
