# ADR-0024: Registration start may carry a time and is always shown as a field

- Status: Accepted
- Date: 2026-12-01
- Amends: [ADR-0017](0017-registration-opens-and-sold-out.md)

## Context

ADR-0017 stores `registration_opens` as a date only and shows it as a badge only while that day
lies ahead. Popular races sell out within minutes, so the opening **time** matters. On 2026-12-01
the user asked for the registration start "date & time / unknown" as a field in the day dialog and
the detail, and for the runner to research the missing starts and times.

## Decision

- `registration_opens` is either `YYYY-MM-DD` (time not stated) or `YYYY-MM-DDTHH:MM` (local time
  Europe/Berlin, as the organiser states it). No seconds, no offset. The ADR-0009/0017 sourcing rule
  is unchanged: only a fixed day (and time) the organiser states; "voraussichtlich" → `note` only.
- The day dialog and the detail always show a **"Registration" field**: opening date and time, date
  with "time unknown", "open since …", "sold out", or "unknown" when nothing is recorded.
- The ADR-0017 badge stays as it is (date only, while the start lies ahead).
- Recording or changing `registration_opens` still does not set `changed` (ADR-0019).
- D1 keeps the TEXT column; no migration.

## Consequences

- Existing date-only values stay valid.
- "Unknown" will be the common case until the research idea has run; that is shown honestly.

## Alternatives considered

- **Separate `registration_time` field.** Rejected: two fields that only make sense together.
- **Show the field only when known.** Rejected by the user ("unknown" is wanted explicitly).
