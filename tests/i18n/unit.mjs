import assert from 'node:assert/strict';
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {join} from 'node:path';
import {STRINGS, LANGUAGES, STRING_KEYS, formatText} from '../../src/i18n/strings.js';

// 1) Both languages carry exactly the same keys.
const en = Object.keys(STRINGS.en).sort();
assert.deepEqual(en, STRING_KEYS, 'ar and en have the same keys');
for (const key of STRING_KEYS) {
  assert(STRINGS.ar[key].trim().length > 0, `ar.${key} is not empty`);
  assert(STRINGS.en[key].trim().length > 0, `en.${key} is not empty`);
  if (key !== 'app.language.switch') {
    assert(/[\u0600-\u06FF]/.test(STRINGS.ar[key]), `ar.${key} is Arabic`);
    assert(!/[\u0600-\u06FF]/.test(STRINGS.en[key]), `en.${key} is not Arabic`);
  }
  // Placeholders must match across languages, otherwise a value silently disappears.
  const holders = (text) => (text.match(/\{(\w+)\}/g) || []).filter((h) => h !== '{s}' && h !== '{ies}').sort().join(',');
  assert.equal(holders(STRINGS.ar[key]), holders(STRINGS.en[key]), `placeholders differ for ${key}`);
}

// 2) Interpolation and direction metadata.
assert.deepEqual(LANGUAGES.map((l) => [l.id, l.dir]), [['ar', 'rtl'], ['en', 'ltr']]);
assert.equal(formatText('فاضل {n} دقيقة', {n: 12}), 'فاضل 12 دقيقة');
assert.equal(formatText('{missing} stays', {}), '{missing} stays');

// 3) Every key used in the source exists in the table (catches typos before they ship as key names).
const files = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full);
    else if (/\.(jsx?|mjs)$/.test(entry)) files.push(full);
  }
};
walk(new URL('../../src', import.meta.url).pathname);
const used = new Set();
for (const file of files) {
  if (file.includes('/i18n/')) continue;
  const source = readFileSync(file, 'utf8');
  for (const match of source.matchAll(/\bt\(\s*'([^']+)'/g)) used.add(match[1]);
  for (const match of source.matchAll(/labelKey:\s*'([^']+)'/g)) used.add(match[1]);
}
const notImported = files.filter((file) => {
  if (file.includes('/i18n/')) return false;
  const source = readFileSync(file, 'utf8');
  return source.includes('useLanguage(') && !/import\s*\{[^}]*useLanguage/.test(source);
});
assert.deepEqual(notImported, [], `files calling useLanguage without importing it: ${notImported.join(', ')}`);

const missing = [...used].filter((key) => !(key in STRINGS.ar));
assert.deepEqual(missing, [], `keys used in code but missing from the table: ${missing.join(', ')}`);
assert(used.size > 50, `expected many migrated keys, found ${used.size}`);
console.log(`i18n table: ${STRING_KEYS.length} keys, identical in both languages, ${used.size} used in code and all present`);
