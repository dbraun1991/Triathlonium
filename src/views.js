import { monthName, classLabel, esc, fmtDate, fmtDrive, fmtCost, fmtKm, parseDate, todayIso, berlinInstant, fmtTime } from './util.js';
import { t } from './i18n.js'; // all UI copy (ADR-0020); data stays as it is

const badges = (r) => Object.keys(r.distances).map((k) => `<span class="dist d-${k}">${esc(classLabel(k))}</span>`).join('');
const SWIM_KEY = { pool: 'swim.pool', 'open-water': 'swim.openWater' };
const swimText = (r) => t(SWIM_KEY[r.swim_type]);
// ADR-0026: the kind of open water next to the type ("🌊 open water · river"); the filter stays pool / open water.
const swimWithWater = (r) => (r.swim_water ? `${swimText(r)} · ${t(`water.${r.swim_water}`)}` : swimText(r));
const swim = (r) => (r.swim_type ? `<span class="badge s-swim">${esc(swimWithWater(r))}</span>` : '');
// Detail: open water without a recognised kind is marked as assumed, so the default stays visible.
const swimDetail = (r) => (r.swim_type === 'open-water' && !r.swim_water ? t('swim.assumed', { type: swimText(r) }) : swimWithWater(r));
const fmt = (r) => (r.format ? `<span class="badge s-format">${esc(r.format)}</span>` : '');
// ADR-0025: races outside NRW get a small region badge after the place: a flag for NL/BE, else the state code;
// the full name as title and aria-label. NRW races have no region.
const REGION_SIGN = { NL: '🇳🇱', BE: '🇧🇪', NI: 'NI', RP: 'RP', HE: 'HE' };
export const regionBadge = (r) => (r.region ? ` <span class="region" role="img" title="${esc(t(`region.${r.region}`))}" aria-label="${esc(t(`region.${r.region}`))}">${esc(REGION_SIGN[r.region] ?? r.region)}</span>` : '');
const statusText = (s) => t(`status.${s}`);
// Idea 0027: the table sorts swim and status by the text it shows.
export const statusLabel = statusText;
export const swimLabel = (k) => t(SWIM_KEY[k]);
const status = (r) => `<span class="badge s-${esc(r.edition.status)}">${esc(statusText(r.edition.status))}</span>`;
// ADR-0016: a cancelled edition stays visible, its date struck through; the badge above says "cancelled".
const cancelled = (r) => r.edition.status === 'cancelled';
const strike = (r, html) => (cancelled(r) ? `<s>${html}</s>` : html);
// ADR-0017: "Sold out" badge; registration hint only while the opening day is still ahead.
const soldOut = (r) => (r.edition.sold_out ? `<span class="badge s-soldout">${esc(t('badge.soldOut'))}</span>` : '');
// ADR-0024: the badge stays date-only, also when the value carries a time.
const regDay = (r) => r.edition.registration_opens?.slice(0, 10);
const regOpens = (r) => (regDay(r) && regDay(r) > todayIso()
  ? `<span class="badge s-reg">${esc(t('badge.regOpens', { date: fmtDate(regDay(r)) }))}</span>` : '');
