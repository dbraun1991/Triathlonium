import { t, locale } from './i18n.js';

// Month names and distance classes come from the UI tables (ADR-0020).
export const monthName = (m) => t('months').split(',')[m];
export const classLabel = (k) => t(`class.${k}`);

export const parseDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
export const fmtDate = (iso, opts = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  parseDate(iso).toLocaleDateString(locale(), opts);
export const fmtTravel = (t) => (t?.minutes == null ? '—' : `${Math.floor(t.minutes / 60)}:${String(t.minutes % 60).padStart(2, '0')} h`);
export const fmtCost = (c) =>
  !c ? '—' : `${c.approx ? '~' : ''}${c.min === c.max ? c.min : `${c.min}–${c.max}`} €${c.surcharge_eur ? ` (+${c.surcharge_eur.join('/')})` : ''}`;
export const fmtKm = (n) => (n == null ? '?' : n.toLocaleString(locale()));

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const todayIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
