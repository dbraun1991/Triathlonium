import './style.css';
import { loadEvents, flatten, tbaRows } from './data.js';
import { renderList, renderCalendar, renderMap, renderDetail, renderDay } from './views.js';
import { todayIso, parseDate, fmtDate, esc } from './util.js';

const $ = (s) => document.querySelector(s);
const app = $('#app'), dlg = $('#detail');
const state = { view: 'list', year: null, classes: new Set(), swims: new Set(), maxTravel: 240, maxFee: 150, q: '', newOnly: false };
let rows = [], events = [];

const stored = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };

// Every filter except the year; also applied to the "Date TBA" group (idea 0003).
function matches(r) {
  const q = state.q.trim().toLowerCase();
  return (!state.classes.size || Object.keys(r.distances).some((k) => state.classes.has(k))) &&
    (!state.swims.size || state.swims.has(r.swim_type)) &&
    (state.maxTravel >= 240 || r.travel?.minutes == null || r.travel.minutes <= state.maxTravel) &&
    // idea 0012: cheapest start only (cost.min); unknown fee stays visible
    (state.maxFee >= 150 || r.cost == null || r.cost.min <= state.maxFee) &&
    (!q || `${r.name} ${r.location}`.toLowerCase().includes(q)) &&
    (!state.newOnly || r.isNew); // ADR-0019; TBA rows never are, so they drop out
}

function filtered() {
  return rows.filter((r) => r.year === state.year && matches(r))
    .sort((a, b) => a.edition.date.localeCompare(b.edition.date));
}

const tba = () => (state.year == null ? [] : tbaRows(events, state.year).filter(matches)
  .sort((a, b) => a.edition.date.localeCompare(b.edition.date)));

function render() {
  const list = filtered();
  app.innerHTML = state.view === 'list' ? renderList(list, tba())
    : state.view === 'map' ? renderMap(list, `${import.meta.env.BASE_URL}map-nrw.jpg`)
    : renderCalendar(list, state.year);
  document.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-selected', b.dataset.view === state.view));
  document.querySelectorAll('[data-year]').forEach((b) => b.setAttribute('aria-selected', +b.dataset.year === state.year));
  // Idea 0014: the mobile "Filters" button counts every active filter separately.
  const n = state.classes.size + state.swims.size + (state.newOnly ? 1 : 0) + (state.maxTravel < 240 ? 1 : 0)
    + (state.maxFee < 150 ? 1 : 0) + (state.q.trim() ? 1 : 0);
  $('#filters-toggle').textContent = n ? `Filters (${n})` : 'Filters';
}

function countdown() {
  const t = todayIso();
  // idea 0006: a cancelled race (ADR-0016) is never "next up"
  const next = rows.filter((r) => r.edition.date >= t && r.edition.status !== 'cancelled').sort((a, b) => a.edition.date.localeCompare(b.edition.date))[0];
  $('#countdown').textContent = next
    ? `Next up: ${next.name}, ${next.location} — ${fmtDate(next.edition.date)} (${Math.round((parseDate(next.edition.date) - parseDate(t)) / 864e5)} days)`
    : 'Season is over — see you next year.';
}

function open(id) {
  const r = rows.find((x) => x.id === id && x.year === state.year);
  if (!r) return;
  dlg.innerHTML = renderDetail(r);
  dlg.showModal();
}

app.addEventListener('click', (e) => {
  const t = e.target.closest('[data-tba]'); // "Date TBA" card: last year's details (idea 0005)
  if (t) {
    const r = tba().find((x) => x.id === t.dataset.tba);
    if (!r) return;
    dlg.innerHTML = renderDetail(r, state.year);
    return dlg.showModal();
  }
  const hit = e.target.closest('[data-id]');
  if (hit) return open(hit.dataset.id);
  const day = e.target.closest('[data-day]');
  if (!day) return;
  const list = filtered().filter((r) => r.edition.date === day.dataset.day);
  if (list.length === 1) return open(list[0].id);
  dlg.innerHTML = renderDay(day.dataset.day, list);
  dlg.showModal();
});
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
  $('#travel-out').textContent = state.maxTravel >= 240 ? 'any' : `≤ ${state.maxTravel / 60 | 0}:${String(state.maxTravel % 60).padStart(2, '0')} h`;
  render();
});
$('#new-only').addEventListener('click', (e) => {
  state.newOnly = !state.newOnly; e.currentTarget.setAttribute('aria-pressed', state.newOnly); render();
});
$('#fee').addEventListener('input', (e) => {
  state.maxFee = +e.target.value;
  $('#fee-out').textContent = state.maxFee >= 150 ? 'any' : `≤ ${state.maxFee} €`;
  render();
});
// Idea 0014: on narrow screens the filter row folds away; the state is not stored.
$('#filters-toggle').addEventListener('click', (e) => {
  const open = $('.toolbar').classList.toggle('open');
  e.currentTarget.setAttribute('aria-expanded', open);
});
$('#q').addEventListener('input', (e) => { state.q = e.target.value; render(); });
$('#theme').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next; stored('theme', next);
});

function setSpeed(v) {
  const hero = $('#hero');
  hero.classList.toggle('paused', v === 0);
  hero.style.setProperty('--k', v === 0 ? 1 : 1 / v);
  $('#speed-out').textContent = v === 0 ? 'off' : `${v}×`;
}
$('#speed').addEventListener('input', (e) => { const v = +e.target.value; setSpeed(v); stored('speed', v); });

try {
  const sp = parseFloat(stored('speed'));
  if (!Number.isNaN(sp)) { $('#speed').value = sp; setSpeed(sp); }
  const t = stored('theme');
  if (t) document.documentElement.dataset.theme = t;
  state.view = ['calendar', 'map'].includes(stored('view')) ? stored('view') : 'list';
  const loaded = await loadEvents();
  const { researched } = loaded;
  events = loaded.events;
  // ADR-0019: "new" = changed in the latest re-check (the "Dates last checked" date).
  rows = flatten(events).map((r) => ({ ...r, isNew: !!researched && r.edition.changed === researched }));
  $('#new-only').hidden = !rows.some((r) => r.isNew);
  if (researched) {
    $('#checked').innerHTML = esc(`Dates last checked: ${fmtDate(researched, { day: 'numeric', month: 'short', year: 'numeric' })}`);
    $('#checked').hidden = false;
  }
  const years = [...new Set(rows.map((r) => r.year))].sort();
  const upcoming = rows.filter((r) => r.edition.date >= todayIso()).map((r) => r.year).sort()[0];
  state.year = upcoming ?? years.at(-1);
  $('#years').innerHTML = years.map((y) => `<button role="tab" data-year="${y}">${y}</button>`).join('');
  document.querySelectorAll('[data-year]').forEach((b) => b.addEventListener('click', () => {
    state.year = +b.dataset.year; render();
  }));
  countdown(); render();
} catch (err) {
  console.error(err);
  app.innerHTML = '<p class="empty">Could not load race data. Try reloading.</p>';
}
