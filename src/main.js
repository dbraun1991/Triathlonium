import './style.css';
import { loadEvents, flatten, tbaRows } from './data.js';
import { renderList, renderCalendar, renderMap, renderMapShell, renderMapLegend, renderDetail, renderDay,
  TABLE_COLS, renderLayoutSwitch, renderTableShell, renderTableRows, pickLabel, statusLabel, swimLabel, driveShape, regionBadge, setTravel } from './views.js';
import { todayIso, parseDate, fmtDate, esc } from './util.js';
import { t, setLang, getLang, LANGS, locale } from './i18n.js';

const $ = (s) => document.querySelector(s);
const app = $('#app'), dlg = $('#detail');
const FEE_ANY = 100, FEE_BIN = 5, TRAVEL_MIN = 15, TRAVEL_BIN = 10;
const state = { view: 'list', year: null, classes: new Set(), swims: new Set(), mode: 'car', maxTravel: Infinity, maxFee: FEE_ANY, minTravel: 0, minFee: 0, q: '', newOnly: false, bookable: false, race: null, sort: 'date', langInUrl: false,
  layout: 'cards', tsort: null, tdir: 'asc', tf: {},
  drive: false, rings: false }; // idea 0024: map layers // idea 0027: list as table, its sort and column filters
let rows = [], events = [], defaultYear = null, researched = null;
// Idea 0028: fee slider in whole euros from the cheapest known fee (rounded down to 5 €) to 100 € = any.
let feeMin = 25;
// Idea 0029: drive slider in whole minutes from 15 to the longest car time (all years) rounded up to
// 30 min = any (today 180).
let travelAny = 240;
// ADR-0023 (idea 0026): travel mode car (default) | transit. The slider's right end per mode; the filter,
// sort, bar chart, table column and map shapes use the minutes of the active mode.
const MODES = ['car', 'transit'];
const anyFor = { car: 240, transit: 240 };
let transitRef = null;
const tmin = (r) => (state.mode === 'transit' ? r.transit?.minutes : r.travel?.minutes);

// Idea 0016: view, year, filters and the open race live in the query string (shareable link).
// Only values that differ from the default are written; replaceState adds no history entries.
const CLASSES = ['sprint', 'short', 'middle'], SWIMS = ['pool', 'open-water'], VIEWS = ['list', 'calendar', 'map'], SORTS = ['date', 'fee', 'travel'];
// Idea 0034: each slider is a range (min and max handle). A bound at its slider's end is "not set".
const feeLo = () => state.minFee > feeMin, feeHi = () => state.maxFee < FEE_ANY;
const travelLo = () => state.minTravel > TRAVEL_MIN, travelHi = () => state.maxTravel < travelAny;
const fmtTime = (v) => t('filter.time', { h: v / 60 | 0, mm: String(v % 60).padStart(2, '0') });
// "40–80 € · 12 races", "≥ 40 € · …", "≤ 80 € · …", nothing set: "any" (ideas 0028/0029/0034)
function rangeLabel(kind, c) {
  const [lo, hi, fmt] = kind === 'fee' ? [feeLo(), feeHi(), String] : [travelLo(), travelHi(), fmtTime];
  if (!lo && !hi) return t('filter.any');
  const [a, b] = kind === 'fee' ? [state.minFee, state.maxFee] : [state.minTravel, state.maxTravel];
  const v = t(`filter.${kind}${lo && hi ? 'Range' : lo ? 'From' : 'To'}`, { lo: fmt(a), hi: fmt(b) });
  return c === 1 ? t('filter.hitsOne', { v }) : t('filter.hits', { v, c });
}

// ADR-0020: language from ?lang=, else the browser language; never stored. Static texts in
// index.html carry data-i18n (text), data-i18n-aria, -title and -placeholder.
function applyStatic() {
  document.documentElement.lang = getLang();
  document.title = t('doc.title');
  for (const [attr, set] of [['i18n', (e, s) => { e.textContent = s; }], ['i18nAria', (e, s) => e.setAttribute('aria-label', s)],
    ['i18nTitle', (e, s) => e.setAttribute('title', s)], ['i18nPlaceholder', (e, s) => e.setAttribute('placeholder', s)]])
    document.querySelectorAll(`[data-${attr.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}]`).forEach((e) => set(e, t(e.dataset[attr])));
  $('#lang-select').value = getLang();
  $('#travel-out').textContent = rangeLabel('travel', 0); // render() adds the hit counts
  $('#fee-out').textContent = rangeLabel('fee', 0);
  setSpeed(+$('#speed').value);
  if (researched) $('#checked').textContent = t('checked', { date: fmtDate(researched, { day: 'numeric', month: 'short', year: 'numeric' }) });
}
{
  const l = new URLSearchParams(location.search).get('lang');
  state.langInUrl = LANGS.includes(l);
  const nav = (navigator.language ?? '').slice(0, 2).toLowerCase(); // fr → French, es → Spanish, de → German
  setLang(state.langInUrl ? l : LANGS.includes(nav) ? nav : 'en');
}

