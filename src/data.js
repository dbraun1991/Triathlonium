// API first (Cloudflare Worker + D1, ADR-0003), static JSON as fallback (ADR-0002).
const API = import.meta.env.VITE_API_URL;
const STATIC = `${import.meta.env.BASE_URL}data/events.json`;

async function get(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json();
}

/** Both paths give `{ events, researched }`; researched = date of the last re-check or null (idea 0004). */
const pick = (d) => ({ events: d.events, researched: d.researched ?? null,
  transitReference: d.transit_reference ?? null, transitSource: d.transit_source ?? null }); // ADR-0023

export async function loadEvents() {
  if (API) {
    try { return pick(await get(`${API}/api/events`)); }
    catch (err) { console.warn('API unavailable, using static data', err); }
  }
  return pick(await get(STATIC));
}

/** Events without a dated edition in `year` but with one in `year - 1`, as rows of that
 *  previous edition — the list's "Date TBA" group (idea 0003). No date is invented (ADR-0009). */
export function tbaRows(events, year) {
  return events.filter((e) => !e.editions[year]?.date && e.editions[year - 1]?.date)
    .map((e) => ({ ...e, year: year - 1, edition: e.editions[year - 1] }));
}

/** One row per (event, year) with a date — what both views render. */
export function flatten(events) {
  return events.flatMap((e) =>
    Object.entries(e.editions).filter(([, d]) => d.date).map(([year, d]) => ({ ...e, year: +year, edition: d })));
}
