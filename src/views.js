import { MONTHS, CLASS_LABEL, esc, fmtDate, fmtTravel, fmtCost, parseDate, todayIso } from './util.js';

const badges = (r) => Object.keys(r.distances).map((k) => `<span class="dist d-${k}">${CLASS_LABEL[k]}</span>`).join('');
const SWIM = { pool: '🏊 pool', 'open-water': '🌊 open water' };
const swim = (r) => (r.swim_type ? `<span class="badge s-swim">${SWIM[r.swim_type]}</span>` : '');
const fmt = (r) => (r.format ? `<span class="badge s-format">${esc(r.format)}</span>` : '');
const status = (r) => `<span class="badge s-${esc(r.edition.status)}">${esc(r.edition.status)}</span>`;
// ADR-0016: a cancelled edition stays visible, its date struck through; the badge above says "cancelled".
const cancelled = (r) => r.edition.status === 'cancelled';
const strike = (r, html) => (cancelled(r) ? `<s>${html}</s>` : html);
// ADR-0017: "Sold out" badge; registration hint only while the opening day is still ahead.
const soldOut = (r) => (r.edition.sold_out ? '<span class="badge s-soldout">Sold out</span>' : '');
const regOpens = (r) => (r.edition.registration_opens && r.edition.registration_opens > todayIso()
  ? `<span class="badge s-reg">Registration opens ${esc(fmtDate(r.edition.registration_opens))}</span>` : '');
const reg = (r) => soldOut(r) + regOpens(r);
// ADR-0019: isNew is set in main.js (changed === latest researched).
const fresh = (r) => (r.isNew ? '<span class="badge s-new">New</span>' : '');

/** `tba`: rows of last year's edition for events without a date this year (idea 0003). */
// `flat` (idea 0017, sort by fee/travel): one list without month headings, rows keep the given
// order and each card names its date with the month ("Sun 3 May").
export function renderList(rows, tba = [], flat = false) {
  if (!rows.length && !tba.length) return '<p class="empty">No races match these filters. 🏊💨</p>';
  const today = todayIso();
  const groups = flat ? (rows.length ? [[null, rows]] : []) : [...Map.groupBy(rows, (r) => parseDate(r.edition.date).getMonth())];
  return groups.map(([m, list]) => `
    <section class="month${flat ? ' flat' : ''}">${flat ? '' : `<h2>${MONTHS[m]}</h2>`}
    <div class="cards">${list.map((r) => `
      <button class="card ${r.edition.date < today ? 'past' : ''} ${cancelled(r) ? 'cancelled' : ''}" data-id="${esc(r.id)}">
        <time class="date"><b>${strike(r, parseDate(r.edition.date).getDate())}</b><small>${strike(r, fmtDate(r.edition.date, { weekday: 'short' }))}</small></time>
        <div class="body">
          <h3>${esc(r.name)}</h3>
          <p class="where">${flat ? `${strike(r, fmtDate(r.edition.date))} · ` : ''}${esc(r.location)} · ${fmtTravel(r.travel)} by train</p>
          <p class="tags">${badges(r)}${swim(r)}${fmt(r)}${status(r)}${reg(r)}${fresh(r)}</p>
        </div>
        <span class="price">${fmtCost(r.cost)}</span>
      </button>`).join('')}</div></section>`).join('') + renderTba(tba);
}

// Undated this year: last year's date as a hint, no status badge (idea 0003); a click opens
// last year's details via data-tba (idea 0005).
const renderTba = (tba) => (!tba.length ? '' : `
    <section class="month tba"><h2>Date TBA</h2>
    <div class="cards">${tba.map((r) => `
      <button class="card tba" data-tba="${esc(r.id)}">
        <small class="last-year">Last year: ${esc(fmtDate(r.edition.date))}</small>
        <div class="body">
          <h3>${esc(r.name)}</h3>
          <p class="where">${esc(r.location)} · ${fmtTravel(r.travel)} by train</p>
          <p class="tags">${badges(r)}${swim(r)}${fmt(r)}</p>
        </div>
        <span class="price">${fmtCost(r.cost)}</span>
      </button>`).join('')}</div></section>`);

const pad = (n) => String(n).padStart(2, '0');

/** Full-year overview: 12 mini months; only race days are highlighted. */
export function renderCalendar(rows, year) {
  const byDay = Map.groupBy(rows, (r) => r.edition.date);
  const today = todayIso();
  const months = MONTHS.map((name, m) => {
    const lead = (new Date(year, m, 1).getDay() + 6) % 7; // Monday-first
    const days = new Date(year, m + 1, 0).getDate();
    const cells = [
      ...Array(lead).fill('<i class="yd blank"></i>'),
      ...Array.from({ length: days }, (_, i) => {
        const d = i + 1, key = `${year}-${pad(m + 1)}-${pad(d)}`, evs = byDay.get(key) ?? [];
        const off = evs.length > 0 && evs.every(cancelled); // struck through only if every race that day is cancelled
        const cls = ['yd', (lead + i) % 7 > 4 && 'weekend', key === today && 'today',
          evs.length && `hit d-${Object.keys(evs[0].distances)[0] ?? 'sprint'}`, off && 'cancelled'].filter(Boolean).join(' ');
        return evs.length
          ? `<button class="${cls}" data-day="${key}" title="${esc(evs.map((e) => e.name + (cancelled(e) ? ' (cancelled)' : '') + (e.edition.sold_out ? ' (sold out)' : '') + (e.isNew ? ' (new)' : '')).join(' · '))}">${off ? `<s>${d}</s>` : d}${evs.length > 1 ? `<sup>${evs.length}</sup>` : ''}</button>`
          : `<i class="${cls}">${d}</i>`;
      }),
    ].join('');
    const n = rows.filter((r) => r.edition.date.startsWith(`${year}-${pad(m + 1)}`)).length;
    return `<section class="ymonth"><h3>${name}${n ? ` <small>${n}</small>` : ''}</h3>
      <div class="ygrid">${['M','T','W','T','F','S','S'].map((x) => `<b class="ydow">${x}</b>`).join('')}${cells}</div></section>`;
  }).join('');
  return `<div class="cal-head"><h2>${year}</h2><p>${rows.length} races — click a highlighted day</p></div><div class="year">${months}</div>`;
}

