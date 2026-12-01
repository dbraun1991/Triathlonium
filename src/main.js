import './style.css';
import { loadEvents, flatten, tbaRows } from './data.js';
import { renderList, renderCalendar, renderMap, renderMapShell, renderMapLegend, renderDetail, renderDay } from './views.js';
import { todayIso, parseDate, fmtDate, esc } from './util.js';
import { t, setLang, getLang, LANGS } from './i18n.js';

const $ = (s) => document.querySelector(s);
const app = $('#app'), dlg = $('#detail');
const FEE_ANY = 100, FEE_BIN = 5;
const state = { view: 'list', year: null, classes: new Set(), swims: new Set(), maxTravel: 240, maxFee: FEE_ANY, q: '', newOnly: false, race: null, sort: 'date', langInUrl: false };
let rows = [], events = [], defaultYear = null, researched = null;
// Idea 0028: fee slider in whole euros from the cheapest known fee (rounded down to 5 €) to 100 € = any.
let feeMin = 25;

// Idea 0016: view, year, filters and the open race live in the query string (shareable link).
// Only values that differ from the default are written; replaceState adds no history entries.
const CLASSES = ['sprint', 'short', 'middle'], SWIMS = ['pool', 'open-water'], VIEWS = ['list', 'calendar', 'map'], SORTS = ['date', 'fee', 'travel'];
const travelLabel = (v) => (v >= 240 ? t('filter.any') : t('filter.travelMax', { h: v / 60 | 0, mm: String(v % 60).padStart(2, '0') }));
const feeLabel = (v, c) => (v >= FEE_ANY ? t('filter.any') : c === 1 ? t('filter.feeHitsOne', { n: v }) : t('filter.feeHits', { n: v, c }));

// ADR-0020: language from ?lang=, else the browser language; never stored. Static texts in
// index.html carry data-i18n (text), data-i18n-aria, -title and -placeholder.
function applyStatic() {
  document.documentElement.lang = getLang();
  document.title = t('doc.title');
  for (const [attr, set] of [['i18n', (e, s) => { e.textContent = s; }], ['i18nAria', (e, s) => e.setAttribute('aria-label', s)],
    ['i18nTitle', (e, s) => e.setAttribute('title', s)], ['i18nPlaceholder', (e, s) => e.setAttribute('placeholder', s)]])
    document.querySelectorAll(`[data-${attr.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}]`).forEach((e) => set(e, t(e.dataset[attr])));
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-selected', b.dataset.lang === getLang()));
  $('#lang-select').value = getLang();
  $('#travel-out').textContent = travelLabel(state.maxTravel);
  $('#fee-out').textContent = feeLabel(state.maxFee, 0); // render() adds the hit count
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
  if (state.maxTravel < 240) p.push(['travel', state.maxTravel]);
  if (state.maxFee < FEE_ANY) p.push(['fee', state.maxFee]);
  if (state.q) p.push(['q', state.q]);
  if (state.newOnly) p.push(['new', 1]);
  if (state.sort !== 'date') p.push(['sort', state.sort]);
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
  const tr = slider(u.get('travel'), 30, 240, 15); if (tr != null) state.maxTravel = tr;
  // idea 0028: whole euros; >= 100 = any, below the left end = left end (old links like fee=40 still work)
  if (/^\d+$/.test(u.get('fee') ?? '')) state.maxFee = Math.min(FEE_ANY, Math.max(feeMin, +u.get('fee')));
  state.q = u.get('q') ?? '';
  state.newOnly = u.get('new') === '1' && !$('#new-only').hidden;
  if (SORTS.includes(u.get('sort'))) state.sort = u.get('sort');
  $('#sort').value = state.sort;
  document.querySelectorAll('[data-class]').forEach((b) => b.setAttribute('aria-pressed', state.classes.has(b.dataset.class)));
  document.querySelectorAll('[data-swim]').forEach((b) => b.setAttribute('aria-pressed', state.swims.has(b.dataset.swim)));
  $('#new-only').setAttribute('aria-pressed', state.newOnly);
  $('#travel').value = state.maxTravel; $('#travel-out').textContent = travelLabel(state.maxTravel);
  $('#fee').value = state.maxFee;
  $('#q').value = state.q;
  return u.get('race');
}