const reg = (r) => soldOut(r) + regOpens(r);
// Idea 0030 / ADR-0024: "Registration" field, in this order: sold out, opens at date + time (still
// ahead, to the minute), opens on date with time unknown (today or later), open since, unknown.
// Not shown for "Date TBA" (last year's edition) and cancelled races.
const REG_DATE = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' };
function regField(r) {
  const e = r.edition, v = e.registration_opens;
  if (e.sold_out) return { text: t('badge.soldOut') };
  if (!v) return { text: t('reg.unknown'), unknown: true };
  const day = v.slice(0, 10);
  if (v.includes('T')) {
    const at = berlinInstant(v);
    if (at > new Date()) return { text: t('reg.opensAt', { date: fmtDate(day, REG_DATE), time: fmtTime(at) }) };
  } else if (day >= todayIso()) return { text: t('reg.opensDay', { date: fmtDate(day, REG_DATE) }) };
  return { text: t('reg.openSince', { date: fmtDate(day, { day: 'numeric', month: 'short', year: 'numeric' }) }) };
}
const regValue = (f) => (f.unknown ? `<span class="reg-unknown">${esc(f.text)}</span>` : esc(f.text));
const regLine = (r) => {
  if (cancelled(r)) return '';
  const f = regField(r);
  return `<p class="reg-line${f.unknown ? ' reg-unknown' : ''}">${esc(t('reg.line', { value: f.text }))}</p>`;
};
// ADR-0019: isNew is set in main.js (changed === latest researched).
const fresh = (r) => (r.isNew ? `<span class="badge s-new">${esc(t('badge.new'))}</span>` : '');
// ADR-0022 (idea 0023): cards show the car time, or "by bike" close to home.
// ADR-0023 (idea 0026): the travel mode (car | transit) and the timetable reference, set by main.js.
let mode = 'car', transitRef = null;
export const setTravel = (m, ref) => { mode = m; transitRef = ref; };
const hm = (m) => `${m / 60 | 0}:${String(m % 60).padStart(2, '0')}`;
// Short text of the active mode: car "🚗 62 km · 0:45" (0023), transit "🚆 1:20 · 2×" / "direct",
// estimate "🚆 ≈ 1:20"; no value "—"; by bike in both modes.
export const travelText = (r) => {
  if (r.travel?.bike) return t('travel.bike');
  if (mode === 'transit') {
    const x = r.transit;
    if (!x) return '—';
    if (x.approx) return `🚆 ≈ ${hm(x.minutes)}`;
    return `🚆 ${hm(x.minutes)}${x.transfers == null ? '' : ` · ${x.transfers === 0 ? t('travel.direct') : t('travel.transfersShort', { n: x.transfers })}`}`;
  }
  return r.travel?.minutes == null ? '—' : `🚗 ${fmtDrive(r.travel)}`;
};
const drive = (r) => esc(travelText(r));
// Detail line "By public transport": "1:20 · 2 transfers" / "≈ 1:20", plus the small reference note.
function transitDetail(r) {
  const x = r.transit;
  if (!x) return '—';
  const time = x.approx ? `≈ ${hm(x.minutes)}` : `${hm(x.minutes)}${x.transfers == null ? ''
    : ` · ${x.transfers === 0 ? t('travel.direct') : x.transfers === 1 ? t('detail.transferOne') : t('detail.transfers', { n: x.transfers })}`}`;
  const note = x.approx ? t('detail.transitApprox')
    : transitRef ? t('detail.transitNote', { date: fmtDate(transitRef.slice(0, 10), { day: 'numeric', month: 'long', year: 'numeric' }) }) : '';
  return `${esc(time)}${note ? `<br><small>${esc(note)}</small>` : ''}`;
}
const empty = () => `<p class="empty">${esc(t('list.empty'))}</p>`;

/** `tba`: rows of last year's edition for events without a date this year (idea 0003). */
// `flat` (idea 0017, sort by fee/travel): one list without month headings, rows keep the given
// order and each card names its date with the month ("Sun 3 May").
export function renderList(rows, tba = [], flat = false) {
  if (!rows.length && !tba.length) return empty();
  const today = todayIso();
  const groups = flat ? (rows.length ? [[null, rows]] : []) : [...Map.groupBy(rows, (r) => parseDate(r.edition.date).getMonth())];
  return groups.map(([m, list]) => `
    <section class="month${flat ? ' flat' : ''}">${flat ? '' : `<h2>${esc(monthName(m))}</h2>`}
    <div class="cards">${list.map((r) => `
      <button class="card ${r.edition.date < today ? 'past' : ''} ${cancelled(r) ? 'cancelled' : ''}" data-id="${esc(r.id)}">
        <time class="date"><b>${strike(r, parseDate(r.edition.date).getDate())}</b><small>${strike(r, fmtDate(r.edition.date, { weekday: 'short' }))}</small></time>
        <div class="body">
          <h3>${esc(r.name)}</h3>
          <p class="where">${flat ? `${strike(r, fmtDate(r.edition.date))} · ` : ''}${esc(r.location)}${regionBadge(r)} · ${drive(r)}</p>
          <p class="tags">${badges(r)}${swim(r)}${fmt(r)}${status(r)}${reg(r)}${fresh(r)}</p>
        </div>
        <span class="price">${fmtCost(r.cost)}</span>
      </button>`).join('')}</div></section>`).join('') + renderTba(tba);
}