function writeUrl() {
  const p = [];
  if (state.view !== 'list') p.push(['view', state.view]);
  if (state.year !== defaultYear) p.push(['year', state.year]);
  if (state.classes.size) p.push(['dist', CLASSES.filter((k) => state.classes.has(k)).join(',')]);
  if (state.swims.size) p.push(['swim', SWIMS.filter((k) => state.swims.has(k)).join(',')]);
  if (travelHi()) p.push(['travel', state.maxTravel]);
  if (travelLo()) p.push(['travelmin', state.minTravel]); // idea 0034
  if (feeHi()) p.push(['fee', state.maxFee]);
  if (feeLo()) p.push(['feemin', state.minFee]);
  if (state.q) p.push(['q', state.q]);
  if (state.newOnly) p.push(['new', 1]);
  if (state.bookable) p.push(['bookable', 1]); // idea 0040
  if (state.sort !== 'date') p.push(['sort', state.sort]);
  if (state.layout === 'table') { // idea 0027: table sort and column filters only with the table
    p.push(['layout', 'table']);
    if (state.tsort) p.push(['tsort', state.tsort]);
    if (state.tsort && state.tdir === 'desc') p.push(['tdir', 'desc']);
    for (const k of TABLE_COLS) if (state.tf[k]) p.push([`f.${k}`, state.tf[k]]);
  }
  if (state.mode !== 'car') p.push(['mode', state.mode]); // idea 0026
  if (state.drive) p.push(['drive', 1]); // idea 0024
  if (state.rings) p.push(['rings', 1]);
  if (state.race) p.push(['race', state.race]);
  if (state.langInUrl) p.push(['lang', getLang()]); // set once the visitor switched (ADR-0020)
  const qs = p.map(([k, v]) => `${k}=${encodeURIComponent(v).replace(/%2C/g, ',')}`).join('&');
  history.replaceState(history.state, '', location.pathname + (qs ? `?${qs}` : ''));
}

// Reads the query string into state and controls; invalid values are ignored silently.
function readUrl(years) {
  const u = new URLSearchParams(location.search);
  const slider = (v, min, max, step) => (/^\d+$/.test(v ?? '') && +v >= min && +v <= max && (+v - min) % step === 0 ? +v : null);
  if (VIEWS.includes(u.get('view'))) state.view = u.get('view');
  if (years.includes(+u.get('year'))) state.year = +u.get('year');
  for (const k of (u.get('dist') ?? '').split(',')) if (CLASSES.includes(k)) state.classes.add(k);
  for (const k of (u.get('swim') ?? '').split(',')) if (SWIMS.includes(k)) state.swims.add(k);
  if (MODES.includes(u.get('mode'))) state.mode = u.get('mode'); // idea 0026; unknown = car
  setSliderEnd(); state.maxTravel = travelAny; // default "any" at the right end of the active mode
  // idea 0029: whole minutes; from the right end on = any, below 15 = 15 (old links like travel=90 still work)
  if (/^\d+$/.test(u.get('travel') ?? '')) state.maxTravel = Math.min(travelAny, Math.max(TRAVEL_MIN, +u.get('travel')));
  // idea 0028: whole euros; >= 100 = any, below the left end = left end (old links like fee=40 still work)
  if (/^\d+$/.test(u.get('fee') ?? '')) state.maxFee = Math.min(FEE_ANY, Math.max(feeMin, +u.get('fee')));
  // idea 0034: lower bounds, clamped to the slider and to the upper bound (min > max -> min = max)
  if (/^\d+$/.test(u.get('travelmin') ?? '')) state.minTravel = Math.min(state.maxTravel, travelAny, Math.max(TRAVEL_MIN, +u.get('travelmin')));
  if (/^\d+$/.test(u.get('feemin') ?? '')) state.minFee = Math.min(state.maxFee, Math.max(feeMin, +u.get('feemin')));
  state.q = u.get('q') ?? '';
  state.newOnly = u.get('new') === '1' && !$('#new-only').hidden;
  state.bookable = u.get('bookable') === '1';
  if (SORTS.includes(u.get('sort'))) state.sort = u.get('sort');
  $('#sort').value = state.sort;
  document.querySelectorAll('[data-class]').forEach((b) => b.setAttribute('aria-pressed', state.classes.has(b.dataset.class)));
  document.querySelectorAll('[data-swim]').forEach((b) => b.setAttribute('aria-pressed', state.swims.has(b.dataset.swim)));
  $('#new-only').setAttribute('aria-pressed', state.newOnly);
  $('#bookable').setAttribute('aria-pressed', state.bookable);
  $('#travel').value = Math.min(state.maxTravel, travelAny);
  $('#fee').value = state.maxFee;
  $('#travel-min').value = Math.max(state.minTravel, TRAVEL_MIN);
  $('#fee-min').value = Math.max(state.minFee, feeMin);
  $('#q').value = state.q;
  state.drive = u.get('drive') === '1'; state.rings = u.get('rings') === '1'; // idea 0024
  // Idea 0027: table layout, sort and column filters; invalid values are dropped.
  if (u.get('layout') === 'table') state.layout = 'table';
  if (TABLE_COLS.includes(u.get('tsort'))) { state.tsort = u.get('tsort'); state.tdir = u.get('tdir') === 'desc' ? 'desc' : 'asc'; }
  const valid = { date: (v) => /^([1-9]|1[0-2])$/.test(v), dist: (v) => CLASSES.includes(v), swim: (v) => SWIMS.includes(v),
    status: (v) => STATUSES.includes(v), fee: (v) => /^\d{1,4}$/.test(v), travel: (v) => /^\d{1,4}$/.test(v),
    name: (v) => v.length <= 100, location: (v) => v.length <= 100 };
  // Idea 0046: distance and status take several values (comma list in list order); unknown values drop out.
  const multi = { dist: CLASSES, status: STATUSES };
  for (const k of TABLE_COLS) {
    const v = u.get(`f.${k}`)?.trim();
    if (!v) continue;
    if (multi[k]) { const set = new Set(v.split(',')); const ok = multi[k].filter((x) => set.has(x)); if (ok.length) state.tf[k] = ok.join(','); }
    else if (valid[k](v)) state.tf[k] = v;
  }
  return u.get('race');
}