const stored = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };

// Every filter except the year; also applied to the "Date TBA" group (idea 0003).
// skipFee: all filters but the fee one, for the fee bar chart (idea 0028).
function matches(r, skipFee = false) {
  const q = state.q.trim().toLowerCase();
  return (!state.classes.size || Object.keys(r.distances).some((k) => state.classes.has(k))) &&
    (!state.swims.size || state.swims.has(r.swim_type)) &&
    (state.maxTravel >= 240 || r.travel?.bike || r.travel?.minutes == null || r.travel.minutes <= state.maxTravel) && // ADR-0022: car minutes; by bike passes
    // idea 0012: cheapest start only (cost.min); unknown fee stays visible
    (skipFee || state.maxFee >= FEE_ANY || r.cost == null || r.cost.min <= state.maxFee) &&
    (!q || `${r.name} ${r.location}`.toLowerCase().includes(q)) &&
    (!state.newOnly || r.isNew); // ADR-0019; TBA rows never are, so they drop out
}

function filtered() {
  return rows.filter((r) => r.year === state.year && matches(r))
    .sort((a, b) => a.edition.date.localeCompare(b.edition.date));
}

// Idea 0017: list order. Fee = cost.min, Travel = travel.minutes, ascending; missing values last;
// ties and the missing ones by date.
// ADR-0022: travel = car minutes; venues by bike come first.
const SORT_KEY = { fee: (r) => r.cost?.min, travel: (r) => (r.travel?.bike ? -1 : r.travel?.minutes) };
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

// Idea 0028: bar chart over the fee slider, 5 € classes from feeMin, last bar "100+". Counts the races
// of the year that pass every other filter; races without a fee are not counted. Bars up to the value
// are coloured. Plain spans, no chart package (ADR-0002).
function renderFee(hits) {
  const span = FEE_ANY - feeMin, bins = new Array(span / FEE_BIN + 1).fill(0);
  for (const r of rows) if (r.year === state.year && r.cost != null && matches(r, true))
    bins[Math.min(bins.length - 1, Math.max(0, Math.floor((r.cost.min - feeMin) / FEE_BIN)))]++;
  const top = Math.max(1, ...bins);
  $('#fee-hist').innerHTML = bins.map((n, i) => {
    const from = feeMin + i * FEE_BIN, last = i === bins.length - 1;
    const on = last ? state.maxFee >= FEE_ANY : from <= state.maxFee;
    const left = last ? '100%' : `${(i * FEE_BIN / span) * 100}%`, width = last ? 'var(--fee-pad)' : `${FEE_BIN / span * 100}%`;
    return `<i class="${on ? 'on' : ''}" style="left:${left};width:calc(${width} - 1px);height:${n / top * 100}%"></i>`;
  }).join('');
  $('#fee-out').textContent = feeLabel(state.maxFee, hits);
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
  if (!box) { app.innerHTML = renderMapShell(list.length); box = app.querySelector('#lmap'); }
  else app.querySelector('.map-legend').outerHTML = renderMapLegend(list.length);
  if (mapMod) mapMod.show(box, list, open, MAP_IMG, { t, esc, fmtDate }); else loadMap();
}

function render() {
  const list = filtered();
  renderFee(list.length);
  if (state.view !== 'map') mapMod?.destroy(); // map.remove() before its container goes away
  if (state.view === 'map') renderMapView(list);
  else app.innerHTML = state.view === 'list' ? renderList(ordered(list), tba(), state.sort !== 'date')
    : renderCalendar(list, state.year);
  document.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-selected', b.dataset.view === state.view));
  $('#sort-field').hidden = state.view !== 'list'; // idea 0017: list only
  document.querySelectorAll('[data-year]').forEach((b) => b.setAttribute('aria-selected', +b.dataset.year === state.year));
  // Idea 0014: the mobile "Filters" button counts every active filter separately.
  const n = state.classes.size + state.swims.size + (state.newOnly ? 1 : 0) + (state.maxTravel < 240 ? 1 : 0)
    + (state.maxFee < FEE_ANY ? 1 : 0) + (state.q.trim() ? 1 : 0);
  $('#filters-toggle').textContent = n ? t('filters.toggleN', { n }) : t('filters.toggle');
  writeUrl();
}