// Undated this year: last year's date as a hint, no status badge (idea 0003); a click opens
// last year's details via data-tba (idea 0005).
const renderTba = (tba) => (!tba.length ? '' : `
    <section class="month tba"><h2>${esc(t('tba.heading'))}</h2>
    <div class="cards">${tba.map((r) => `
      <button class="card tba" data-tba="${esc(r.id)}">
        <small class="last-year">${esc(t('tba.lastYear', { date: fmtDate(r.edition.date) }))}</small>
        <div class="body">
          <h3>${esc(r.name)}</h3>
          <p class="where">${esc(r.location)}${regionBadge(r)} · ${drive(r)}</p>
          <p class="tags">${badges(r)}${swim(r)}${fmt(r)}</p>
        </div>
        <span class="price">${fmtCost(r.cost)}</span>
      </button>`).join('')}</div></section>`);

// Idea 0027: the list as a table. Column keys are also the URL values of tsort / f.<key>.
export const TABLE_COLS = ['date', 'name', 'location', 'dist', 'swim', 'fee', 'travel', 'status'];
const tableDate = (r) => fmtDate(r.edition.date, { weekday: 'short', day: '2-digit', month: '2-digit' });

/** Cards | Table switch at the top of the List tab (idea 0027). */
export const renderLayoutSwitch = (layout) => `<div class="layout-switch seg" role="group" aria-label="${esc(t('layout.aria'))}">
  ${['cards', 'table'].map((k) => `<button data-layout="${k}" aria-pressed="${layout === k}">${esc(t(`layout.${k}`))}</button>`).join('')}</div>`;

// Idea 0046: picker button text from the chosen labels — "all" without a choice, the name for one,
// "2 selected" for more.
export const pickLabel = (labels) => (!labels.length ? t('table.all') : labels.length === 1 ? labels[0] : t('table.nSelected', { n: labels.length }));

/** Table head with sort buttons and the filter row; the body is filled by renderTableRows, so typing in
 *  a filter never rebuilds the inputs (idea 0027). `opts`: { year, tsort, tdir, filters, choices } where
 *  choices = { dist, swim, status } lists the values that occur. */