const stored = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };

// Every filter except the year; also applied to the "Date TBA" group (idea 0003).
// skip = 'fee' | 'travel': all filters but that one, for its bar chart (ideas 0028, 0029).
function matches(r, skip = null) {
  const q = state.q.trim().toLowerCase();
  return (!state.classes.size || Object.keys(r.distances).some((k) => state.classes.has(k))) &&
    (!state.swims.size || state.swims.has(r.swim_type)) &&
    (skip === 'travel' || inTravel(r)) && (skip === 'fee' || inFee(r)) &&
    (!q || `${r.name} ${r.location}`.toLowerCase().includes(q)) &&
    (!state.newOnly || r.isNew) && // ADR-0019; TBA rows never are, so they drop out
    (!state.bookable || r.year !== state.year || bookable(r)); // idea 0040; TBA rows carry last year's edition: not affected
}

// ADR-0022: car minutes. Idea 0034: by bike counts as 0 min, so it passes unless a lower bound is set;
// no time stays visible.
function inTravel(r) {
  if (r.travel?.bike) return !travelLo();
  const m = tmin(r); // idea 0026: active mode; no value stays visible
  return m == null || ((!travelHi() || m <= state.maxTravel) && (!travelLo() || m >= state.minTravel));
}
// Idea 0012: cheapest start only (cost.min); unknown fee stays visible. Idea 0034: within [min, max].
function inFee(r) {
  const f = r.cost?.min;
  return f == null || ((!feeHi() || f <= state.maxFee) && (!feeLo() || f >= state.minFee));
}

// Idea 0040: sold out (ADR-0017) or cancelled (ADR-0016) = no longer bookable.
const bookable = (r) => !r.edition.sold_out && r.edition.status !== 'cancelled';

function filtered() {
  return rows.filter((r) => r.year === state.year && matches(r))
    .sort((a, b) => a.edition.date.localeCompare(b.edition.date));
}

// Idea 0017: list order. Fee = cost.min, Travel = travel.minutes, ascending; missing values last;
// ties and the missing ones by date.
// ADR-0022: travel = car minutes; venues by bike come first.
const SORT_KEY = { fee: (r) => r.cost?.min, travel: (r) => (r.travel?.bike ? -1 : tmin(r)) }; // idea 0026: active mode
const byDate = (a, b) => a.edition.date.localeCompare(b.edition.date);
function ordered(list) {
  const key = SORT_KEY[state.sort];
  if (!key) return [...list].sort(byDate);
  return [...list].sort((a, b) => {
    const x = key(a), y = key(b);
    if (x == null || y == null) return x == null && y == null ? byDate(a, b) : x == null ? 1 : -1;
    return x - y || byDate(a, b);
  });
}