function countdown() {
  const today = todayIso();
  // idea 0006: a cancelled race (ADR-0016) is never "next up"
  const next = rows.filter((r) => r.edition.date >= today && r.edition.status !== 'cancelled').sort((a, b) => a.edition.date.localeCompare(b.edition.date))[0];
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
  b.setAttribute('aria-pressed', state.swims.has(k)); render();
}));
document.querySelectorAll('[data-class]').forEach((b) => b.addEventListener('click', () => {
  const k = b.dataset.class; state.classes.has(k) ? state.classes.delete(k) : state.classes.add(k);
  b.setAttribute('aria-pressed', state.classes.has(k)); render();
}));
$('#travel').addEventListener('input', (e) => {
  state.maxTravel = +e.target.value;
  $('#travel-out').textContent = travelLabel(state.maxTravel);
  render();
});
$('#new-only').addEventListener('click', (e) => {
  state.newOnly = !state.newOnly; e.currentTarget.setAttribute('aria-pressed', state.newOnly); render();
});
$('#fee').addEventListener('input', (e) => { state.maxFee = +e.target.value; render(); });
// Idea 0028: arrows move 1 € (native step), Page Up / Page Down 5 €.
$('#fee').addEventListener('keydown', (e) => {
  if (e.key !== 'PageUp' && e.key !== 'PageDown') return;
  e.preventDefault();
  const el = e.currentTarget, v = Math.min(FEE_ANY, Math.max(feeMin, +el.value + (e.key === 'PageUp' ? FEE_BIN : -FEE_BIN)));
  if (v !== +el.value) { el.value = v; el.dispatchEvent(new Event('input')); }
});
// Idea 0014: on narrow screens the filter row folds away; the state is not stored.
$('#filters-toggle').addEventListener('click', (e) => {
  const open = $('.toolbar').classList.toggle('open');
  e.currentTarget.setAttribute('aria-expanded', open);
});
$('#sort').addEventListener('change', (e) => { state.sort = SORTS.includes(e.target.value) ? e.target.value : 'date'; render(); });
$('#q').addEventListener('input', (e) => { state.q = e.target.value; render(); });
function switchLang(l) {
  setLang(l); state.langInUrl = true;
  mapMod?.relabel(); // zoom button titles are set when the map is created; the view is kept
  applyStatic(); if (rows.length) { countdown(); render(); } else writeUrl();
  if (dlg.open && state.race) open(state.race); // re-render an open race in the new language
}
document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => switchLang(b.dataset.lang)));
$('#lang-select').addEventListener('change', (e) => switchLang(e.target.value));
$('#theme').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next; stored('theme', next);
});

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
  $('#fee').min = feeMin;
  if (researched) $('#checked').hidden = false;
  const years = [...new Set(rows.map((r) => r.year))].sort();
  const upcoming = rows.filter((r) => r.edition.date >= todayIso()).map((r) => r.year).sort()[0];
  state.year = defaultYear = upcoming ?? years.at(-1);
  const race = readUrl(years); // URL view wins over the stored one
  applyStatic();
  $('#years').innerHTML = years.map((y) => `<button role="tab" data-year="${y}">${y}</button>`).join('');
  document.querySelectorAll('[data-year]').forEach((b) => b.addEventListener('click', () => {
    state.year = +b.dataset.year; render();
  }));
  countdown(); render();
  if (race) open(race); // unknown ids are ignored
} catch (err) {
  console.error(err);
  app.innerHTML = `<p class="empty">${esc(t('load.error'))}</p>`;
}
