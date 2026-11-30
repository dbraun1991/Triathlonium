# ADR-0019: Editions carry `changed`; "New" means changed in the latest re-check

- Status: Accepted
- Date: 2026-11-30

## Context

Every re-check of organiser pages (2026-10-17, 2026-11-30) adds dates for the coming year and
sometimes moves one (Oelde 2027) or cancels one (Hennesee 2026). A returning visitor cannot see
what changed since their last visit; the information lives only in commit messages and in
`docs/data-review.md`. The user decided on 2026-11-30 to mark new and changed entries in the UI.

## Decision

- An edition (overlay `updates` / `new_events` entry) may carry `changed`: ISO date `YYYY-MM-DD`
  of the re-check in which
  - its date was first recorded, or
  - its `date` or `status` changed (moved, `tentative` → `confirmed`, `cancelled`), or
  - the event itself was added (`new_events`).
  Other edits (note, edition number, fees, `registration_opens`, `sold_out`) do not set it.
- `changed` must be a valid date and not later than the overlay file's `researched`.
- An edition counts as **new** when its `changed` equals the newest `researched` across all
  overlays (the date shown as "Dates last checked", ADR/idea 0004). The UI shows a "New" badge and
  offers a "New only" filter chip. No per-visitor tracking (no "since your last visit").
- Backfill: only the 2026-11-30 re-check is recorded. Older entries carry no `changed`.
- D1 gets a nullable `changed` column on `editions`; the API returns the same shape as the static
  JSON (ADR-0003).

## Consequences

- One more field to set per re-check (research protocol in `agents.md`).
- A re-check that finds nothing new leaves no badge on the site, which is correct: "New" is
  relative to the last check, not to the calendar.
- Spreadsheet base data (`data/triathlons-nrw-2026.json`) never carries `changed`.
