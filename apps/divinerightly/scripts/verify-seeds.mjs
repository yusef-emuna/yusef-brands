import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const target = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.resolve(__dirname, '../index.html');

const html = fs.readFileSync(target, 'utf8');

if (html.includes('cdn.tailwindcss.com')) {
  throw new Error('Play CDN still present');
}
if (html.includes('fonts.googleapis.com') || html.includes('fonts.gstatic.com')) {
  throw new Error('Google Fonts CDN still present');
}

const match = html.match(/Sanctuary\.SEED_DATA\s*=\s*(\{[\s\S]*?\n      \});/);
if (!match) {
  throw new Error('Sanctuary.SEED_DATA block not found');
}

const sha256 = crypto.createHash('sha256').update(match[0]).digest('hex');
const seed = vm.runInNewContext(`(${match[1]})`);

if (seed.quran && seed.quran[49]) {
  throw new Error('Al-Hujurat 49:13 must NOT be in SEED_DATA');
}

const groups = [
  ['Al-Fatiha 1', seed.quran?.[1]?.verses || []],
  ['Genesis 1', seed.torah?.['Genesis:1']?.verses || []],
  ['John 1', seed.gospels?.['John:1']?.verses || []],
];

const norm = (s) =>
  String(s || '')
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0591-\u05C7\u0300-\u036F\s.,;:!?׃־·«»"“”()\[\]-]/g, '')
    .toLowerCase();

let total = 0;
let failures = 0;

for (const [label, verses] of groups) {
  for (const v of verses) {
    total++;
    const hasOrig = typeof v.orig === 'string' && v.orig.trim().length > 0;
    const hasTr = typeof v.translit === 'string' && v.translit.trim().length > 0;
    const hasEn = typeof v.en === 'string' && v.en.trim().length > 0;
    const words = Array.isArray(v.words) ? v.words : [];
    const missing = words.filter((w) => !norm(v.orig).includes(norm(w.t)));
    const ok = hasOrig && hasTr && hasEn && words.length > 0 && missing.length === 0;
    if (!ok) failures++;
    console.log(`${ok ? 'PASS' : 'FAIL'} | ${label}:${v.num} | words=${words.length} | missing=${missing.length}`);
  }
}

console.log(`SEED_DATA SHA-256: ${sha256}`);
console.log(`SEED AUDIT: ${total - failures}/${total} PASS (expected 17/17, 49:13 excluded from SEED_DATA)`);

if (total !== 17 || failures !== 0) {
  process.exit(1);
}
