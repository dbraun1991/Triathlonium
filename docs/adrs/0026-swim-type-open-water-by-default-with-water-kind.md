# ADR-0026: Swim type — everything but a pool is open water; the kind of water is kept

- Status: Accepted
- Date: 2026-12-01
- Amends: [ADR-0012](0012-swim-type-derived-from-venue.md)

## Context

ADR-0012 derives `swim_type` from German keywords only and leaves unrecognised venues at `null`.
Since the border region (ADR-0025) several Dutch venues (Teich/vijver, Fluss Berkel, Vispoortgracht)
get no swim type and drop out of the swim filter. On 2026-12-01 the user decided: "versuche die
niederländischen worte zu matchen. ich würde alles außer pool als freiwasser bezeichnen. die info
sollte aber nicht komplett untergehen."

## Decision

- `swim_type` is **`pool`** when the swim venue text names a pool (German and Dutch words, e.g.
  Hallenbad, Freibad, Schwimmbad, Bad, zwembad, pool). **Every other non-empty venue text is
  `open-water`.** Explicit open-water words are checked first, so "Badesee" stays open water.
  Events without any swim venue text keep `swim_type: null`.
- A second derived field **`swim_water`** keeps the kind of water: `lake`, `river`, `canal`,
  `harbour`, `reservoir`, `pond`, `rowing` (regatta course), matched from German and Dutch words
  (e.g. See/meer/plas, Fluss/rivier, Kanal/kanaal/gracht, Hafen/haven, Talsperre/stuwmeer,
  Teich/Weiher/vijver, Regattabahn/roeibaan). No match → `null`.
- The UI shows the kind next to the swim type (badge "Open water · river", detail, table). An
  open-water venue without a recognised kind is shown as **"Open water (assumed)"** in the detail, so
  the default classification stays visible.
- The pool / open-water filter is unchanged. The original venue text is never modified.

## Consequences

- No event with a swim venue is hidden by the swim filter any more.
- A pool described with an unknown word would be classified as open water; the "(assumed)" hint and
  the venue text in the detail make that visible, and the keyword list can be extended.
- One more field in JSON, D1 and the Worker.

## Alternatives considered

- **Explicit `swim_type` per event in the data:** precise, but manual work for every new race.
- **Keep `null` for unknown venues:** races silently drop out of the swim filter.