export function renderTableShell({ year, tsort, tdir, filters, choices }) {
  const col = (k) => t(`col.${k}`);
  const sel = (k, values, label) => `<select data-f="${k}" aria-label="${esc(col(k))}"><option value="">${esc(t('table.all'))}</option>${values
    .map(([v, l]) => `<option value="${esc(v)}"${filters[k] === String(v) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  // Idea 0046: multi-select picker = button + native popover (top layer: not clipped by the scrolling table
  // frame or the sticky head) with one checkbox per value; OR within the column. Panel position: main.js.
  const pick = (k, values) => {
    const set = new Set((filters[k] ?? '').split(',').filter(Boolean));
    return `<button type="button" class="tpick" data-pick="${k}" popovertarget="tp-${k}" aria-controls="tp-${k}" aria-expanded="false" aria-label="${esc(col(k))}">${esc(pickLabel(values.filter(([v]) => set.has(String(v))).map(([, l]) => l)))}</button>`
      + `<div popover id="tp-${k}" class="tpanel" role="group" aria-label="${esc(col(k))}">${values.map(([v, l]) =>
        `<label><input type="checkbox" data-fm="${k}" value="${esc(v)}"${set.has(String(v)) ? ' checked' : ''} /> ${esc(l)}</label>`).join('')}`
      + `<button type="button" class="tpclear" data-pclear="${k}">${esc(t('table.reset'))}</button></div>`;
  };
  const txt = (k) => `<input type="search" data-f="${k}" aria-label="${esc(col(k))}" value="${esc(filters[k] ?? '')}" placeholder="${esc(t('table.contains'))}" />`;
  const num = (k, unit) => `<input type="number" min="0" inputmode="numeric" data-f="${k}" aria-label="${esc(`${col(k)} (${unit})`)}" value="${esc(filters[k] ?? '')}" placeholder="${esc(t('table.max', { unit }))}" />`;
  const field = {
    date: sel('date', t('months').split(',').map((m, i) => [i + 1, m])),
    name: txt('name'), location: txt('location'),
    dist: pick('dist', choices.dist.map((k) => [k, classLabel(k)])),
    swim: sel('swim', choices.swim.map((k) => [k, t(SWIM_KEY[k])])),
    fee: num('fee', '€'), travel: num('travel', 'km'), // idea 0037: km, "min" read like minimum
    status: pick('status', choices.status.map((k) => [k, statusText(k)])),
  };
  const head = TABLE_COLS.map((k) => {
    const on = tsort === k, dir = on ? (tdir === 'desc' ? 'descending' : 'ascending') : 'none';
    return `<th scope="col" aria-sort="${dir}"><button data-tsort="${k}">${esc(col(k))}${on ? (tdir === 'desc' ? ' ▼' : ' ▲') : ''}</button></th>`;
  }).join('');
  return `<div class="table-tools"><button class="chip" id="tclear" hidden>${esc(t('table.clear'))}</button></div>
    <div class="table-wrap"><table class="rtable" id="rtable">
      <caption class="sr-only">${esc(t('table.caption', { year }))}</caption>
      <thead><tr>${head}</tr><tr class="tfilters">${TABLE_COLS.map((k) => `<td>${field[k]}</td>`).join('')}</tr></thead>
      <tbody></tbody></table></div>`;
}

/** Table rows: dated races in the given order, then the undated ones ("Date TBA", idea 0003). */
export function renderTableRows(rows, tba) {
  if (!rows.length && !tba.length) return `<tr><td colspan="${TABLE_COLS.length}">${empty()}</td></tr>`;
  const today = todayIso();
  const cells = (r, date, stat) => `<td class="t-date">${date}</td><td class="t-name">${esc(r.name)}</td><td>${esc(r.location)}${regionBadge(r)}</td>
    <td>${badges(r) || '—'}</td><td>${swim(r) || '—'}</td><td class="t-num">${fmtCost(r.cost)}</td><td class="t-num">${drive(r)}</td><td>${stat}</td>`;
  return rows.map((r) => `<tr tabindex="0" class="${r.edition.date < today ? 'past' : ''}" data-id="${esc(r.id)}">${cells(r,
    strike(r, esc(tableDate(r))), status(r) + reg(r) + fresh(r))}</tr>`).join('')
    + tba.map((r) => `<tr tabindex="0" class="tba" data-tba="${esc(r.id)}">${cells(r, esc(t('tba.heading')), '—')}</tr>`).join('');
}

const pad = (n) => String(n).padStart(2, '0');

/** Full-year overview: 12 mini months; only race days are highlighted. */
export function renderCalendar(rows, year) {
  const byDay = Map.groupBy(rows, (r) => r.edition.date);
  const today = todayIso();
  const months = t('months').split(',').map((name, m) => {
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
          ? `<button class="${cls}" data-day="${key}" title="${esc(evs.map((e) => e.name + (cancelled(e) ? ` ${t('tip.cancelled')}` : '') + (e.edition.sold_out ? ` ${t('tip.soldOut')}` : '') + (e.isNew ? ` ${t('tip.new')}` : '')).join(' · '))}">${off ? `<s>${d}</s>` : d}${evs.length > 1 ? `<sup>${evs.length}</sup>` : ''}</button>`
          : `<i class="${cls}">${d}</i>`;
      }),
    ].join('');
    const n = rows.filter((r) => r.edition.date.startsWith(`${year}-${pad(m + 1)}`)).length;
    return `<section class="ymonth"><h3>${esc(name)}${n ? ` <small>${n}</small>` : ''}</h3>
      <div class="ygrid">${t('cal.dow').split(',').map((x) => `<b class="ydow">${esc(x)}</b>`).join('')}${cells}</div></section>`;
  }).join('');
  return `<div class="cal-head"><h2>${year}</h2><p>${esc(t('cal.head', { n: rows.length }))}</p></div><div class="year">${months}</div>`;
}

