# ADR-0023: Travel mode toggle — car (default) or public transport, same start point

- Status: Accepted
- Date: 2026-12-01
- Amends: [ADR-0022](0022-travel-time-by-car.md)

## Context

ADR-0022 made travel time mean driving time by car from Duisburg-Neudorf everywhere, and kept the
spreadsheet's train value only as a secondary line in the detail dialog. That train value is from
Duisburg **Hbf**, hand-entered, and missing for three events. On 2026-12-01 the user asked for a
toggle between car and public transport ("anfahrt toggle (öffi/auto) .. startpunkt bleibt gleich ..
default bleibt auto").

## Decision

- The UI gets a **travel mode toggle: car / public transport**. **Car stays the default.** The mode
  is kept in the link (`mode=transit`, only when not default), never in `localStorage`.
- The selected mode drives everything that ADR-0022 bound to car time: cards, the max-travel filter,
  the travel sort, the map colouring and hover label.
- **Same start point for both modes:** Duisburg-Neudorf (51.4260, 6.7910).
- Public-transport times are **computed once by a hand-run script** (`scripts/transit-times.mjs`),
  like the car times: the public DB HAFAS proxy `v6.db.transport.rest`, journeys from the Neudorf
  coordinates to each venue's coordinates (walking legs included), **arrival by 09:00 on one
  reference Sunday** (race mornings), fastest journey. Only coordinates and a generic User-Agent are
  sent, at most 1 request per second, never in the build or CI. The result is committed as
  `data/travel-transit.json` (`{ <event name>: { minutes, transfers } }` plus the reference date).
- Venues within cycling reach (ADR-0022) are not queried and show "by bike" in both modes.
- No journey found = no value ("—"); nothing is guessed.
- The spreadsheet train value stays in the base file (ADR-0006) but is **no longer shown**; the
  computed public-transport time replaces the "By train" line of ADR-0022.

## Consequences

- Both modes cover all events with coordinates and start at the same point, so they are comparable.
- Transit times depend on the reference timetable; a re-run on another date may differ slightly.
- One more hand-run external call, with the same rules as OSRM and the tile script.

## Alternatives considered

- **Use the spreadsheet train times.** Rejected: start point Duisburg Hbf, not Neudorf, and three
  events have none.
- **Live journey lookup in the browser.** Rejected: external call per visit, no static fallback
  (ADR-0003), and the site stays read-only/static.