// Ideas 0028/0029: bar chart over a range slider. `bins` = counts per class from the slider's left end;
// a class is coloured when it overlaps the range lo..hi (idea 0034). Bars line up with the thumb positions:
// the chart has the half thumb width (--hist-pad) as inset, so the bar for x sits above the thumb at x.
// `extra` = one more bar in the right inset (fee "100+"). Plain spans, no chart package (ADR-0002).
function renderBars(el, { min, max, bin, lo, hi, counts, extra = null }) {
  const span = max - min, top = Math.max(1, ...counts, extra ?? 0);
  // Idea 0034: the track between the handles in the accent colour; the min handle lies on top once it is in
  // the right half, so two handles at the same end can still be pulled apart.
  const track = el.parentElement;
  track.style.setProperty('--lo', `${(lo - min) / span * 100}%`);
  track.style.setProperty('--hi', `${(Math.min(hi, max) - min) / span * 100}%`);
  track.querySelector('input').classList.toggle('top', lo > (min + max) / 2);
  const bar = (n, on, left, width) => `<i class="${on ? 'on' : ''}" style="left:${left};width:calc(${width} - 1px);height:${n / top * 100}%"></i>`;
  el.innerHTML = counts.map((n, i) => {
    const from = min + i * bin, w = Math.min(bin, max - from);
    return bar(n, (hi >= max || from <= hi) && (lo <= min || from + bin > lo), `${(i * bin / span) * 100}%`, `${w / span * 100}%`);
  }).join('') + (extra == null ? '' : bar(extra, hi >= max, '100%', 'var(--hist-pad)'));
}

// Idea 0028: fee classes of 5 € from feeMin, last bar "100+"; races without a fee are not counted.
// Idea 0029: car-time classes of 10 min from 15 min; by bike counts in the first class, no time = not counted.
// Both count the races of the year that pass every other filter.
function renderSliders(hits) {
  const fee = new Array((FEE_ANY - feeMin) / FEE_BIN + 1).fill(0);
  const travel = new Array(Math.ceil((travelAny - TRAVEL_MIN) / TRAVEL_BIN)).fill(0);
  for (const r of rows) {
    if (r.year !== state.year) continue;
    if (r.cost != null && matches(r, 'fee')) fee[Math.min(fee.length - 1, Math.max(0, Math.floor((r.cost.min - feeMin) / FEE_BIN)))]++;
    const m = r.travel?.bike ? TRAVEL_MIN : tmin(r);
    if (m != null && matches(r, 'travel')) travel[Math.min(travel.length - 1, Math.max(0, Math.floor((m - TRAVEL_MIN) / TRAVEL_BIN)))]++;
  }
  renderBars($('#fee-hist'), { min: feeMin, max: FEE_ANY, bin: FEE_BIN, lo: Math.max(state.minFee, feeMin), hi: state.maxFee,
    counts: fee.slice(0, -1), extra: fee.at(-1) });
  renderBars($('#travel-hist'), { min: TRAVEL_MIN, max: travelAny, bin: TRAVEL_BIN, lo: Math.max(state.minTravel, TRAVEL_MIN),
    hi: state.maxTravel, counts: travel });
  $('#fee-out').textContent = rangeLabel('fee', hits);
  $('#travel-out').textContent = rangeLabel('travel', hits);
}

// ---- Idea 0027: the list as a table (column sort + column filters on top of the toolbar filters) ----
const STATUSES = ['confirmed', 'tentative', 'unverified', 'cancelled'];
const DIST_RANK = { sprint: 0, short: 1, middle: 2 };
const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const TABLE_KEY = {
  date: (r) => r.edition.date, name: (r) => r.name, location: (r) => r.location,
  dist: (r) => { const k = Object.keys(r.distances).map((x) => DIST_RANK[x]).filter((x) => x != null); return k.length ? Math.min(...k) : null; },
  swim: (r) => (r.swim_type ? swimLabel(r.swim_type) : null),
  fee: (r) => r.cost?.min, travel: (r) => (r.travel?.bike ? -1 : tmin(r)), // ADR-0022: by bike first; idea 0026: active mode
  status: (r) => statusLabel(r.edition.status),
};
// Empty values last in both directions; ties by date.
function tableOrder(list) {
  const key = TABLE_KEY[state.tsort ?? 'date'], dir = state.tdir === 'desc' ? -1 : 1;
  const cmp = (x, y) => (typeof x === 'string' ? x.localeCompare(y, locale()) : x - y);
  return [...list].sort((a, b) => {
    const x = key(a), y = key(b);
    if (x == null || y == null) return x == null && y == null ? byDate(a, b) : x == null ? 1 : -1;
    return dir * cmp(x, y) || byDate(a, b);
  });
}
// Column filters; fee/travel "max" keep unknown values visible like the toolbar (idea 0012), by bike
// passes every travel value. Idea 0037: the travel filter is in km (the column sorts by minutes). "Date TBA" rows have no month and no status this year.
function tableMatch(r, undated = false) {
  const f = state.tf;
  return (!f.date || (!undated && +r.edition.date.slice(5, 7) === +f.date))
    && (!f.name || norm(r.name).includes(norm(f.name)))
    && (!f.location || norm(r.location).includes(norm(f.location)))
    && (!f.dist || f.dist.split(',').some((k) => k in r.distances)) // idea 0046: OR within the column
    && (!f.swim || r.swim_type === f.swim)
    && (!f.fee || r.cost == null || r.cost.min <= +f.fee)
    && (!f.travel || r.travel?.bike || r.travel?.km == null || r.travel.km <= +f.travel)
    && (!f.status || (!undated && f.status.split(',').includes(r.edition.status)));
}
function fillTable(list) {
  const undated = (state.year == null ? [] : tbaRows(events, state.year).filter((r) => matches(r) && tableMatch(r, true)))
    .sort((a, b) => a.name.localeCompare(b.name, locale()));
  app.querySelector('#rtable tbody').innerHTML = renderTableRows(tableOrder(list.filter((r) => tableMatch(r))), undated);
  app.querySelector('#tclear').hidden = !Object.keys(state.tf).length;
}
// The head and filter row are rebuilt only when sort, year, language or the offered choices change,
// so a filter input keeps focus and cursor while typing.
function renderTableView(list) {
  const year = rows.filter((r) => r.year === state.year);
  const occurring = (get, order) => order.filter((k) => year.some((r) => get(r).includes(k)));
  const choices = { dist: occurring((r) => Object.keys(r.distances), CLASSES), swim: occurring((r) => [r.swim_type], SWIMS),
    status: occurring((r) => [r.edition.status], STATUSES) };
  const key = JSON.stringify([getLang(), state.year, state.tsort, state.tdir, choices]);
  if (!app.querySelector('#rtable') || app.dataset.tkey !== key) {
    app.innerHTML = renderLayoutSwitch('table') + renderTableShell({ year: state.year, tsort: state.tsort, tdir: state.tdir, filters: state.tf, choices });
    app.dataset.tkey = key;
  }
  fillTable(list);
}