// Static map (ADR-0018): pre-rendered OSM image, one pin per filtered race at the percent position
// from build-data. Since ADR-0021 only the fallback when Leaflet cannot be loaded. HOME_PIN is
// printed by scripts/mkmap.py: Duisburg-Neudorf 51.4260, 6.7910 (idea 0025, HOME in src/map.js).
const HOME_PIN = { left: 35.76, top: 50.57 }; // scripts/mkmap.py output after the ADR-0025 west edge 5.3
const STATUSES = ['confirmed', 'tentative', 'unverified', 'cancelled'];
export function renderMap(rows, img) {
  const pins = rows.filter((r) => r.geo).map((r) => {
    const label = esc(t('map.pinAria', { name: r.name, location: r.location, date: fmtDate(r.edition.date), status: statusText(r.edition.status) }));
    // Idea 0018: instant label on hover/focus instead of a native title; it folds inwards near
    // the map edges (h: left/right/centre, v: below near the top) so it stays inside the map.
    const h = r.geo.x < 30 ? 'lab-l' : r.geo.x > 70 ? 'lab-r' : '', v = r.geo.y < 25 ? 'lab-b' : '';
    return `<button class="pin ${h} ${v}" data-id="${esc(r.id)}" style="left:${+r.geo.x}%;top:${+r.geo.y}%" aria-label="${label}">`
      + `<span class="dot st-${esc(r.edition.status)}"></span>`
      + `<span class="pin-label" aria-hidden="true"><b>${esc(r.name)}</b>${esc(r.location)}${regionBadge(r)} · ${esc(fmtDate(r.edition.date))}</span></button>`;
  }).join('');
  return `<figure class="map">
      <img src="${esc(img)}" alt="${esc(t('map.alt'))}" width="759" height="651" />
      <span class="home-pin lab-l" style="left:${HOME_PIN.left}%;top:${HOME_PIN.top}%" role="img" aria-label="${esc(`Duisburg-Neudorf — ${t('map.homeHint')}`)}"><b>🏠</b><span class="pin-label" aria-hidden="true"><b>Duisburg-Neudorf</b>${esc(t('map.homeHint'))}</span></span>
      ${pins}
      <figcaption>© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">${esc(t('map.contributors'))}</a></figcaption>
    </figure>
    ${renderMapLegend(rows.length)}`;
}

/** Legend under both map variants: pin shapes of idea 0020, home pin, "no races" hint. */
// Idea 0024: with the Leaflet layers on, the drive-time steps and the ring meaning are added.
// Idea 0038: the steps are pin shapes (circle, square, triangle, star; diamond = no time), always orange.
const LEGEND_DRIVE = [['circle', '≤ 30 min'], ['square', '≤ 60 min'], ['triangle', '≤ 90 min'], ['star', '> 90 min'], ['diamond', '—']];
// Idea 0038: same optical area for every shape (that of a circle with r = 7), centred on the bounding box.
const SHAPES = {
  circle: '<circle r="7"/>',
  square: '<rect x="-6.2" y="-6.2" width="12.4" height="12.4"/>',
  triangle: '<path d="M0-8.16 9.43 8.16H-9.43Z"/>',
  star: '<path d="M0-9.26 3.01-3.16 9.73-2.19 4.87 2.56 6.02 9.26 0 6.09-6.02 9.26-4.87 2.56-9.73-2.19-3.01-3.16Z"/>',
  diamond: '<path d="M0-8.77 8.77 0 0 8.77-8.77 0Z"/>',
};
/** Idea 0038: inline-SVG pin of `shape`, filled by `status` (fill styles in style.css, .shape.st-*).
 *  A white halo below keeps every shape readable on the OSM tiles; cancelled gets the red ✕. */
export const driveShape = (shape, status) => `<svg class="shape st-${esc(status)}" viewBox="-13 -13 26 26" aria-hidden="true">`
  + `<g class="halo">${SHAPES[shape]}</g><g class="body">${SHAPES[shape]}</g>${status === 'cancelled' ? '<path class="x" d="M-4-4 4 4M4-4-4 4"/>' : ''}</svg>`;
export const renderMapLegend = (n, layers = {}) =>
  `<p class="map-legend">${STATUSES.map((s) => `<span><i class="dot st-${s}"></i>${esc(statusText(s))}</span>`).join('')}<span>${esc(t('map.legendHome'))}</span>${n ? '' : esc(t('map.none'))}</p>`
  + (layers.drive ? `<p class="map-legend"><span>${esc(t(layers.mode === 'transit' ? 'map.legendTransit' : 'map.legendDrive'))}</span>${LEGEND_DRIVE.map(([s, l]) => `<span>${driveShape(s, 'confirmed')}${l}</span>`).join('')}</p>` : '')
  + (layers.rings ? `<p class="map-legend"><span><svg class="ring-swatch" width="22" height="8" viewBox="0 0 22 8" aria-hidden="true"><line x1="0" y1="4" x2="22" y2="4" stroke="#fff" stroke-opacity=".85" stroke-width="4"/><line x1="0" y1="4" x2="22" y2="4" stroke="#333" stroke-width="1.5" stroke-dasharray="6 4"/></svg>${esc(t('map.legendRings'))}</span></p>` : '');

