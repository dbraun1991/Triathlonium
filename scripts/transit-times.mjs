// Public-transport time from home (Duisburg-Neudorf) to every venue (ADR-0023, idea 0026).
//
// Run by hand, never in the build or CI:  node scripts/transit-times.mjs [--approx]
// Only needed when venues change (new event or new coordinates in data/locations.json), like
// scripts/car-times.mjs.
//
// Service (ADR-0023, revised 2026-12-01): Transitous (MOTIS 2, https://api.transitous.org/api/v1/plan),
// tested and used on 2026-12-01. Fallback order if it fails: VRR EFA (not needed so far, not
// implemented), then `--approx` (no network): train time of the base export (from Duisburg Hbf) + 10 min.
//
// One request per venue: from home to the venue coordinates, arrival by 09:00 Europe/Berlin on the next
// Sunday after the day of the run that is no public holiday in NRW. Of the returned connections the one
// with the shortest duration (first departure to last arrival, walks included) wins. At most one
// request per second, a generic User-Agent without personal data, nothing but coordinates and the time
// are sent. Venues within cycling reach (BIKE_KM straight-line, as in build-data) are not asked: they
// show "by bike" in both modes. No connection found = null (nothing is guessed). More than 10 errors
// stop the script (then try the next service, see above).
//
// Writes data/travel-transit.json:
//   { "source": "transitous" | "approx", "reference": "YYYY-MM-DDT09:00" | null,
//     "events": { <event name>: { "minutes": n, "transfers": n } | { "minutes": n, "transfers": null, "approx": true } | null } }
import { readFileSync, writeFileSync } from 'node:fs';

const HOME = { lat: 51.4260, lon: 6.7910 }; // Duisburg-Neudorf (idea 0025), = build-data / car-times
const BIKE_KM = 5;
const UA = 'Triathlonium transit-time build (open-source hobby project, low volume)';
const WALK_S = 1800; // longest walk to the first / from the last stop, seconds
const APPROX_EXTRA = 10; // minutes from Duisburg-Neudorf to Duisburg Hbf (ADR-0023)
const approx = process.argv.includes('--approx');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rad = (d) => (d * Math.PI) / 180;
const haversineKm = (a, b) => 2 * 6371 * Math.asin(Math.sqrt(Math.sin(rad(b.lat - a.lat) / 2) ** 2
  + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2));
const iso = (d) => d.toISOString().slice(0, 10);

// Public holidays in NRW (fixed ones and the Easter-based ones).
function easter(y) { // Gauss / Meeus
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  return new Date(Date.UTC(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1));
}
function holidaysNRW(y) {
  const e = easter(y), plus = (n) => iso(new Date(e.getTime() + n * 864e5));
  return new Set([`${y}-01-01`, `${y}-05-01`, `${y}-10-03`, `${y}-11-01`, `${y}-12-25`, `${y}-12-26`,
    plus(-2), plus(1), plus(39), plus(50), plus(60)]); // Good Friday, Easter Monday, Ascension, Whit Monday, Corpus Christi
}
function referenceSunday(today = new Date()) {
  const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  do d.setUTCDate(d.getUTCDate() + 1); while (d.getUTCDay() !== 0 || holidaysNRW(d.getUTCFullYear()).has(iso(d)));
  return iso(d);
}
// 09:00 Europe/Berlin as UTC: one hour behind in winter, two in summer (CEST from the last Sunday in March
// to the last Sunday in October).
function berlin0900Utc(day) {
  const y = +day.slice(0, 4), lastSun = (m) => { const d = new Date(Date.UTC(y, m + 1, 0)); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); return iso(d); };
  const summer = day >= lastSun(2) && day < lastSun(9);
  return `${day}T${summer ? '07' : '08'}:00:00Z`;
}

const locations = JSON.parse(readFileSync('data/locations.json', 'utf8'));
const names = Object.keys(locations).sort((a, b) => a.localeCompare(b, 'de'))
  .filter((n) => haversineKm(HOME, locations[n]) > BIKE_KM);
const out = { source: approx ? 'approx' : 'transitous', reference: null, events: {} };

if (approx) {
  // Train time of the base export ("112 km / 1:20 Zug") or an overlay `travel` of a new event, + 10 min.
  const train = {};
  const parse = (s) => { const m = s?.match(/(\d+):(\d+)/); return m ? +m[1] * 60 + +m[2] : null; };
  for (const [n, e] of Object.entries(JSON.parse(readFileSync('data/triathlons-nrw-2026.json', 'utf8')))) train[n] = parse(e.distance_from_duisburg);
  for (const f of ['data/2026.json', 'data/2027.json'])
    for (const [n, e] of Object.entries(JSON.parse(readFileSync(f, 'utf8')).new_events ?? {})) train[n] ??= parse(e.travel);
  for (const n of names) out.events[n] = train[n] == null ? null : { minutes: train[n] + APPROX_EXTRA, transfers: null, approx: true };
} else {
  const day = referenceSunday();
  out.reference = `${day}T09:00`;
  const time = berlin0900Utc(day);
  let errors = 0;
  for (const n of names) {
    const { lat, lon } = locations[n];
    // Up to 30 min walk at either end (MOTIS default 15 min finds nothing for venues on a lake away from the stops).
    const url = `https://api.transitous.org/api/v1/plan?fromPlace=${HOME.lat},${HOME.lon}&toPlace=${lat},${lon}&time=${time}&arriveBy=true&maxPreTransitTime=${WALK_S}&maxPostTransitTime=${WALK_S}`;
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const its = (await res.json()).itineraries ?? [];
      const best = its.filter((i) => i.endTime <= time).sort((a, b) => a.duration - b.duration)[0];
      out.events[n] = best ? { minutes: Math.round(best.duration / 60), transfers: best.transfers } : null;
      console.log(`${n}: ${best ? `${out.events[n].minutes} min, ${best.transfers} transfers` : 'no connection'}`);
    } catch (err) {
      out.events[n] = null; errors++;
      console.log(`${n}: error ${err.message}`);
      if (errors > 10) throw new Error('more than 10 errors — use the next service (ADR-0023)');
    }
    await sleep(1100);
  }
}
writeFileSync('data/travel-transit.json', JSON.stringify(out, null, 2) + '\n');
console.log(`wrote data/travel-transit.json (${out.source}, reference ${out.reference}, ${Object.keys(out.events).length} venues)`);
