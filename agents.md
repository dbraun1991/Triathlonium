# agents.md — Triathlonium

## What This Is

A static, client-side site listing triathlons in North Rhine-Westphalia and the border region
(races outside NRW up to 90 min by car from Duisburg-Neudorf, ADR-0025) as a
**list** and a **month calendar**, with a big animated CSS/SVG hero. Data
lives as JSON in git (`data/`), is mirrored into **Cloudflare D1** and served
by a tiny read-only **Worker**; the Vite-built frontend on **GitHub Pages**
reads the Worker, and falls back to a static JSON if the Worker is down.
Human-facing overview: `README.md`. Rationale for every choice: `docs/adrs/`.

**Live demo**: https://dbraun1991.github.io/Triathlonium/ (GitHub Pages, static data).

**Current status: draft.** The frontend builds and the data
pipeline works. Pages deployment is live. A first design review in a real
browser (headless Chrome, 2026-11-30) is in `docs/design-review.md`; its high/medium
findings are ideas 0013–0014. Not yet done: creating the Cloudflare D1
database/Worker (the site reads the static JSON).

## Development

```
npm install
npm run dev         # data:build, then http://localhost:5173/Triathlonium/
npm run build       # data:build + production build to dist/
npm run data:build  # data/*.json -> public/data/events.json + worker/seed.sql
```
Cloudflare (needs the maintainer's own login — never run these unprompted):
`npx wrangler d1 create triathlon`, paste the id into `wrangler.toml`, then
`npm run db:migrate && npm run db:seed && npm run worker:deploy`. Set the
repo variable `VITE_API_URL` to the Worker URL.

## Data flow

```
data/triathlons-nrw-2026.json   spreadsheet export, events keyed by name (base, do not restructure)
data/2026.json, data/2027.json  overlays: { year, updates{}, new_events{} }   (one file per year)
                                new_events outside NRW carry region: NL | BE | NI | RP | HE (ADR-0025) -> region + badge
data/organisers.json            { <event name>: organiser website url }  (overlay url wins)
data/locations.json             { <event name>: { lat, lon } }  -> geo {lat, lon, x%, y%} for the Map tab
data/travel-car.json            { <event name>: { km, minutes } }  car from Duisburg-Neudorf (scripts/car-times.mjs, OSRM)
data/travel-transit.json        { source, reference, events: { <name>: { minutes, transfers } | null } }  public transport
                                (scripts/transit-times.mjs, Transitous) -> transit + transit_reference (ADR-0023)
                                -> travel {km, minutes} (or {bike: true} within 5 km); base train value -> train (ADR-0022)
        |  scripts/build-data.mjs  (merge, slug ids, parse travel, validate, swim_type + swim_water from course.swim, ADR-0026)
        v
public/data/events.json  (gitignored)      worker/seed.sql (gitignored)
        |                                          |  npm run db:seed
        v                                          v
frontend static fallback                    D1 --> Worker GET /api/events --> frontend
```
Both frontend paths return the same shape (`src/data.js`). See ADR-0003/0006.

## Key Docs

| File | Role |
|------|------|
| `README.md` | Human overview, live demo, how to run and go live |
| `docs/adrs/README.md` | ADR index — numbered, append-only decision log (0001–0025) |
| `docs/data-review.md` | Open data questions: suspect spreadsheet dates, leads, exclusions |
| `docs/plan.md` | Roadmap |

## Module Layout

| Path | Role | ADR |
|------|------|-----|
| `index.html` | Hero markup, toolbar, `#app`, detail `<dialog>` | 0002, 0008 |
| `src/main.js` | State, filters (year, distance, swim type, travel, fee, search), list sort (date / fee / travel, flat list when not by date), travel mode car/transit (ADR-0023), URL query state (`view year dist swim travel travelmin fee feemin q new bookable sort mode race`, plus `layout tsort tdir f.*` for the table, `replaceState`), table sort/column filters (`tableOrder`, `tableMatch`), event wiring, initial data load | 0002, 0007, 0012 |
| `src/views.js` | `renderList`, `renderTableShell` + `renderTableRows` (list as table, idea 0027), `renderCalendar`, `renderMapShell` (+ legend), `renderDetail` — return HTML strings; `renderMap` = static map, only the fallback when Leaflet fails to load | 0007, 0018, 0021 |
| `src/map.js` | Interactive Map tab: Leaflet + live OSM tiles, pins as `divIcon`, tooltips; loaded with `import()` only when the tab opens (own chunk) | 0021 |
| `src/data.js` | API-first, static-fallback loading; `flatten` to (event, year) rows | 0002, 0003 |
| `src/util.js` | Date/cost/drive-time formatting (`fmtDrive`, ADR-0022), `esc()` | — |
| `src/i18n.js` | UI string tables `en` / `de`, `t(key, params)`, active language and locale; `scripts/check-i18n.mjs` checks the keys in `npm run build` | 0020 |
| `src/style.css` | All styling, CSS custom properties, dark theme, hero animation | 0008 |
| `scripts/build-data.mjs` | Merge + validate data, derive `swim_type` (pool / open water; any non-pool venue text = open water) and `swim_water` (lake, river, canal, harbour, reservoir, pond, rowing; DE + NL words), emit JSON and SQL | 0006, 0012, 0026 |
| `worker/src/index.js` | Read-only Worker over D1 | 0003, 0005 |
| `scripts/transit-times.mjs` | Run by hand, **never unprompted** — same occasions as car-times: one Transitous request per venue from Duisburg-Neudorf (1 request/s, arrival by 09:00 on the next non-holiday Sunday, walks ≤ 30 min), writes `data/travel-transit.json`; `--approx` = train time + 10 min without network | 0023 |
| `scripts/car-times.mjs` | Run by hand, **never unprompted** — only when venues are added or their coordinates change: one OSRM route per venue from Duisburg-Neudorf (1 request/s), writes `data/travel-car.json`; venues ≤ 5 km straight-line are skipped (by bike). `HOME`/`BIKE_KM` = build-data | 0022 |
| `scripts/mkmap.py` | Run by hand: stitches OSM tiles into `public/map-nrw.jpg`, prints the home pin position (Duisburg-Neudorf, idea 0025); bounds = `MAP_BOUNDS` in build-data and `src/map.js` | 0018, 0021 |
| `public/map-nrw.jpg` | Committed NRW + border-region image (west edge 5.3 °E, ADR-0025): offline fallback — overlay under the Leaflet tiles, and the static map if Leaflet cannot load | 0018, 0021 |
| `migrations/0001_init.sql` | D1 schema (`events`, `editions`, `distances`) | 0003 |
| `.github/workflows/deploy-pages.yml` | Build + deploy to Pages | 0004 |
| `vite.config.js` | `base: '/Triathlonium/'`, must match the repo name | 0004, 0013 |

## Conventions

- **Scope** is fixed by ADR-0011 and ADR-0025: road and cross triathlons in NRW (all of them), plus races
  outside NRW up to 90 min by car from Duisburg-Neudorf, entered as `new_events` with a `region`
  (`NL`, `BE`, `NI`, `RP`, `HE`). The base file stays NRW only.
- **ADRs are append-only** (`docs/adrs/README.md`). A changed decision gets a
  new ADR; do not edit an old one's Decision section.
- **Escape everything.** All strings interpolated into HTML templates go
  through `esc()` — data comes from third-party websites.
- **No framework; Leaflet is the only runtime dependency** (ADR-0002, exception ADR-0021: exact
  version, map tab only, loaded on demand). Vite and wrangler are devDependencies only.
- **`data/` is the source of truth.** Never hand-edit `public/data/events.json`
  or `worker/seed.sql`; they are regenerated and gitignored.
- **Don't restructure `data/triathlons-nrw-2026.json`.** It is the reviewed
  export. Add years as overlays; fix mistakes in place with a note in the PR.
- `localStorage` access is always wrapped in try/catch.
- UI copy is English, German, French and Spanish (ADR-0020); event names, venues, courses and notes
  stay German (ADR-0010). **New UI texts go into all tables** in `src/i18n.js` (`en`, `de`, `fr`, `es`) and are used via
  `t()`; `npm run build` fails when the key sets differ. The language comes from `?lang=` or the
  browser and is never stored.

## Adding or updating dates (research protocol, ADR-0009)

1. Read the **organiser's own page** (or a club/press post quoting the
   organiser). Aggregators (running.life, RUNME, finishers, kilometerliebe)
   forecast dates from the previous year and say so — never use them for
   `confirmed`.
