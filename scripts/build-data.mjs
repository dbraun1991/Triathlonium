// Merges data/*.json (spreadsheet export + per-year overlays) into
//  - public/data/events.json  (static fallback the frontend fetches, ADR-0002)
//  - worker/seed.sql          (D1 seed, ADR-0003)
// Source of truth stays in data/. Both outputs are gitignored build artifacts.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';

const BASE = 'data/triathlons-nrw-2026.json';
const slug = (s) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function travel(text) {
  const m = text?.match(/(\d+)\s*km\s*\/\s*(\d+):(\d+)/);
  return { text: text ?? null, km: m ? +m[1] : null, minutes: m ? +m[2] * 60 + +m[3] : null };
}

const events = new Map();
const base = JSON.parse(readFileSync(BASE, 'utf8'));
for (const [name, e] of Object.entries(base)) {
  const editions = {};
  if (e.date_2025) editions['2025'] = { date: e.date_2025, status: 'unverified', edition: e.edition_2025 ?? null };
  if (e.date_2026) editions['2026'] = { date: e.date_2026, status: 'unverified', edition: e.edition_2026 ?? null };
  if (e.region !== undefined) throw new Error(`${BASE}: "${name}" has a region — the base file is NRW only (ADR-0025)`);
  events.set(name, {
    id: slug(name), name, location: e.location, travel: travel(e.distance_from_duisburg),
    cost: e.cost ?? null, course: e.course ?? {}, distances: e.distances ?? {}, editions,
  });
}

// Overlays: data/<year>.json = { year, researched, updates: {name: {date,status,source_url,note?}}, new_events: {name: {...}} }
// `researched` is the date of the last re-check; the newest one is shown as "Dates last checked" (idea 0004).
const validIso = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s)
  && new Date(`${s}T00:00:00Z`).toJSON()?.slice(0, 10) === s;
let researched = null;
// ADR-0025: border-region races outside NRW (≤ 90 min by car): Netherlands, Belgium, Lower Saxony,
// Rhineland-Palatinate, Hesse.
const REGIONS = ['NL', 'BE', 'NI', 'RP', 'HE'];
// ADR-0019: optional `changed` = re-check date that recorded or changed this edition; never after
// the file's own `researched`. Kept only when set.
function changed(f, name, u, researched) {
  if (u.changed == null) return {};
  if (!validIso(u.changed)) throw new Error(`${f}: "${name}" changed is not a valid YYYY-MM-DD date`);
  if (u.changed > researched) throw new Error(`${f}: "${name}" changed ${u.changed} is after researched ${researched}`);
  return { changed: u.changed };
}
// ADR-0017: optional registration_opens and sold_out (only true), kept only when set.
// ADR-0024: registration_opens is YYYY-MM-DD or YYYY-MM-DDTHH:MM (Berlin wall time, hour 00-23, minute 00-59).
const validRegOpens = (s) => typeof s === 'string' && (validIso(s)
  || (/^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/.test(s) && validIso(s.slice(0, 10))));
function registration(f, name, u) {
  if (u.registration_opens != null && !validRegOpens(u.registration_opens))
    throw new Error(`${f}: "${name}" registration_opens is not a valid YYYY-MM-DD or YYYY-MM-DDTHH:MM value`);
  if (u.sold_out !== undefined && u.sold_out !== true)
    throw new Error(`${f}: "${name}" sold_out may only be true`);
  return { ...(u.registration_opens ? { registration_opens: u.registration_opens } : {}), ...(u.sold_out ? { sold_out: true } : {}) };
}
for (const f of readdirSync('data').filter((f) => /^\d{4}\.json$/.test(f)).sort()) {
  const o = JSON.parse(readFileSync(`data/${f}`, 'utf8'));
  const y = String(o.year);
  if (!validIso(o.researched)) throw new Error(`${f}: "researched" missing or not a valid YYYY-MM-DD date`);
  if (!researched || o.researched > researched) researched = o.researched;
  for (const [name, u] of Object.entries(o.updates ?? {})) {
    const ev = events.get(name);
    if (!ev) throw new Error(`${f}: unknown event "${name}" in updates`);
    // ADR-0016: a cancellation needs a source that announces it.
    if (u.status === 'cancelled' && !u.source_url) throw new Error(`${f}: "${name}" is cancelled without source_url`);
    ev.editions[y] = { date: u.date ?? null, status: u.status, edition: u.edition ?? null, source_url: u.source_url ?? null, note: u.note ?? null, ...registration(f, name, u), ...changed(f, name, u, o.researched) };
    if (u.url) ev.url = u.url;
  }
  for (const [name, n] of Object.entries(o.new_events ?? {})) {
    if (events.has(name)) throw new Error(`${f}: "${name}" already exists`);
    const { date, status, source_url, note, url, edition, travel: t, registration_opens, sold_out, changed: _c, region, ...rest } = n;
    if (status === 'cancelled' && !source_url) throw new Error(`${f}: "${name}" is cancelled without source_url`);
    // ADR-0025: races outside NRW carry their region; NRW races have none.
    if (region !== undefined && !REGIONS.includes(region))
      throw new Error(`${f}: "${name}" region must be one of ${REGIONS.join(', ')} (got ${JSON.stringify(region)})`);
    events.set(name, {
      id: slug(name), name, ...rest, ...(region ? { region } : {}), url: url ?? null, fallbackUrl: source_url ?? null,
      travel: t ? travel(t) : { text: null, km: null, minutes: null },
      cost: rest.cost ?? null, course: rest.course ?? {}, distances: rest.distances ?? {},
      editions: { [y]: { date: date ?? null, status, edition: edition ?? null, source_url: source_url ?? null, note: note ?? null, ...registration(f, name, n), ...changed(f, name, n, o.researched) } },
    });
  }
}

