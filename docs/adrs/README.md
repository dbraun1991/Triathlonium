# Architecture Decision Records

Numbered, append-only decision log for the Triathlon NRW site. A changed
decision gets a new ADR that supersedes the old one — never an edit to an
old ADR's Decision section. A superseded ADR gets a one-line forward pointer
in its metadata header only.

| ADR | Decision |
|-----|----------|
| [0001](0001-frontend-build-tooling-vite.md) | Frontend build tooling: npm + Vite |
| [0002](0002-vanilla-js-no-framework.md) | UI: vanilla JS, no framework; static JSON fallback |
| [0003](0003-cloudflare-d1-worker-as-database.md) | Database: Cloudflare D1 behind a Worker, JSON in git stays source of truth |
| [0004](0004-static-hosting-github-pages.md) | Hosting: GitHub Pages via GitHub Actions (repo name → 0013) |
| [0005](0005-read-only-public-api.md) | Public API is read-only, no auth surface |
| [0006](0006-data-model-base-plus-year-overlays.md) | Data model: spreadsheet export as base + one overlay per year |
| [0007](0007-list-and-custom-calendar-views.md) | Views: list + hand-built month calendar |
| [0008](0008-hero-graphics-css-svg-emoji.md) | Graphics: CSS/SVG scene with emoji athletes |
| [0009](0009-data-trust-levels-and-2027-sourcing.md) | Data trust levels and how 2027 dates are sourced |
| [0010](0010-english-ui-german-data.md) | English UI, German data, no i18n yet |
| [0011](0011-scope-what-counts-as-a-triathlon.md) | Scope: which events belong (road + cross triathlons in NRW; no duathlon/aquathlon/kids) |
| [0012](0012-swim-type-derived-from-venue.md) | Swim type (pool / open water) derived from the venue text; filter + badge |
| [0013](0013-github-repo-name-triathlonium.md) | GitHub repo name: `Triathlonium`, base path `/Triathlonium/` |
| [0014](0014-idea-backlog-with-runner-agent.md) | Idea backlog with a runner agent (`/runner`) |
| [0015](0015-main-session-directs-the-backlog.md) | Main session directs the backlog (Value, criteria), never writes code |
| [0016](0016-cancelled-status.md) | Fourth date status `cancelled`, shown struck through (extends 0009) |
| [0017](0017-registration-opens-and-sold-out.md) | Editions carry `registration_opens` and `sold_out` |
| [0018](0018-map-view-static-osm-image.md) | Map tab from a pre-rendered OpenStreetMap image, no map library |
| [0019](0019-changed-date-and-new-badge.md) | Editions carry `changed`; "New" = changed in the latest re-check |
| [0020](0020-ui-language-switch-en-de.md) | UI in English and German, language in the URL, no library (extends 0010) |
| [0021](0021-interactive-map-leaflet-osm-tiles.md) | Interactive map: Leaflet + live OSM tiles, only runtime dependency; static image as offline fallback (supersedes 0018 in part, amends 0002) |
| [0022](0022-travel-time-by-car.md) | Travel time = driving time by car (OSRM, computed once by script); train time kept as secondary |
| [0023](0023-travel-mode-toggle-car-transit.md) | Travel mode toggle: car (default) or public transport from the same start point, transit times by script (amends 0022) |
| [0024](0024-registration-opens-with-time.md) | Registration start may carry a time; always shown as a field (amends 0017) |
| [0025](0025-scope-nrw-plus-border-region-90-min.md) | Scope: NRW complete plus border-region races ≤ 90 min by car; `region` badge, no filter (amends 0011) |
| [0026](0026-swim-type-open-water-by-default-with-water-kind.md) | Swim type: everything but a pool is open water (DE + NL words); kind of water kept as `swim_water` (amends 0012) |