const tba = () => (state.year == null ? [] : ordered(tbaRows(events, state.year).filter(matches)));

// Map tab (ADR-0021): Leaflet in src/map.js, loaded on first use. Filter changes only swap the pins,
// so zoom and position stay. If the module cannot be loaded, the static view of ADR-0018 is shown.
const MAP_IMG = `${import.meta.env.BASE_URL}map-nrw.jpg`;
let mapMod = null, mapLoading = null, mapFailed = false;
const loadMap = () => (mapLoading ??= import('./map.js')
  .then((m) => { mapMod = m; })
  .catch((err) => { console.warn('Map library unavailable, showing the static map', err); mapFailed = true; })
  .then(() => { if (state.view === 'map') render(); }));

function renderMapView(list) {
  if (mapFailed) { app.innerHTML = renderMap(list, MAP_IMG); return; }
  let box = app.querySelector('#lmap');
  // Idea 0024: the layer switches live in the Leaflet map; the static fallback ignores drive/rings.
  const layers = mapMod ? { drive: state.drive, rings: state.rings, mode: state.mode } : {};
  if (!box) { app.innerHTML = renderMapShell(list.length, layers); box = app.querySelector('#lmap'); }
  else app.querySelector('.legends').innerHTML = renderMapLegend(list.length, layers);
  if (mapMod) mapMod.show(box, list, open, MAP_IMG, { t, esc, fmtDate, driveShape, regionBadge },
    { ...layers, onToggle: (k, on) => { state[k] = on; render(); } }); else loadMap();
}

// Idea 0039: a filter change must not move the page. #app is at least as tall as the viewport below the
// toolbar (style.css), so a shorter result never makes the browser clamp scrollY and pull the sticky toolbar
// down. If the toolbar was stuck at the top, the results start again right below it; else scrollY stays.
function keepPlace(update) {
  const stuckAt = () => app.offsetTop - $('.toolbar').offsetHeight; // scrollY at which the toolbar starts to stick
  const stuck = scrollY >= stuckAt() - 1;
  update();
  if (stuck) window.scrollTo({ top: stuckAt(), behavior: 'instant' });
}
const refilter = () => keepPlace(render);

// Idea 0026: the slider's right end follows the mode; labels and handles follow too.
function setSliderEnd() {
  travelAny = anyFor[state.mode];
  $('#travel').max = $('#travel-min').max = travelAny;
}
function render() {
  setTravel(state.mode, transitRef);
  const transit = state.mode === 'transit';
  $('#travel-label').textContent = t(transit ? 'filter.transit' : 'filter.travel');
  $('#travel-min').setAttribute('aria-label', t(transit ? 'filter.transitMinAria' : 'filter.travelMinAria'));
  $('#travel').setAttribute('aria-label', t(transit ? 'filter.transitMaxAria' : 'filter.travelMaxAria'));
  document.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === state.mode));
  const list = filtered();
  renderSliders(list.length);
  if (state.view !== 'map') mapMod?.destroy(); // map.remove() before its container goes away
  if (state.view === 'map') renderMapView(list);
  else if (state.view === 'list' && state.layout === 'table') renderTableView(list);
  else app.innerHTML = state.view === 'list' ? renderLayoutSwitch('cards') + renderList(ordered(list), tba(), state.sort !== 'date')
    : renderCalendar(list, state.year);
  document.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-selected', b.dataset.view === state.view));
  $('#sort-field').hidden = state.view !== 'list' || state.layout === 'table'; // idea 0017: list only; the table sorts by its heads (0027)
  document.querySelectorAll('[data-year]').forEach((b) => b.setAttribute('aria-selected', +b.dataset.year === state.year));
  // Idea 0014: the mobile "Filters" button counts every active filter separately.
  const n = state.classes.size + state.swims.size + (state.newOnly ? 1 : 0) + (state.bookable ? 1 : 0) + (travelLo() || travelHi() ? 1 : 0)
    + (feeLo() || feeHi() ? 1 : 0) + (state.q.trim() ? 1 : 0);
  $('#filters-toggle').textContent = n ? t('filters.toggleN', { n }) : t('filters.toggle');
  writeUrl();
}

