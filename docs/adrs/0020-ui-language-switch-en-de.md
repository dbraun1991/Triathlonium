# ADR-0020: UI in English and German, language in the URL, no library

- Status: Accepted
- Date: 2026-12-01
- Extends: [ADR-0010](0010-english-ui-german-data.md) (its "no i18n yet" part is superseded; data rule unchanged)

## Context

ADR-0010 deferred a multi-language UI "until someone asks". On 2026-12-01 the user asked for a
language selector like in the sibling projects. Of those, battle_line (ADR-0013 there) uses own
string tables and no library; Metroviz uses i18next. Both store the choice in `localStorage`;
the user ruled out new `localStorage` use for this site.

## Decision

- UI copy exists in English and German. Event names, venues, course notes and travel text stay
  verbatim German in both languages (ADR-0010 unchanged).
- Own string tables in `src/i18n.js` (`en` is the source of truth for keys, `de` must have the same
  keys) and a small `t(key, params)` that falls back to English. No runtime dependency (ADR-0002).
  The build fails when the key sets differ.
- Language: `?lang=de|en` in the URL wins; otherwise `navigator.language` starting with `de` → German,
  anything else → English. The choice is **not** stored in `localStorage`; switching updates the URL
  (`history.replaceState`), so links and bookmarks keep the language.
- Dates and numbers use the active locale (`en-GB` / `de-DE`). `<html lang>` follows the language.

## Consequences

- Every new UI string needs an entry in both tables.
- A visitor who opens the site without `?lang` gets the browser language again, which is acceptable.
- More languages later = one more table plus an entry in the switch.