// Organiser websites (idea 0001): data/organisers.json = { <event name>: url }. Kept apart from
// the base file, which stays untouched (ADR-0006). An explicit `url` in an overlay wins; a new
// event without either falls back to its source_url.
const organisers = JSON.parse(readFileSync('data/organisers.json', 'utf8'));
for (const [name, url] of Object.entries(organisers)) {
  const ev = events.get(name);
  if (!ev) throw new Error(`organisers.json: unknown event "${name}"`);
  if (!ev.url) ev.url = url;
}
for (const e of events.values()) {
  if (!e.url && e.fallbackUrl) e.url = e.fallbackUrl;
  delete e.fallbackUrl;
}

// Venue coordinates (ADR-0018, idea 0008): data/locations.json = { <event name>: { lat, lon } },
// turned into percent positions on public/map-nrw.jpg. MAP_BOUNDS must match scripts/mkmap.py,
// which crops the Web-Mercator image exactly to these edges. ADR-0021: the same edges are the start
// view and the offline image overlay of the Leaflet map (src/map.js); x/y serve the static fallback.
const MAP_BOUNDS = { west: 5.3, east: 9.47, north: 52.54, south: 50.31 }; // ADR-0025: west edge moved for the border region
const mercY = (lat) => Math.asinh(Math.tan((lat * Math.PI) / 180));
const pct = (v) => Math.round(v * 10000) / 100;
const locations = JSON.parse(readFileSync('data/locations.json', 'utf8'));
for (const [name, { lat, lon }] of Object.entries(locations)) {
  const ev = events.get(name);
  if (!ev) throw new Error(`locations.json: unknown event "${name}"`);
  if (typeof lat !== 'number' || typeof lon !== 'number') throw new Error(`locations.json: "${name}" needs numeric lat/lon`);
  const { west, east, north, south } = MAP_BOUNDS;
  ev.geo = { lat, lon,
    x: pct((lon - west) / (east - west)),
    y: pct((mercY(north) - mercY(lat)) / (mercY(north) - mercY(south))) };
}

// ADR-0022 (idea 0023): travel = driving time by car from home, computed once by
// scripts/car-times.mjs into data/travel-car.json. The parsed train value of the base export (or an
// overlay `travel`) moves to `train`. Venues within BIKE_KM straight-line of home are "by bike" and
// have no car time. HOME and BIKE_KM must match scripts/car-times.mjs.
const HOME = { lat: 51.4260, lon: 6.7910 }; // Duisburg-Neudorf (idea 0025)
const BIKE_KM = 5;
const rad = (d) => (d * Math.PI) / 180;
const haversineKm = (a, b) => 2 * 6371 * Math.asin(Math.sqrt(Math.sin(rad(b.lat - a.lat) / 2) ** 2
  + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2));
const car = JSON.parse(readFileSync('data/travel-car.json', 'utf8'));
for (const name of Object.keys(car)) if (!events.has(name)) throw new Error(`travel-car.json: unknown event "${name}"`);
for (const [name, e] of events) {
  e.train = e.travel;
  const bike = !!e.geo && haversineKm(HOME, e.geo) <= BIKE_KM;
  const c = car[name];
  if (bike && c) throw new Error(`travel-car.json: "${name}" is within ${BIKE_KM} km of home (by bike) and must not have a car time`);
  if (e.geo && !bike && !c) throw new Error(`travel-car.json: "${name}" has coordinates but no car time — run node scripts/car-times.mjs`);
  if (c && (!Number.isInteger(c.km) || !Number.isInteger(c.minutes))) throw new Error(`travel-car.json: "${name}" needs integer km and minutes`);
  e.travel = bike ? { bike: true, km: null, minutes: null, text: null } : { km: c?.km ?? null, minutes: c?.minutes ?? null, text: null };
}

