// Interactive Map tab (ADR-0021, idea 0022). Loaded with a dynamic import() from main.js only when
// the Map tab opens, so List and Calendar ship no Leaflet code. If this module cannot be loaded,
// main.js falls back to the static image view from ADR-0018 (views.js renderMap).
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
// t / esc / fmtDate / driveShape / regionBadge come from main.js (show), so this chunk imports nothing but Leaflet and
// the app's own modules stay in the main chunk.
let t, esc, fmtDate, driveShape, regionBadge;

// Same edges as MAP_BOUNDS in scripts/build-data.mjs and scripts/mkmap.py: start view and the
// bounds of the offline image overlay public/map-nrw.jpg (cropped exactly to them).
const MAP_BOUNDS = L.latLngBounds([50.31, 5.3], [52.54, 9.47]); // ADR-0025: west edge 5.3 for the border region
const MAX_BOUNDS = MAP_BOUNDS.pad(0.25); // a little room around NRW, not much more
// Idea 0025: home = Duisburg-Neudorf, start of the car times (ADR-0022) — the one place for it in the frontend.
// (scripts/build-data.mjs and scripts/car-times.mjs hold the same point; views.js HOME_PIN = its % position.)
export const HOME = [51.4260, 6.7910];
const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

let map = null, pins = null, rings = null, img = '', layers = { drive: false, rings: false, mode: 'car', onToggle: () => {} };

// Idea 0024: drive-time steps in minutes. Idea 0038: each step is a pin shape (the status stays the fill);
// by bike = nearest step, no time = diamond.
export const DRIVE_STEPS = [[30, 'circle', '≤ 30 min'], [60, 'square', '≤ 60 min'], [90, 'triangle', '≤ 90 min'], [Infinity, 'star', '> 90 min']];
// ADR-0023 (idea 0026): the minutes of the active travel mode choose the shape; by bike = nearest step.
const minutes = (r) => (layers.mode === 'transit' ? r.transit?.minutes : r.travel?.minutes);
const driveStep = (r) => (r.travel?.bike ? DRIVE_STEPS[0] : minutes(r) == null ? null : DRIVE_STEPS.find(([m]) => minutes(r) <= m));
const RING_KM = [25, 50, 100, 150];

/** Shows the map in `box` with one pin per row; keeps zoom and position when only rows change.
 *  `opts` (idea 0024): { drive, rings, onToggle(key, on) } for the two switchable layers. */
export function show(box, rows, onOpen, image, helpers, opts = {}) {
  img = image; ({ t, esc, fmtDate, driveShape, regionBadge } = helpers);
  layers = { ...layers, ...opts };
  if (map && map.getContainer() !== box) destroy();
  if (!map) create(box);
  setRings();
  setPins(rows, onOpen);
}

/** Removes the map cleanly (switching to List/Calendar, or before a language change). */
export function destroy() {
  if (!map) return null;
  const view = { center: map.getCenter(), zoom: map.getZoom() };
  map.remove();
  map = pins = rings = null;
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
  // Idea 0024: ring labels in their own pane above the rings (overlay pane, 400) and below the pins (600).
  map.createPane('ringLabels').style.zIndex = 450;
  map.getPane('ringLabels').style.pointerEvents = 'none';
  // Two layer switches, top right (the zoom buttons are top left); plain checkboxes, keyboard as usual.
  const Layers = L.Control.extend({
    onAdd() {
      const box = L.DomUtil.create('div', 'leaflet-bar map-layers');
      box.setAttribute('role', 'group'); box.setAttribute('aria-label', t('map.layersAria'));
      box.innerHTML = [['drive', 'map.driveToggle'], ['rings', 'map.ringsToggle']].map(([k, key]) =>
        `<label><input type="checkbox" data-layer="${k}"${layers[k] ? ' checked' : ''} /> ${esc(t(key))}</label>`).join('');
      L.DomEvent.disableClickPropagation(box); L.DomEvent.disableScrollPropagation(box);
      box.addEventListener('change', (e) => layers.onToggle(e.target.dataset.layer, e.target.checked));
      return box;
    },
  });
  new Layers({ position: 'topright' }).addTo(map);
  if (keepView) { map.setView(keepView.center, keepView.zoom); keepView = null; } else map.fitBounds(MAP_BOUNDS);
  const el = map.getContainer();
  el.addEventListener('click', () => map?.scrollWheelZoom.enable());
  el.addEventListener('mouseleave', () => map?.scrollWheelZoom.disable());
}

