// Interactive Map tab (ADR-0021, idea 0022). Loaded with a dynamic import() from main.js only when
// the Map tab opens, so List and Calendar ship no Leaflet code. If this module cannot be loaded,
// main.js falls back to the static image view from ADR-0018 (views.js renderMap).
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
// t / esc / fmtDate come from main.js (show), so this chunk imports nothing but Leaflet and the
// app's own modules stay in the main chunk.
let t, esc, fmtDate;

// Same edges as MAP_BOUNDS in scripts/build-data.mjs and scripts/mkmap.py: start view and the
// bounds of the offline image overlay public/map-nrw.jpg (cropped exactly to them).
const MAP_BOUNDS = L.latLngBounds([50.31, 5.85], [52.54, 9.47]);
const MAX_BOUNDS = MAP_BOUNDS.pad(0.25); // a little room around NRW, not much more
// Idea 0025: home = Duisburg-Neudorf, start of the car times (ADR-0022) — the one place for it in the frontend.
// (scripts/build-data.mjs and scripts/car-times.mjs hold the same point; views.js HOME_PIN = its % position.)
export const HOME = [51.4260, 6.7910];
const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

let map = null, pins = null, img = '';

/** Shows the map in `box` with one pin per row; keeps zoom and position when only rows change. */
export function show(box, rows, onOpen, image, helpers) {
  img = image; ({ t, esc, fmtDate } = helpers);
  if (map && map.getContainer() !== box) destroy();
  if (!map) create(box);
  setPins(rows, onOpen);
}

/** Removes the map cleanly (switching to List/Calendar, or before a language change). */
export function destroy() {
  if (!map) return null;
  const view = { center: map.getCenter(), zoom: map.getZoom() };
  map.remove();
  map = pins = null;
  return view;
}

let keepView = null;
/** Re-create with the same view after the language changed (zoom button titles are set at creation). */
export function relabel() { keepView = destroy(); }

function create(box) {
  map = L.map(box, {
    zoomControl: false, minZoom: 7, maxZoom: 16, maxBounds: MAX_BOUNDS, maxBoundsViscosity: 0.8,
    zoomSnap: 0.25, // lets fitBounds fill the box with NRW (whole steps leave it at a small zoom 7)
    scrollWheelZoom: false, // the wheel only zooms after a click into the map (see below)
  });
  L.control.zoom({ zoomInTitle: t('map.zoomIn'), zoomOutTitle: t('map.zoomOut') }).addTo(map);
  // Offline fallback (ADR-0021): the static NRW image lies in its own pane below the tile pane (200),
  // so it shows wherever tiles do not load.
  map.createPane('fallback').style.zIndex = 150;
  L.imageOverlay(img, MAP_BOUNDS, { pane: 'fallback', interactive: false, alt: '' }).addTo(map);
  L.tileLayer(TILES, {
    minZoom: 7, maxZoom: 16,
    attribution: `© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">${esc(t('map.contributors'))}</a>`,
  }).addTo(map);
  // Idea 0025: only 🏠; name and hint as the pin label of idea 0018 on mouse hover. Below the race pins
  // (zIndexOffset), not focusable, a click does nothing; on touch screens no label at all.
  const homeText = `Duisburg-Neudorf — ${t('map.homeHint')}`;
  const home = L.marker(HOME, {
    interactive: true, keyboard: false, zIndexOffset: -1000, bubblingMouseEvents: true,
    icon: L.divIcon({ className: 'home-marker', html: `<b role="img" aria-label="${esc(homeText)}">🏠</b>`, iconSize: [24, 24], iconAnchor: [12, 12] }),
  }).addTo(map);
  if (matchMedia('(hover: hover)').matches)
    home.bindTooltip(`<b>Duisburg-Neudorf</b>${esc(t('map.homeHint'))}`, { className: 'pin-tip', direction: 'auto', opacity: 1 });
  pins = L.layerGroup().addTo(map);
  if (keepView) { map.setView(keepView.center, keepView.zoom); keepView = null; } else map.fitBounds(MAP_BOUNDS);
  const el = map.getContainer();
  el.addEventListener('click', () => map?.scrollWheelZoom.enable());
  el.addEventListener('mouseleave', () => map?.scrollWheelZoom.disable());
}

function setPins(rows, onOpen) {
  pins.clearLayers();
  for (const r of rows) {
    if (!r.geo) continue;
    const status = t(`status.${r.edition.status}`);
    const marker = L.marker([r.geo.lat, r.geo.lon], {
      keyboard: true, riseOnHover: true,
      // Same inside as before, so the pin shapes of idea 0020 apply; fixed pixel size at every zoom.
      icon: L.divIcon({ className: 'pin', html: `<span class="dot st-${esc(r.edition.status)}"></span>`, iconSize: [16, 16], iconAnchor: [8, 8] }),
    });
    // Label of idea 0018 as a Leaflet tooltip: opens at once on hover and on keyboard focus;
    // `auto` keeps it left/right inside the map, top/bottom is chosen when it opens.
    marker.bindTooltip(`<b>${esc(r.name)}</b>${esc(r.location)} · ${esc(fmtDate(r.edition.date))}`,
      { className: 'pin-tip', direction: 'auto', opacity: 1, offset: [0, 0] });
    marker.on('tooltipopen', (e) => {
      const y = map.latLngToContainerPoint(marker.getLatLng()).y, h = map.getSize().y;
      const d = y < 60 ? 'bottom' : y > h - 60 ? 'top' : 'auto';
      if (e.tooltip.options.direction !== d) { e.tooltip.options.direction = d; e.tooltip.update(); }
    });
    marker.on('click', () => onOpen(r.id));
    marker.addTo(pins);
    const icon = marker.getElement();
    icon.setAttribute('aria-label', t('map.pinAria', { name: r.name, location: r.location, date: fmtDate(r.edition.date), status }));
    // Enter and Space open the race; preventDefault also stops Leaflet's own Enter → click (keypress).
    icon.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(r.id); } });
  }
}
