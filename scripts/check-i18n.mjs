// Fails the build when any UI table does not have exactly the keys of the English one
// (ADR-0020, ideas 0015 and 0019).
import * as i18n from '../src/i18n.js';

const { en } = i18n;
const others = i18n.LANGS.filter((l) => l !== 'en');
let bad = false;
for (const l of others) {
  const table = i18n[l];
  const missing = Object.keys(en).filter((k) => !(k in table));
  const extra = Object.keys(table).filter((k) => !(k in en));
  if (missing.length) { console.error(`i18n: missing in ${l}: ${missing.join(', ')}`); bad = true; }
  if (extra.length) { console.error(`i18n: not in en, but in ${l}: ${extra.join(', ')}`); bad = true; }
}
if (bad) process.exit(1);
console.log(`i18n: ${Object.keys(en).length} keys, en and ${others.join(', ')} match`);