// Map tab (ADR-0018): pre-rendered OSM image, one pin per filtered race at the percent position
// from build-data; pin colour = date status. HOME_PIN is printed by scripts/mkmap.py.
const HOME_PIN = { left: 25.59, top: 50.4 };
const STATUSES = ['confirmed', 'tentative', 'unverified', 'cancelled'];
export function renderMap(rows, img) {
  const pins = rows.filter((r) => r.geo).map((r) => {
    const label = esc(`${r.name}, ${r.location} — ${fmtDate(r.edition.date)} (${r.edition.status})`);
    // Idea 0018: instant label on hover/focus instead of a native title; it folds inwards near
    // the map edges (h: left/right/centre, v: below near the top) so it stays inside the map.
    const h = r.geo.x < 30 ? 'lab-l' : r.geo.x > 70 ? 'lab-r' : '', v = r.geo.y < 25 ? 'lab-b' : '';
    return `<button class="pin ${h} ${v}" data-id="${esc(r.id)}" style="left:${+r.geo.x}%;top:${+r.geo.y}%" aria-label="${label}">`
      + `<span class="dot st-${esc(r.edition.status)}"></span>`
      + `<span class="pin-label" aria-hidden="true"><b>${esc(r.name)}</b>${esc(r.location)} · ${esc(fmtDate(r.edition.date))}</span></button>`;
  }).join('');
  return `<figure class="map">
      <img src="${esc(img)}" alt="Map of North Rhine-Westphalia with one pin per race" width="659" height="651" />
      <span class="home-pin" style="left:${HOME_PIN.left}%;top:${HOME_PIN.top}%" title="Duisburg Hbf — travel times are from here"><b>🏠</b><small>Duisburg</small></span>
      ${pins}
      <figcaption>© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a></figcaption>
    </figure>
    <p class="map-legend">${STATUSES.map((s) => `<span><i class="dot st-${s}"></i>${s}</span>`).join('')}<span>🏠 Duisburg (travel times)</span>${rows.length ? '' : ' — no races match these filters'}</p>`;
}

/** Shown when a day has more than one race. */
export function renderDay(iso, list) {
  return `<form method="dialog"><button class="icon-btn close" aria-label="Close">✕</button></form>
    <h2>${fmtDate(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</h2>
    <div class="day-list">${list.map((r) => `<button class="card" data-id="${esc(r.id)}">
      <div class="body"><h3>${esc(r.name)}</h3><p class="where">${esc(r.location)}</p><p class="tags">${badges(r)}${swim(r)}${fmt(r)}${status(r)}${reg(r)}${fresh(r)}</p></div></button>`).join('')}</div>`;
}

/** `tbaYear`: r is last year's edition of a race with no date in tbaYear yet (idea 0005). */
export function renderDetail(r, tbaYear = null) {
  const d = r.distances;
  const rows = Object.entries(d).map(([k, v]) => `
    <tr><th><span class="dist d-${k}">${CLASS_LABEL[k]}</span></th>
    <td>🏊 ${v.swim_km ?? '?'} km</td><td>🚴 ${v.bike_km ?? '?'} km${v.bike_laps ? ` <small>(${esc(v.bike_laps)} laps)</small>` : ''}</td>
    <td>🏃 ${v.run_km ?? '?'} km${v.run_laps ? ` <small>(${esc(v.run_laps)} laps)</small>` : ''}</td></tr>`).join('');
  const src = r.edition.source_url ? `<a href="${esc(r.edition.source_url)}" target="_blank" rel="noopener">source</a>` : 'no source yet';
  return `
    <form method="dialog"><button class="icon-btn close" aria-label="Close">✕</button></form>
    <h2>${esc(r.name)}</h2>
    <p class="where">${esc(r.location)} · ${tbaYear
      ? esc(`${tbaYear} date not announced yet — last year: ${fmtDate(r.edition.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`) + ` ${fmt(r)}`
      : `${strike(r, fmtDate(r.edition.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))} ${fmt(r)}${status(r)}${reg(r)}${fresh(r)}`} · ${src}</p>
    <table class="dist-table">${rows || '<tr><td>Distances not listed yet.</td></tr>'}</table>
    <dl>
      <dt>From Duisburg</dt><dd>${esc(r.travel?.text ?? '—')}</dd>
      <dt>Entry fee</dt><dd>${fmtCost(r.cost)}</dd>
      ${r.course?.swim ? `<dt>Swim venue</dt><dd>${esc(r.course.swim)}${r.swim_type ? ` — ${SWIM[r.swim_type]}` : ''}</dd>` : ''}
      ${r.course?.bike ? `<dt>Bike course</dt><dd>${esc(r.course.bike)}</dd>` : ''}
      ${r.course?.run ? `<dt>Run course</dt><dd>${esc(r.course.run)}</dd>` : ''}
      ${r.edition.note ? `<dt>Note</dt><dd>${esc(r.edition.note)}</dd>` : ''}
    </dl>
    ${r.url ? `<p><a class="btn" href="${esc(r.url)}" target="_blank" rel="noopener">Organiser website ↗</a></p>` : ''}`;
}