/** Interactive map (ADR-0021): only the container and legend; src/map.js fills the container. */
export const renderMapShell = (n, layers) =>
  `<div class="map lmap" id="lmap" role="region" aria-label="${esc(t('map.alt'))}"></div><div class="legends">${renderMapLegend(n, layers)}</div>`;

/** Shown when a day has more than one race. */
export function renderDay(iso, list) {
  return `<form method="dialog"><button class="icon-btn close" aria-label="${esc(t('detail.close'))}">✕</button></form>
    <h2>${fmtDate(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</h2>
    <div class="day-list">${list.map((r) => `<button class="card" data-id="${esc(r.id)}">
      <div class="body"><h3>${esc(r.name)}</h3><p class="where">${esc(r.location)}${regionBadge(r)}</p><p class="tags">${badges(r)}${swim(r)}${fmt(r)}${status(r)}${reg(r)}${fresh(r)}</p>${regLine(r)}</div></button>`).join('')}</div>`;
}

/** `tbaYear`: r is last year's edition of a race with no date in tbaYear yet (idea 0005). */
export function renderDetail(r, tbaYear = null) {
  const d = r.distances;
  const rows = Object.entries(d).map(([k, v]) => `
    <tr><th><span class="dist d-${k}">${esc(classLabel(k))}</span></th>
    <td>🏊 ${fmtKm(v.swim_km)} km</td><td>🚴 ${fmtKm(v.bike_km)} km${v.bike_laps ? ` <small>${esc(t('detail.laps', { n: v.bike_laps }))}</small>` : ''}</td>
    <td>🏃 ${fmtKm(v.run_km)} km${v.run_laps ? ` <small>${esc(t('detail.laps', { n: v.run_laps }))}</small>` : ''}</td></tr>`).join('');
  const src = r.edition.source_url ? `<a href="${esc(r.edition.source_url)}" target="_blank" rel="noopener">${esc(t('detail.source'))}</a>` : esc(t('detail.noSource'));
  return `
    <form method="dialog"><button class="icon-btn close" aria-label="${esc(t('detail.close'))}">✕</button></form>
    <h2>${esc(r.name)}</h2>
    <p class="where">${esc(r.location)}${regionBadge(r)} · ${tbaYear
      ? esc(t('detail.tba', { year: tbaYear, date: fmtDate(r.edition.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) })) + ` ${fmt(r)}`
      : `${strike(r, fmtDate(r.edition.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))} ${fmt(r)}${status(r)}${reg(r)}${fresh(r)}`} · ${src}</p>
    <table class="dist-table">${rows || `<tr><td>${esc(t('detail.noDistances'))}</td></tr>`}</table>
    <dl>
      ${r.travel?.bike ? `<dt>${esc(t('detail.byBike'))}</dt><dd>${esc(t('detail.bikeNear'))}</dd>`
        : `<dt>${esc(t('detail.byCar'))}</dt><dd>${esc(fmtDrive(r.travel))}</dd><dt>${esc(t('detail.byTransit'))}</dt><dd>${transitDetail(r)}</dd>`}
      <dt>${esc(t('detail.fee'))}</dt><dd>${fmtCost(r.cost)}</dd>
      ${tbaYear || cancelled(r) ? '' : `<dt>${esc(t('detail.reg'))}</dt><dd>${regValue(regField(r))}</dd>`}
      ${r.course?.swim ? `<dt>${esc(t('detail.swim'))}</dt><dd>${esc(r.course.swim)}${r.swim_type ? ` — ${esc(swimDetail(r))}` : ''}</dd>` : ''}
      ${r.course?.bike ? `<dt>${esc(t('detail.bike'))}</dt><dd>${esc(r.course.bike)}</dd>` : ''}
      ${r.course?.run ? `<dt>${esc(t('detail.run'))}</dt><dd>${esc(r.course.run)}</dd>` : ''}
      ${r.edition.note ? `<dt>${esc(t('detail.note'))}</dt><dd>${esc(r.edition.note)}</dd>` : ''}
    </dl>
    ${r.url ? `<p><a class="btn" href="${esc(r.url)}" target="_blank" rel="noopener">${esc(t('detail.website'))}</a></p>` : ''}`;
}