// Idea 0024: dashed straight-line circles around home, not interactive, under the pins.
function setRings() {
  if (rings) { rings.remove(); rings = null; }
  if (!layers.rings) return;
  rings = L.layerGroup(RING_KM.flatMap((km) => [
    // Idea 0048: light halo below a dark dashed line, the same in both themes (the OSM tiles stay light).
    L.circle(HOME, { radius: km * 1000, className: 'home-ring-halo', weight: 4, fill: false, interactive: false }),
    L.circle(HOME, { radius: km * 1000, className: 'home-ring', weight: 1.5, dashArray: '6 4', fill: false, interactive: false }),
    L.marker([HOME[0] + km / 111.2, HOME[1]], { pane: 'ringLabels', interactive: false, keyboard: false,
      icon: L.divIcon({ className: 'ring-label', html: `${km} km`, iconSize: null }) }),
  ])).addTo(map);
}

function setPins(rows, onOpen) {
  pins.clearLayers();
  for (const r of rows) {
    if (!r.geo) continue;
    const status = t(`status.${r.edition.status}`);
    const step = layers.drive ? driveStep(r) : null;
    const marker = L.marker([r.geo.lat, r.geo.lon], {
      keyboard: true, riseOnHover: true,
      // Same inside as before, so the pin shapes of idea 0020 apply; fixed pixel size at every zoom.
      // Idea 0038: with "Drive time" on, an SVG shape per drive step instead (fill = status); the
      // 16 × 16 click area and the anchor stay.
      icon: L.divIcon({ className: 'pin', html: layers.drive ? driveShape(step?.[1] ?? 'diamond', r.edition.status)
        : `<span class="dot st-${esc(r.edition.status)}"></span>`, iconSize: [16, 16], iconAnchor: [8, 8] }),
    });
    const emoji = layers.mode === 'transit' ? '🚆' : '🚗', mins = minutes(r);
    const drive = !layers.drive ? '' : r.travel?.bike ? ' · 🚲' : mins == null ? ` · ${emoji} —`
      : ` · ${emoji} ${mins / 60 | 0}:${String(mins % 60).padStart(2, '0')}`;
    // Label of idea 0018 as a Leaflet tooltip: opens at once on hover and on keyboard focus;
    // `auto` keeps it left/right inside the map, top/bottom is chosen when it opens.
    marker.bindTooltip(`<b>${esc(r.name)}</b>${esc(r.location)}${regionBadge(r)} · ${esc(fmtDate(r.edition.date))}${drive}`, // ADR-0025: region badge
      { className: 'pin-tip', direction: 'auto', opacity: 1, offset: [0, 0] });
    marker.on('tooltipopen', (e) => {
      const y = map.latLngToContainerPoint(marker.getLatLng()).y, h = map.getSize().y;
      const d = y < 60 ? 'bottom' : y > h - 60 ? 'top' : 'auto';
      if (e.tooltip.options.direction !== d) { e.tooltip.options.direction = d; e.tooltip.update(); }
    });
    marker.on('click', () => onOpen(r.id));
    marker.addTo(pins);
    const icon = marker.getElement();
    const aria = t('map.pinAria', { name: r.name, location: r.location, date: fmtDate(r.edition.date), status });
    // Idea 0038: the drive step joins the label while the layer is on.
    icon.setAttribute('aria-label', !layers.drive ? aria
      : `${aria} · ${r.travel?.bike ? t('travel.bike') : step ? step[2] : t(layers.mode === 'transit' ? 'map.noTransit' : 'map.noDrive')}`);
    // Enter and Space open the race; preventDefault also stops Leaflet's own Enter → click (keypress).
    icon.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(r.id); } });
  }
}
