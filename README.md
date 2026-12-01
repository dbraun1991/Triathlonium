# Triathlonium

A fun, colourful overview of triathlons in North Rhine-Westphalia and the border region — browse
them as a **list** or on a **full-year calendar**, filter by distance, driving
time, fee and text, and open any race for its swim/bike/run distances, fees and
organiser link. Data covers 2025–2027; every date shows how trustworthy it is.

**Live demo**: https://dbraun1991.github.io/Triathlonium/

> **Status: draft.** The demo runs on GitHub Pages from the static data
> files. The Cloudflare database and Worker are not set up yet.

## How it works

- **Frontend**: Vite + plain JavaScript, hosted on GitHub Pages ([ADR-0001](docs/adrs/0001-frontend-build-tooling-vite.md), [0002](docs/adrs/0002-vanilla-js-no-framework.md), [0004](docs/adrs/0004-static-hosting-github-pages.md)).
- **Database**: Cloudflare D1 (free tier) behind a small read-only Worker ([ADR-0003](docs/adrs/0003-cloudflare-d1-worker-as-database.md), [0005](docs/adrs/0005-read-only-public-api.md)). If the Worker is unreachable the site uses a static copy of the data, so it never breaks.
- **Source of truth**: the JSON files in `data/`, reviewed like code ([ADR-0006](docs/adrs/0006-data-model-base-plus-year-overlays.md)).
- **Views and look**: list + full-year calendar ([ADR-0007](docs/adrs/0007-list-and-custom-calendar-views.md)), animated hero ([ADR-0008](docs/adrs/0008-hero-graphics-css-svg-emoji.md)), pool / open-water filter ([ADR-0012](docs/adrs/0012-swim-type-derived-from-venue.md)), English/German UI over German data ([ADR-0010](docs/adrs/0010-english-ui-german-data.md), [ADR-0020](docs/adrs/0020-ui-language-switch-en-de.md)).
- **Registration field**: the day dialog and the race detail always say when registration opens — date and time (Berlin time) when known, the date with "time unknown", "open since …", "sold out", or "unknown" ([ADR-0024](docs/adrs/0024-registration-opens-with-time.md)). Not shown for races without a date yet or cancelled ones.
- **Drive-time filter**: a range slider with two handles (minimum and maximum) in whole minutes from 15 min up to the longest car time rounded up to 30 min (today 3:00 h), e.g. "0:30–1:30 h", with the number of matching races and a bar chart of 10-minute bands above it (same look as the fee filter). A handle at its end means no bound. Races "by bike" count as 0 min: they pass unless a minimum is set; races without a time stay visible. Page Up / Page Down move a handle by 10 min. Both sliders sit side by side in one toolbar row.
- **Fee filter**: a range slider with two handles (minimum and maximum) in whole euros, from the cheapest known fee (rounded down to 5 €) up to 100 € (= no upper bound), e.g. "40–80 €", with the number of matching races next to the value. A small bar chart above the slider shows how many races (after all other filters) fall into each 5 € band, coloured inside the chosen range. Races without a known fee always stay visible. Page Up / Page Down move a handle by 5 €.
- **Hide sold out/cancelled**: a chip next to *New only* hides every race that is sold out or cancelled in the chosen year in all views and in the *Next up* countdown, so only races you can still book remain (off by default; kept in the link as `bookable=1`).
- **Swim venue**: every race with a swim venue is either 🏊 pool or 🌊 open water (anything that is not a pool counts as open water, [ADR-0026](docs/adrs/0026-swim-type-open-water-by-default-with-water-kind.md)); open water also shows its kind — lake, river, canal, harbour, reservoir, pond or rowing course — e.g. "🌊 open water · river", recognised from German and Dutch venue words. If no kind is recognised, the race detail says "open water (assumed)". The pool / open-water filter is unchanged.
- **Travel mode** (ADR-0023): a switch 🚗 Car | 🚆 Transit (car is the default; `mode=transit` in the link). Cards, table, sorting, the drive-time range slider (its right end, bar chart and hit count), the map shapes and the map legend follow the active mode; the detail dialog always shows both ("1:41 · 1 transfer"). Public-transport times come from [Transitous](https://transitous.org/) (`scripts/transit-times.mjs`): arrival by 09:00 on a Sunday (reference timetable of 6 Dec 2026), shortest connection incl. walks of up to 30 min. Races without a connection stay visible.
- **Map layers**: two switches in the map (top right): *Travel time* gives the pins a shape by the time of the active mode (car or transit) from Duisburg-Neudorf (circle ≤ 30, square ≤ 60, triangle ≤ 90, star > 90 min; by bike = circle, no time = diamond), always orange, with the status still shown as the fill, *Distance rings* draws dashed straight-line circles at 25, 50, 100 and 150 km. Both are off by default and kept in the link as `drive=1` / `rings=1`.
- **Table layout**: the List tab switches between cards and a table (Cards | Table). Every column sorts on a click on its head (ascending, descending, back to date) and has its own filter (month, text, choice or max value; travel in km; distance and status as multi-select pickers, e.g. Sprint **or** Short) on top of the toolbar filters.
- **Shareable links**: view, year, filters and an open race are kept in the URL, e.g. `?view=map&dist=short&swim=open-water&travel=90&fee=60&feemin=40&q=see&new=1&bookable=1&mode=transit&race=bonn-triathlon` (also `year`; the table adds `layout=table&tsort=fee&tdir=desc&f.location=…`, the map layers `drive=1&rings=1`); only non-default values appear (`feemin` / `travelmin` = the lower bounds).
- **Languages**: the interface is in English, German, French and Spanish (a dropdown with flags 🇬🇧 🇩🇪 🇫🇷 🇪🇸 left of the light/dark button, only the flag on phones; `?lang=de|fr|es`, otherwise the browser language); race data stays in German ([ADR-0020](docs/adrs/0020-ui-language-switch-en-de.md)). French and Spanish texts are machine-translated.
- **Scope**: which events are listed at all — [ADR-0011](docs/adrs/0011-scope-what-counts-as-a-triathlon.md); since [ADR-0025](docs/adrs/0025-scope-nrw-plus-border-region-90-min.md) all of NRW plus races outside NRW (Netherlands, Belgium, Lower Saxony, Rhineland-Palatinate, Hesse) up to 90 min by car from Duisburg-Neudorf, marked with a region badge (🇳🇱, 🇧🇪, NI, RP, HE). Site name: *Triathlon Calendar NRW & border region*. Repo name and base path — [ADR-0013](docs/adrs/0013-github-repo-name-triathlonium.md).
- Everything is open source (MIT). All decisions are written down in [`docs/adrs/`](docs/adrs/README.md).

## Run it

```
npm install
npm run dev        # http://localhost:5173/Triathlonium/
npm run build      # static site in dist/
```
No Cloudflare account is needed locally — the site reads `public/data/events.json`,
generated from `data/` by `npm run data:build`.

## The data

| File | Contents |
|------|----------|
| `data/triathlons-nrw-2026.json` | 43 events from the original spreadsheet, keyed by event name |
| `data/2027.json` | 2027 dates researched from organiser websites (31 confirmed, 2 tentative incl. 1 new event; last re-check 2026-11-30) |
| `data/<year>.json` editions | may also carry `registration_opens` (date) and `sold_out: true` ([ADR-0017](docs/adrs/0017-registration-opens-and-sold-out.md)), shown as a badge, and `changed` (re-check date; "New" badge + "New only" filter, [ADR-0019](docs/adrs/0019-changed-date-and-new-badge.md)) |
| `data/locations.json` | Venue coordinates per event (OSM/Nominatim) for the **Map** tab — an interactive Leaflet map with live OpenStreetMap tiles ([ADR-0021](docs/adrs/0021-interactive-map-leaflet-osm-tiles.md)). The image `public/map-nrw.jpg`, made once by `scripts/mkmap.py` ([ADR-0018](docs/adrs/0018-map-view-static-osm-image.md)), is the offline fallback |
| `data/travel-car.json` | Travel time = **driving time by car from Duisburg-Neudorf**, km and minutes per venue, free-flow without traffic. Computed once by `scripts/car-times.mjs` with the [OSRM](https://project-osrm.org/) demo server on OpenStreetMap data (© OpenStreetMap contributors). Venues within 5 km are shown as "🚲 by bike". The train time of the original spreadsheet stays in the data but is no longer shown (ADR-0023). |
| `data/travel-transit.json` | Public-transport time from Duisburg-Neudorf (ADR-0023): minutes and transfers per venue, source **Transitous** (`"source": "transitous"`, reference Sunday 6 Dec 2026, arrival by 09:00), computed once by `scripts/transit-times.mjs`. `null` = no connection found; venues within 5 km are "by bike" in both modes. |
| `data/organisers.json` | Organiser website per event (event name → URL), shown as "Organiser website" in the detail view |
| `docs/data-review.md` | Things a human should check — including a few spreadsheet dates that look wrong |

Each date is `confirmed` (organiser source linked), `tentative` (expected or
forecast) or `unverified` (from the spreadsheet, not checked) — see
[ADR-0009](docs/adrs/0009-data-trust-levels-and-2027-sourcing.md).
**Always check the organiser before booking travel.**

## Going live (not done yet)

1. Push to `github.com/dbraun1991/Triathlonium` and enable Pages → GitHub Actions (`base` in `vite.config.js` already matches the repo name, [ADR-0013](docs/adrs/0013-github-repo-name-triathlonium.md)).
2. Optional database: `npx wrangler d1 create triathlon`, put the id in `wrangler.toml`, then
   `npm run db:migrate && npm run db:seed && npm run worker:deploy`.
3. Set the repository variable `VITE_API_URL` to the Worker URL and re-run the deploy workflow.

## Open questions for the maintainer

- Keep the emoji athletes or commission proper SVG icons?

## For AI agents

See [`agents.md`](agents.md).

## License

MIT — see [LICENSE](LICENSE).

## Ideas and the runner

New ideas go into [docs/ideas/](docs/ideas/README.md) as numbered files. A second Claude Code
session, the **runner**, implements ideas marked `Agent Ready` one after another, highest Value
first ([ADR-0014](docs/adrs/0014-idea-backlog-with-runner-agent.md)):

```sh
cd ~/code/devland/Triathlonium
claude
> /runner            # one run
> /loop 2h /runner   # overnight, every two hours
```

- The main session (the normal conversation) files ideas, writes acceptance criteria, sets Value and
  `Agent Ready`, asks when something is unclear and writes no code itself ([ADR-0015](docs/adrs/0015-main-session-directs-the-backlog.md)).
- The runner decides nothing and writes no ADRs; open questions become `Klärung nötig`. It only
  starts a new idea while usage is below 80 % (5 h) and 60 % (week).
- Every implemented idea becomes its own git commit; **pushing stays with you.**
- Protocol: [docs/ideas/RUNNER.md](docs/ideas/RUNNER.md) (identical in every devland project).
