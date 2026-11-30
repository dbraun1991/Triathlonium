# ADR-0017: Editions carry `registration_opens` and `sold_out`

- Status: Accepted
- Date: 2026-11-30

## Context

The 2026-11-30 re-check found registration opening dates for many 2027 races (Hagen 1 Dec,
Oelde 23 Dec, Krefeld 1 Jan, Wesel 1 Feb) and races that are already full (IRONMAN 70.3
Duisburg, Möhnesee). Popular races sell out within hours, so for users the registration
window matters almost as much as the date. Until now this lived only in free-text `note`s.
The user decided on 2026-11-30 to add both.

## Decision

- An edition (overlay `updates` / `new_events` entry) may carry
  - `registration_opens`: ISO date `YYYY-MM-DD`, only when the organiser (or a news report
    quoting it) states a fixed day. "voraussichtlich" → leave it out, keep it in `note`.
  - `sold_out`: `true` when the organiser or a news report says the race (or its main
    distance) is fully booked. Omitted otherwise.
- Both follow the ADR-0009 sourcing rule: the edition's `source_url` (or the `note`) must back them.
- The UI shows "Registration opens <date>" while that date is in the future, and a
  "Sold out" badge when `sold_out` is true. Nothing is shown otherwise.
- D1 gets two nullable columns on `editions`; the API returns the same shape as the static JSON (ADR-0003).

## Consequences

- One more thing to re-check per race; stale `sold_out` flags are possible after cancellations
  free up places, so `note` should say what exactly is sold out.
