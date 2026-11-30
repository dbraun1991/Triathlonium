# ADR-0021: Interactive map with Leaflet and live OpenStreetMap tiles

- Status: Accepted
- Date: 2026-12-01
- Supersedes: [ADR-0018](0018-map-view-static-osm-image.md) (static image, "no map library"; the Map tab itself stays)
- Amends: [ADR-0002](0002-vanilla-js-no-framework.md) (one runtime dependency, for the map only)

## Context

The Map tab shows a pre-rendered NRW image at zoom 8 (ADR-0018). There is no zooming or panning,
and pins in the Ruhr area overlap. On 2026-12-01 the user asked for an interactive map and chose
Leaflet with live OSM tiles over zoom/pan on the static image built with our own code. The user
also ruled out cluster bubbles: zooming is enough to separate pins.

## Decision

- The Map tab uses **Leaflet** (npm `dependencies`, exact version, bundled by Vite; no CDN). It is
  the only runtime dependency (exception to ADR-0002). It is loaded with a dynamic `import()`
  only when the Map tab opens, so List and Calendar load no extra code.
- The browser loads tiles live from `tile.openstreetmap.org`, following the OSM tile usage policy:
  visible attribution "© OpenStreetMap contributors", no prefetching, no offline download, and a
  sensible zoom range.
- Pins stay one per filtered race and open the existing detail dialog. They keep their pixel size
  while the map zooms. No clustering.
- `public/map-nrw.jpg` and `scripts/mkmap.py` are removed. `MAP_BOUNDS` in `build-data` stays and
  sets the initial view (all of NRW). `geo.lat/lon` are the pin positions. `geo.x/y` stay in the
  data and D1 for now (no migration) but the frontend no longer uses them.

## Consequences

- Zoom, pan and pinch work, and the Ruhr area becomes readable.
- The map now needs a network connection to OSM. Without one, the tiles are empty but the pins
  and the rest of the site keep working.
- A third-party request (OSM tile servers) on the Map tab. Visitors' IPs reach OSM.
- Leaflet updates are our responsibility (pinned version, CSS imported from the package).

## Alternatives considered

- **Zoom/pan with our own code on a sharper static image.** No dependency, but limited detail
  and code we would have to maintain ourselves. The user chose Leaflet.
- **Cluster bubbles.** Rejected by the user: zooming separates the pins.
