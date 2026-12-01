# ADR-0022: Travel time means driving time by car, computed from the venue coordinates

- Status: Accepted
- Date: 2026-12-01 (revised the same day before implementation: start point Duisburg-Neudorf; bike-reach rule)

## Context

The base export's `distance_from_duisburg` (e.g. `"112 km / 1:20 Zug"`) gives road km plus a
**train** time from Duisburg Hbf. The filter "Max travel", the travel sort and the cards use these
minutes. On 2026-12-01 the user decided: "please always travel times by car". Three events have no
travel value at all (idea 0009), and every venue already has coordinates (`data/locations.json`).

## Decision

- **Travel time everywhere means driving time by car** from **Duisburg-Neudorf** (51.4260, 6.7910, the map's home pin; user, 2026-12-01) to the
  venue coordinates: cards, filter, sort, detail and map.
- Car km and minutes are **computed once by a hand-run script** (`scripts/car-times.mjs`) against
  the public OSRM routing service (`router.project-osrm.org`, profile `driving`), the same way
  `mkmap.py` handles OSM tiles. It sends only venue coordinates and a generic User-Agent, makes
  at most 1 request per second, and is never run in the build or CI. The result is committed as
  `data/travel-car.json` (`{ <event name>: { km, minutes } }`, like `locations.json`).
- **Venues within cycling reach need no car time** (user, 2026-12-01: an event reachable by bike
  in 20 minutes needs no car/public-transport journey). Rule: at most **5 km straight-line** from
  Duisburg-Neudorf; such events are shown as "by bike", pass every travel filter and sort first.
- Times are free-flow routing times without traffic. The UI says "by car", nothing more precise.
- The train value from the base file is **kept, not deleted** (ADR-0006: the export is not
  restructured). It moves to a secondary `train` field and is shown only in the detail dialog.
- D1/Worker get the new field through a new migration. Both data paths keep returning the same
  shape (ADR-0003).

## Consequences

- All 46 events get a travel time, including the three from idea 0009 (which is dropped).
- IRONMAN 70.3 Duisburg (2.4 km) is shown as "by bike" instead of "0 km / 0:00" (OSRM routed it
  onto a footpath in the Sportpark Wedau: 6 km / 37 min).
- New venues need a re-run of the script; `build-data` fails if an event with coordinates has no
  car time.
- One more hand-run external call (OSRM), with the same rules as the tile script.

## Alternatives considered

- **Keep train times.** Rejected by the user.
- **Researching car times per event by hand.** Slow and inconsistent; the script gives one method for all events.
