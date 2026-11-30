# ADR-0016: A fourth date status, `cancelled`, shown struck through

- Status: Accepted
- Date: 2026-11-30

## Context

ADR-0009 knows `confirmed`, `tentative` and `unverified`. The 2026 ITH-Hennesee-Triathlon
(27 Jun) was cancelled by the organiser because of a DWD heat warning, but the data could only
show it as a normal race. On 2026-11-30 the user decided to add a status for this.

## Decision

- Editions may carry `status: "cancelled"`. It requires a `source_url` whose page announces the
  cancellation (same rule as `confirmed` in ADR-0009); `note` gives the reason.
- Cancelled races **stay visible** in list, calendar and detail: the date is struck through and
  a `cancelled` badge replaces the trust badge.
- This extends ADR-0009; its three statuses are unchanged.

## Consequences

- The site tells the truth about past races instead of silently listing them as held.
- One more badge style; implementation is idea 0002.
