// Fails the build when the German UI table does not have exactly the keys of the English one
// (ADR-0020, idea 0015).
import { en, de } from '../src/i18n.js';

const missing = Object.keys(en).filter((k) => !(k in de));
const extra = Object.keys(de).filter((k) => !(k in en));
if (missing.length || extra.length) {
  if (missing.length) console.error(`i18n: missing in de: ${missing.join(', ')}`);
  if (extra.length) console.error(`i18n: not in en: ${extra.join(', ')}`);
  process.exit(1);
}
console.log(`i18n: ${Object.keys(en).length} keys, en and de match`);
