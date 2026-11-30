# ADR-0018: Map view as a third tab, using a pre-rendered OpenStreetMap image

- Status: Accepted
- Date: 2026-11-30
- Superseded in part by: [ADR-0021](0021-interactive-map-leaflet-osm-tiles.md) (Leaflet map; this image stays as offline fallback)

## Context

The user wants a map as a third view next to List and Calendar (2026-11-30). ADR-0002 rules out
runtime dependencies, so Leaflet or another map library is not an option. The sibling project
`ChristmasMarket` solved the same problem: a script stitches OpenStreetMap tiles once into a static
image (`scripts/mkmap.py`), and markers are positioned in percent on top of it.

## Decision

- A **Map** tab joins List and Calendar. It shows one NRW map image with a pin per filtered race;
  clicking a pin opens the existing detail dialog.
- The image is generated **once by a script** from OSM tiles and committed (e.g. `public/map-nrw.jpg`).
  Neither the build, CI nor the browser fetch tiles. The script follows the OSM tile usage policy:
  a descriptive User-Agent without personal data, a local tile cache, a single zoom level.
- Venue coordinates live in `data/locations.json` (`{ name: { lat, lon } }`, like
  `data/organisers.json`); `build-data` merges them and converts them to percent positions.
- Attribution "© OpenStreetMap contributors" with a link to the copyright page is always visible on the map.

## Consequences

- No dependency, works offline and from the static fallback.
- No zooming or panning; the Ruhr area will be dense. A different zoom needs a re-run of the script.