function countdown() {
  const today = todayIso();
  // idea 0006: a cancelled race (ADR-0016) is never "next up"; idea 0040: with the chip on, a sold-out one neither
  const next = rows.filter((r) => r.edition.date >= today && r.edition.status !== 'cancelled' && (!state.bookable || bookable(r))).sort((a, b) => a.edition.date.localeCompare(b.edition.date))[0];
  $('#countdown').textContent = next
    ? t('countdown.next', { name: next.name, location: next.location, date: fmtDate(next.edition.date), n: Math.round((parseDate(next.edition.date) - parseDate(today)) / 864e5) })
    : t('countdown.over');
}

// Opens a race of the selected year, or last year's details for a "Date TBA" race (idea 0005).
function open(id) {
  const r = rows.find((x) => x.id === id && x.year === state.year);
  const prev = r ? null : tba().find((x) => x.id === id);
  if (!r && !prev) return false;
  dlg.innerHTML = r ? renderDetail(r) : renderDetail(prev, state.year);
  if (!dlg.open) dlg.showModal();
  state.race = id; writeUrl();
  return true;
}

// Idea 0027: Cards | Table switch, sortable heads, column filters, Enter on a row.
app.addEventListener('click', (e) => {
  const lay = e.target.closest('[data-layout]');
  if (lay) { state.layout = lay.dataset.layout; render(); app.querySelector(`[data-layout="${state.layout}"]`)?.focus(); return; }
  const head = e.target.closest('[data-tsort]');
  if (head) {
    const k = head.dataset.tsort;
    if (state.tsort !== k) { state.tsort = k; state.tdir = 'asc'; } else if (state.tdir === 'asc') state.tdir = 'desc'; else state.tsort = null;
    render(); app.querySelector(`[data-tsort="${k}"]`)?.focus(); return;
  }
  const pc = e.target.closest('[data-pclear]'); // idea 0046: "Clear" inside a picker
  if (pc) { app.querySelectorAll(`input[data-fm="${pc.dataset.pclear}"]`).forEach((b) => { b.checked = false; }); onPick(pc.dataset.pclear); return; }
  if (e.target.closest('#tclear')) { state.tf = {}; app.dataset.tkey = ''; refilter(); return; } // rebuild: empty the inputs
});
// Idea 0046: a checkbox of a picker; the panel stays open, the button shows the choice.
function onPick(k) {
  const boxes = [...app.querySelectorAll(`input[data-fm="${k}"]`)], on = boxes.filter((b) => b.checked);
  if (on.length) state.tf[k] = on.map((b) => b.value).join(','); else delete state.tf[k];
  app.querySelector(`[data-pick="${k}"]`).textContent = pickLabel(on.map((b) => b.parentElement.textContent.trim()));
  keepPlace(() => fillTable(filtered())); writeUrl();
}
const onTableFilter = (e) => {
  if (e.target.dataset?.fm) { onPick(e.target.dataset.fm); return; }
  const k = e.target.dataset?.f;
  if (!k) return;
  const v = e.target.value.trim();
  if (v) state.tf[k] = v; else delete state.tf[k];
  keepPlace(() => fillTable(filtered())); writeUrl(); // idea 0039
};
app.addEventListener('input', onTableFilter);
// Idea 0046: place an opened picker panel under its button, inside the viewport (popover = top layer, so the
// table frame cannot clip it); aria-expanded follows. `toggle` does not bubble, so listen while capturing.
function placePanel(panel) {
  const btn = app.querySelector(`[popovertarget="${panel.id}"]`);
  if (!btn) return;
  const b = btn.getBoundingClientRect(), p = panel.getBoundingClientRect();
  const left = Math.max(8, Math.min(b.left, innerWidth - p.width - 8));
  const top = b.bottom + 4 + p.height <= innerHeight - 8 ? b.bottom + 4 : Math.max(8, b.top - 4 - p.height);
  Object.assign(panel.style, { left: `${left}px`, top: `${top}px` });
}
app.addEventListener('toggle', (e) => {
  if (!e.target.classList?.contains('tpanel')) return;
  const open = e.newState === 'open';
  app.querySelector(`[popovertarget="${e.target.id}"]`)?.setAttribute('aria-expanded', open);
  if (open) placePanel(e.target);
}, true);
// The panel is fixed and the button moves with the page (also when filtering scrolls to the results, 0039):
// the open panel follows it.
const followPanels = () => app.querySelectorAll('.tpanel:popover-open').forEach(placePanel);
addEventListener('scroll', followPanels, { passive: true });
app.addEventListener('scroll', followPanels, { passive: true, capture: true }); // the table frame scrolls on phones
app.addEventListener('keydown', (e) => {
  const row = e.target.closest?.('tr[data-id], tr[data-tba]');
  if (row && e.key === 'Enter' && e.target === row) { e.preventDefault(); row.click(); }
});

