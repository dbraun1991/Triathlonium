// Driving time by car from home (Duisburg-Neudorf) to every venue (ADR-0022, idea 0023).
//
// Run by hand, never in the build or CI:  node scripts/car-times.mjs
// Only needed when venues change (new event or new coordinates in data/locations.json).
// Reads data/locations.json, asks the public OSRM demo server (router.project-osrm.org, profile
// driving) for one route per venue — at most one request per second, a generic User-Agent without
// personal data, nothing but coordinates are sent — and writes data/travel-car.json
// ({ <event name>: { km, minutes } }, sorted by name). Free-flow times, no traffic.
// Venues within cycling reach (at most BIKE_KM straight-line from home) get no car time and are
// left out of the file; build-data shows them as "by bike" (ADR-0022). Keep HOME and BIKE_KM equal
// to scripts/build-data.mjs.
// Any OSRM error stops the script; nothing is guessed.
import { readFileSync, writeFileSync } from 'node:fs';

const HOME = { lat: 51.4260, lon: 6.7910 }; // Duisburg-Neudorf (idea 0025)
const BIKE_KM = 5;
const UA = 'Triathlonium travel-time build (open-source hobby project, low volume)';
const locations = JSON.parse(readFileSync('data/locations.json', 'utf8'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rad = (d) => (d * Math.PI) / 180;
const haversineKm = (a, b) => 2 * 6371 * Math.asin(Math.sqrt(Math.sin(rad(b.lat - a.lat) / 2) ** 2
  + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2));

const out = {};
for (const name of Object.keys(locations).sort((a, b) => a.localeCompare(b, 'de'))) {
  const { lat, lon } = locations[name];
  if (haversineKm(HOME, { lat, lon }) <= BIKE_KM) { console.log(`${name}: within ${BIKE_KM} km, by bike — skipped`); continue; }
  const url = `https://router.project-osrm.org/route/v1/driving/${HOME.lon},${HOME.lat};${lon},${lat}?overview=false`;
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`${name}: OSRM HTTP ${res.status}`);
  const body = await res.json();
  if (body.code !== 'Ok' || !body.routes?.length) throw new Error(`${name}: OSRM ${body.code} ${body.message ?? ''}`);
  const { distance, duration } = body.routes[0];
  out[name] = { km: Math.round(distance / 1000), minutes: Math.round(duration / 60) };
  console.log(`${name}: ${out[name].km} km, ${out[name].minutes} min`);
  await sleep(1100);
}
writeFileSync('data/travel-car.json', JSON.stringify(out, null, 2) + '\n');
console.log(`wrote data/travel-car.json (${Object.keys(out).length} venues)`);