2. `status: "confirmed"` only if `source_url` shows the date. "voraussichtlich"
   / "expected" / aggregator-only → `tentative` with a `note`.
3. Never invent a date. If nothing is found, leave the year out.
4. Put the edition number in `edition` when the source states it.
5. Record `registration_opens` (`YYYY-MM-DD`) only when the source states a fixed day
   ("voraussichtlich" → `note` only); write `YYYY-MM-DDTHH:MM` (local time Europe/Berlin)
   when the source also states the opening time (ADR-0024). Set `sold_out: true` when the organiser or a news
   report says it is fully booked; say in `note` what is sold out (ADR-0017).
6. Set `changed` to today's date when you record a date for the first time, change its `date`
   or `status`, or add a new event (ADR-0019). Other edits (note, fees, edition number,
   registration) leave it alone.
7. Set `researched` in the overlay file to today's date.
8. New event: add its venue coordinates to `data/locations.json` and run
   `node scripts/car-times.mjs` (ADR-0022) and `node scripts/transit-times.mjs` (ADR-0023) so it gets
   a car and a public-transport time.
9. Run `npm run data:build` — it fails on unknown names or duplicate ids
   or a missing/invalid `researched` / `registration_opens` / `changed`, or a venue with coordinates
   but no car time in `data/travel-car.json` or no entry in `data/travel-transit.json`.