// ADR-0023 (idea 0026): public-transport time from home, computed once by scripts/transit-times.mjs into
// data/travel-transit.json ({ source, reference, events: { <name>: { minutes, transfers[, approx] } | null } }).
// Venues by bike are not asked (they show "by bike" in both modes); every other venue with coordinates
// needs a key (null = no connection found). The reference time goes to the top of the JSON.
const transitFile = JSON.parse(readFileSync('data/travel-transit.json', 'utf8'));
if (!['transitous', 'vrr-efa', 'approx'].includes(transitFile.source)) throw new Error('travel-transit.json: unknown source');
const transitReference = transitFile.source === 'approx' ? null : transitFile.reference ?? null;
for (const name of Object.keys(transitFile.events)) if (!events.has(name)) throw new Error(`travel-transit.json: unknown event "${name}"`);
for (const [name, e] of events) {
  const has = Object.hasOwn(transitFile.events, name);
  if (e.geo && !e.travel.bike && !has) throw new Error(`travel-transit.json: "${name}" has coordinates but no transit entry — run node scripts/transit-times.mjs`);
  const v = has ? transitFile.events[name] : null;
  if (v && !Number.isInteger(v.minutes)) throw new Error(`travel-transit.json: "${name}" needs integer minutes`);
  e.transit = v ? { minutes: v.minutes, transfers: v.transfers ?? null, ...(v.approx ? { approx: true } : {}) } : null;
}

// Derived from the free-text swim venue (ADR-0012, changed by ADR-0026), German and Dutch words.
// swim_water = kind of water, checked in this order (reservoir before lake: "Stausee"); null if none matches.
// Dutch words with word boundaries ("meer", "ven", "plas" occur inside other words).
const WATER = [
  ['rowing', /regattabahn|roeibaan/i],
  ['reservoir', /talsperre|stausee|stuwmeer/i],
  ['harbour', /hafen|\bhaven\b/i],
  ['canal', /kanal|kanaal|gracht/i],
  ['river', /fluss|\brivier\b|\brhein\b|\brijn\b|nederrijn|\bmaas\b|\bwaal\b|\bijssel\b|\bberkel\b/i],
  ['pond', /teich|weiher|vijver/i],
  ['lake', /see\b|\bmeer\b|\bplas(sen)?\b|\bven\b/i],
];
const swimWater = (v) => (v ? WATER.find(([, re]) => re.test(v))?.[0] ?? null : null);
// swim_type: a recognised kind of water = open water (so "Badesee" stays open water); then pool words;
// ADR-0026: every other non-empty text is open water; no text = null.
const POOL = /bad\b|hallenbad|freibad|schwimmbad|zwembad|pool|erlbad|nordbad/i;
const swimType = (v) => (!v ? null : swimWater(v) ? 'open-water' : POOL.test(v) ? 'pool' : 'open-water');
for (const e of events.values()) {
  e.swim_type = swimType(e.course.swim);
  e.swim_water = e.swim_type === 'open-water' ? swimWater(e.course.swim) : null;
}

const list = [...events.values()].sort((a, b) => a.name.localeCompare(b.name, 'de'));
const ids = new Set();
for (const e of list) { if (ids.has(e.id)) throw new Error(`duplicate id ${e.id}`); ids.add(e.id); }

// public/data/ and worker/ hold only gitignored output, so a fresh checkout (CI) lacks them.
mkdirSync('public/data', { recursive: true });
mkdirSync('worker', { recursive: true });
writeFileSync('public/data/events.json', JSON.stringify({ generated: new Date().toISOString(), researched, transit_reference: transitReference, transit_source: transitFile.source, events: list }, null, 1));

// ---- D1 seed ----
const q = (v) => (v == null ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`);
const sql = ['DELETE FROM meta;', 'DELETE FROM distances;', 'DELETE FROM editions;', 'DELETE FROM events;',
  `INSERT INTO meta VALUES ('researched', ${q(researched)});`,
  `INSERT INTO meta VALUES ('transit_reference', ${q(transitReference)});`, `INSERT INTO meta VALUES ('transit_source', ${q(transitFile.source)});`];
for (const e of list) {
  const c = e.cost, sur = c && (c.surcharge_eur || c.surcharge_note)
    ? JSON.stringify({ surcharge_eur: c.surcharge_eur, surcharge_note: c.surcharge_note }) : null;
  sql.push(`INSERT INTO events VALUES (${[e.id, e.name, e.location, e.travel.text, e.travel.km, e.travel.minutes,
    c?.min, c?.max, c?.approx ? 1 : 0, sur, e.course.swim, e.course.bike, e.course.run, e.url, e.format, e.swim_type,
    e.geo?.lat, e.geo?.lon, e.geo?.x, e.geo?.y, e.train.text, e.train.km, e.train.minutes, e.travel.bike ? 1 : null, e.region,
    e.transit?.minutes, e.transit?.transfers, e.transit?.approx ? 1 : null, e.swim_water].map(q).join(', ')});`);
  for (const [y, d] of Object.entries(e.editions))
    sql.push(`INSERT INTO editions VALUES (${[e.id, +y, d.date, d.status, d.edition, d.source_url, d.registration_opens, d.sold_out ? 1 : null, d.changed].map(q).join(', ')});`);
  for (const [k, d] of Object.entries(e.distances))
    sql.push(`INSERT INTO distances VALUES (${[e.id, k, d.swim_km, d.bike_km, d.run_km,
      d.bike_laps == null ? null : String(d.bike_laps), d.run_laps == null ? null : String(d.run_laps)].map(q).join(', ')});`);
}
writeFileSync('worker/seed.sql', sql.join('\n') + '\n');
console.log(`built ${list.length} events`);