app.addEventListener('click', (e) => {
  const card = e.target.closest('[data-tba]'); // "Date TBA" card: last year's details (idea 0005)
  if (card) return open(card.dataset.tba);
  const hit = e.target.closest('[data-id]');
  if (hit) return open(hit.dataset.id);
  const day = e.target.closest('[data-day]');
  if (!day) return;
  const list = filtered().filter((r) => r.edition.date === day.dataset.day);
  if (list.length === 1) return open(list[0].id);
  dlg.innerHTML = renderDay(day.dataset.day, list);
  dlg.showModal();
  state.race = null; writeUrl();
});
dlg.addEventListener('close', () => { state.race = null; writeUrl(); });
dlg.addEventListener('click', (e) => {
  if (e.target === dlg) return dlg.close();
  const hit = e.target.closest('[data-id]');
  if (hit) open(hit.dataset.id);
});

document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => {
  state.view = b.dataset.view; stored('view', state.view); render();
}));
document.querySelectorAll('[data-swim]').forEach((b) => b.addEventListener('click', () => {
  const k = b.dataset.swim; state.swims.has(k) ? state.swims.delete(k) : state.swims.add(k);
  b.setAttribute('aria-pressed', state.swims.has(k)); refilter();
}));
document.querySelectorAll('[data-class]').forEach((b) => b.addEventListener('click', () => {
  const k = b.dataset.class; state.classes.has(k) ? state.classes.delete(k) : state.classes.add(k);
  b.setAttribute('aria-pressed', state.classes.has(k)); refilter();
}));
$('#bookable').addEventListener('click', (e) => {
  state.bookable = !state.bookable; e.currentTarget.setAttribute('aria-pressed', state.bookable); countdown(); refilter();
});
$('#new-only').addEventListener('click', (e) => {
  state.newOnly = !state.newOnly; e.currentTarget.setAttribute('aria-pressed', state.newOnly); refilter();
});
// Idea 0026: travel mode switch. Bounds that were "not set" stay so; set bounds snap to the new right end.
document.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => {
  if (b.dataset.mode === state.mode) return;
  const loFree = !travelLo(), hiFree = !travelHi();
  state.mode = b.dataset.mode;
  setSliderEnd();
  state.maxTravel = hiFree ? travelAny : Math.min(state.maxTravel, travelAny);
  state.minTravel = loFree ? TRAVEL_MIN : Math.min(state.minTravel, state.maxTravel);
  $('#travel').value = state.maxTravel; $('#travel-min').value = Math.max(state.minTravel, TRAVEL_MIN);
  refilter();
}));
// Idea 0034: min and max handle; they cannot pass each other (min <= max, equal allowed).
for (const [lo, hi, kLo, kHi] of [['#fee-min', '#fee', 'minFee', 'maxFee'], ['#travel-min', '#travel', 'minTravel', 'maxTravel']]) {
  $(lo).addEventListener('input', (e) => { e.target.value = state[kLo] = Math.min(+e.target.value, +$(hi).value); refilter(); });
  $(hi).addEventListener('input', (e) => { e.target.value = state[kHi] = Math.max(+e.target.value, +$(lo).value); refilter(); });
}
// Ideas 0028/0029: arrows move one step (native), Page Up / Page Down 5 € and 10 min (both handles, idea 0034).
for (const [id, jump] of [['#fee', FEE_BIN], ['#fee-min', FEE_BIN], ['#travel', TRAVEL_BIN], ['#travel-min', TRAVEL_BIN]]) $(id).addEventListener('keydown', (e) => {
  if (e.key !== 'PageUp' && e.key !== 'PageDown') return;
  e.preventDefault();
  const el = e.currentTarget, v = Math.min(+el.max, Math.max(+el.min, +el.value + (e.key === 'PageUp' ? jump : -jump)));
  if (v !== +el.value) { el.value = v; el.dispatchEvent(new Event('input')); }
});
// Idea 0014: on narrow screens the filter row folds away; the state is not stored.
$('#filters-toggle').addEventListener('click', (e) => {
  const open = $('.toolbar').classList.toggle('open');
  e.currentTarget.setAttribute('aria-expanded', open);
});
$('#sort').addEventListener('change', (e) => { state.sort = SORTS.includes(e.target.value) ? e.target.value : 'date'; refilter(); });
$('#q').addEventListener('input', (e) => { state.q = e.target.value; refilter(); });
function switchLang(l) {
  setLang(l); state.langInUrl = true;
  mapMod?.relabel(); // zoom button titles are set when the map is created; the view is kept
  applyStatic(); if (rows.length) { countdown(); render(); } else writeUrl();
  if (dlg.open && state.race) open(state.race); // re-render an open race in the new language
}
$('#lang-select').addEventListener('change', (e) => switchLang(e.target.value));
// Idea 0035: on phones the dropdown shows only the flag (room in the first toolbar line); the code stays in
// each option's aria-label for screen readers.
{
  const narrow = matchMedia('(max-width: 520px)');
  const label = () => $('#lang-select').querySelectorAll('option').forEach((o) => {
    o.textContent = narrow.matches ? o.dataset.flag : `${o.dataset.flag} ${o.value.toUpperCase()}`;
    o.setAttribute('aria-label', o.value.toUpperCase());
  });
  narrow.addEventListener('change', label); label();
}
$('#theme').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next; stored('theme', next);
});