## Features & Future Work

- Fill missing 2027 dates (see `docs/data-review.md` for the open list).
- Distances/fees for new events (Enni-Triathlon Moers has none yet).
- ICS export / "add to calendar" per race.
- Upload the swim/bike/run icons as real SVG instead of emoji (ADR-0008).
- Scheduled re-check of organiser pages (a GitHub Action opening PRs).

## What It Does NOT Do (yet)

- No deployment has happened; no Cloudflare resources exist.
- No write API, no accounts, no user-submitted races (ADR-0005).
- No results, registration links beyond the organiser website, or weather.

## Idea backlog and the runner agent

Ideas in `docs/ideas/` form a backlog that a separate **runner** session (second terminal,
`/runner`) implements ([ADR-0014](docs/adrs/0014-idea-backlog-with-runner-agent.md)). Full protocol: [docs/ideas/RUNNER.md](docs/ideas/RUNNER.md) — identical in every
project, master copy in `~/code/devland/_vorlage/`. In short:

- Each idea file has a header: `Status`, `Value` (0–10), `Quelle`, `Berührt`, `Konflikte`,
  `Hängt ab von`, and sections Idee / Akzeptanzkriterien / Offene Fragen / Umsetzung (German).
- `Value` and `Agent Ready` are set by the user or by the main session ([ADR-0015](docs/adrs/0015-main-session-directs-the-backlog.md): once criteria are
  complete and no question is open; otherwise it asks). The runner never sets them.
- The runner takes `Agent Ready` ideas by highest Value (tie: lower number), strictly one after
  another, only while usage is below 80 % (5 h) and 60 % (week). It sets `Klärung nötig` instead
  of deciding, never writes ADRs, and rolls back + aborts the run when the self-test is red.
- **Main session** (conversation) is the **director, not a coder** ([ADR-0015](docs/adrs/0015-main-session-directs-the-backlog.md)): file and split ideas,
  write acceptance criteria, set Value / Agent Ready, ask when unclear, write ADRs on the user's
  decision. It never changes code or tests — only the runner implements. Do not edit files listed in
  `Berührt` of an idea that is `In Arbeit`.

### Runner settings

Read by `docs/ideas/RUNNER.md`. Keep them current.

| Setting | Value |
|---|---|
| ADR folder | `docs/adrs/` |
| Backlog ADRs | runner: [ADR-0014](docs/adrs/0014-idea-backlog-with-runner-agent.md), director: [ADR-0015](docs/adrs/0015-main-session-directs-the-backlog.md) |
| Safety net | git, branch `main`: the runner commits each finished idea (`Idee NNNN: …`), never pushes |
| Self-test | `npm run build` (incl. `data:build`) must succeed. Never run the `db:*` or `worker:deploy` scripts. |

Files: `.claude/commands/runner.md` (`/runner`), `.claude/statusline.py` + `.claude/settings.json`
(status line, writes `.runner/limits.json`), `.runner/` (gitignored; usage + per-idea backup),
`CLAUDE.md` (imports this file).
