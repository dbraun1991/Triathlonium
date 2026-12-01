# ADR-0025: Scope — NRW plus border-region races up to 90 min by car

- Status: Accepted
- Date: 2026-12-01
- Amends: [ADR-0011](0011-scope-what-counts-as-a-triathlon.md) (the "in NRW" part only)

## Context

ADR-0011 limits the dataset to races in NRW. All travel times are measured from Duisburg-Neudorf, at
the western edge of NRW (ADR-0022). The scope review of idea 0041
([docs/scope-beyond-nrw-review.md](../scope-beyond-nrw-review.md)) found that 14 races outside NRW are 61–90 min
away by car, while 14 races already listed in NRW are further than 90 min. Most of the close ones are
in the Dutch border region. On 2026-12-01 the user chose variant B90 ("bis 90 min - hört sich gut an")
and answered the follow-up questions (name, races without an organiser site, badge).

## Decision

- **NRW stays complete.** Every NRW race that meets ADR-0011 stays in, however far away.
- **Additionally**, races **outside NRW** are in scope if the **car time from Duisburg-Neudorf is
  ≤ 90 min** (OSRM, same method as ADR-0022, measured to the venue). The other rules of ADR-0011
  (swim–bike–run, sprint/short/middle, cross allowed, no duathlon/aquathlon/kids) apply unchanged.
- The base file stays NRW only (ADR-0006). Border-region races are `new_events` in the year overlays
  and carry a **`region`** field: `NL`, `BE`, or the German state code (`NI`, `RP`, `HE`). NRW races have
  none.
- **Name:** "Triathlon Calendar NRW & border region" (DE "NRW & Grenzregion"); hero line "North
  Rhine-Westphalia & beyond" (DE "NRW und Umgebung"), FR/ES accordingly.
- Races outside NRW show a small **region badge** (🇳🇱, 🇧🇪, or the state, e.g. "NI") in list, table,
  detail and map tooltip. **No country/region filter**: the drive-time slider does that job.
- Races found only in calendars (no reachable organiser site) may be added as **`unverified`** with
  the calendar date and a note, as the spreadsheet did for NRW (ADR-0009). They are never
  `confirmed` without the organiser. Doubtful single-aggregator entries are left out.
- Race names, places and notes stay in the original language (ADR-0010); notes may be written from
  Dutch or French sources.
- The map bounds move west (≈ 5.3 °E) so the border races fit; the static fallback image is
  regenerated.

## Consequences

- About 13 more organiser sites to check per year (46 today).
- A race whose measured venue time turns out > 90 min is not added (or is removed), and the reason
  goes to `docs/data-review.md`.
- Dutch races often need a day licence; noted per race only where the organiser says so.

## Alternatives considered

- **NRW only (A):** misses races closer than a third of the list.
- **Radius only, NRW included (D):** would drop Bielefeld, Höxter, Minden and others; rejected,
  NRW stays complete.
- **120 min (B120):** about 37 extra races, almost doubling the research; rejected.
- **German neighbours only (C):** adds one race (Nordhorn); the close races are Dutch.