// Idea 0027: the table head sticks below the sticky toolbar, whose height depends on the language.
new ResizeObserver(([e]) => document.documentElement.style.setProperty('--tb-h', `${Math.ceil(e.target.offsetHeight)}px`))
  .observe($('.toolbar'));

function setSpeed(v) {
  const hero = $('#hero');
  hero.classList.toggle('paused', v === 0);
  // Idea 0021: change only the tempo; updatePlaybackRate keeps each animation at its current position
  // (changing the duration made runners, waves and clouds jump). Reduced motion = no animations here.
  if (v > 0) for (const a of hero.getAnimations({ subtree: true })) a.updatePlaybackRate(v);
  $('#speed-out').textContent = v === 0 ? t('hero.off') : `${v}×`;
}
$('#speed').addEventListener('input', (e) => { const v = +e.target.value; setSpeed(v); stored('speed', v); });

try {
  const sp = parseFloat(stored('speed'));
  if (!Number.isNaN(sp)) { $('#speed').value = sp; setSpeed(sp); }
  const theme = stored('theme');
  if (theme) document.documentElement.dataset.theme = theme;
  state.view = ['calendar', 'map'].includes(stored('view')) ? stored('view') : 'list';
  applyStatic();
  const loaded = await loadEvents();
  researched = loaded.researched;
  events = loaded.events;
  // ADR-0019: "new" = changed in the latest re-check (the "Dates last checked" date).
  rows = flatten(events).map((r) => ({ ...r, isNew: !!researched && r.edition.changed === researched }));
  $('#new-only').hidden = !rows.some((r) => r.isNew);
  const fees = events.map((e) => e.cost?.min).filter((v) => v != null);
  if (fees.length) feeMin = Math.min(FEE_ANY - FEE_BIN, Math.floor(Math.min(...fees) / FEE_BIN) * FEE_BIN);
  $('#fee').min = $('#fee-min').min = feeMin;
  // Idea 0029/0026: right end = longest time of each mode over all years, rounded up to 30 min.
  for (const [k, get] of [['car', (e) => e.travel?.minutes], ['transit', (e) => e.transit?.minutes]]) {
    const mins = events.map(get).filter((v) => v != null);
    if (mins.length) anyFor[k] = Math.max(TRAVEL_MIN + 30, Math.ceil(Math.max(...mins) / 30) * 30);
  }
  transitRef = loaded.transitReference;
  setSliderEnd(); state.maxTravel = Math.min(state.maxTravel, travelAny);
  if (researched) $('#checked').hidden = false;
  const years = [...new Set(rows.map((r) => r.year))].sort();
  const upcoming = rows.filter((r) => r.edition.date >= todayIso()).map((r) => r.year).sort()[0];
  state.year = defaultYear = upcoming ?? years.at(-1);
  const race = readUrl(years); // URL view wins over the stored one
  applyStatic();
  $('#years').innerHTML = years.map((y) => `<button role="tab" data-year="${y}">${y}</button>`).join('');
  document.querySelectorAll('[data-year]').forEach((b) => b.addEventListener('click', () => {
    state.year = +b.dataset.year; refilter();
  }));
  countdown(); render();
  if (race) open(race); // unknown ids are ignored
} catch (err) {
  console.error(err);
  app.innerHTML = `<p class="empty">${esc(t('load.error'))}</p>`;
}
