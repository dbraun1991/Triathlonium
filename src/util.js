import { t, locale } from './i18n.js';

// Month names and distance classes come from the UI tables (ADR-0020).
export const monthName = (m) => t('months').split(',')[m];
export const classLabel = (k) => t(`class.${k}`);

export const parseDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
export const fmtDate = (iso, opts = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  parseDate(iso).toLocaleDateString(locale(), opts);
// ADR-0022: travel = car from home. "62 km · 0:45", the same in every language; "—" when unknown.
// Venues within cycling reach (travel.bike) are labelled by the caller.
const hmm = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
export const fmtDrive = (t) => (t?.minutes == null ? '—' : `${t.km != null ? `${t.km} km · ` : ''}${hmm(t.minutes)}`);
export const fmtCost = (c) =>
  !c ? '—' : `${c.approx ? '~' : ''}${c.min === c.max ? c.min : `${c.min}–${c.max}`} €${c.surcharge_eur ? ` (+${c.surcharge_eur.join('/')})` : ''}`;
export const fmtKm = (n) => (n == null ? '?' : n.toLocaleString(locale()));

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const todayIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// ADR-0024: registration_opens is `YYYY-MM-DD` or `YYYY-MM-DDTHH:MM`, the time as wall-clock time in
// Europe/Berlin. Returns the instant (Date) of such a Berlin wall time.
const BERLIN = 'Europe/Berlin';
export function berlinInstant(iso) {
  const [d, hm] = iso.split('T'); const [y, m, day] = d.split('-').map(Number); const [h, mi] = hm.split(':').map(Number);
  const guess = Date.UTC(y, m - 1, day, h, mi);
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: BERLIN, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
    .formatToParts(new Date(guess)).map((x) => [x.type, +x.value]));
  const offset = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - guess; // Berlin minus UTC
  return new Date(guess - offset);
}
export const fmtTime = (date) => date.toLocaleTimeString(locale(), { timeZone: BERLIN, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
