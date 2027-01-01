#!/usr/bin/env node
/**
 * Arabic Curated Root Integrity & Word-to-Root Regression Gate
 * Enforced by `pnpm check` and `pnpm build` (apps/divinerightly).
 *
 * Verifies:
 *  1. Structural integrity of all curated Sanctuary.ARABIC_ROOTS entries
 *     (valid root keys, no corrupted wazn templates, zero unsourced ARABIC_RADICAL_CUES,
 *     no duplicate keys in ARABIC_WORD_ROOT_OVERRIDES).
 *  2. Regression tests across Al-Fatiha 1:1-7, Al-Baqarah 2:1-20, Surahs 103/108/112/113/114,
 *     weak-letter collisions (e.g., رَيْبَ must NEVER match ر ب ب), shadda/gemination,
 *     homographs, Uthmani hamza/dagger-alif forms, and honest in-formation fallbacks.
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const indexHtmlPath = path.resolve(__dirname, "..", "index.html");
const html = fs.readFileSync(indexHtmlPath, "utf8");

function fail(msg) {
  console.error(`ARABIC ROOT GATE FAILED: ${msg}`);
  process.exit(1);
}

// Extract Sanctuary.Utils, ARABIC_ROOTS, ARABIC_WORD_ROOT_OVERRIDES, ARABIC_PARTICLES, buildArabicLiteralAssoc, SEED_DATA
const uStart = html.indexOf("Sanctuary.Utils = {");
const uEnd = html.indexOf("Sanctuary.MorphStore = {", uStart);
const rStart = html.indexOf("Sanctuary.ARABIC_ROOTS = {");
const seedStart = html.indexOf("Sanctuary.SEED_DATA = {", rStart);
const seedEnd = html.indexOf("Sanctuary.DataRegistry = {", seedStart);
if (uStart === -1 || uEnd === -1 || rStart === -1 || seedStart === -1 || seedEnd === -1) {
  fail("Could not locate Arabic root/matcher blocks in apps/divinerightly/index.html");
}

const sandbox = { Sanctuary: { Utils: {} } };
vm.runInNewContext(
  html.slice(uStart, uEnd) + "\n" + html.slice(rStart, seedEnd),
  sandbox
);
const { Sanctuary } = sandbox;

// 1. Verify ARABIC_RADICAL_CUES (unsourced single-letter symbolism) is absent
if (Sanctuary.ARABIC_RADICAL_CUES || html.includes("ARABIC_RADICAL_CUES")) {
  fail("Unsourced ARABIC_RADICAL_CUES must remain removed (zero invented definitions).");
}

// 2. Verify all curated ARABIC_ROOTS entries
const roots = Sanctuary.ARABIC_ROOTS || {};
const rootKeys = Object.keys(roots);
if (rootKeys.length < 180) {
  fail(`Unexpectedly few curated ARABIC_ROOTS entries: ${rootKeys.length}`);
}

// Corrected keys must exist; wrong keys must be gone
for (const mustHave of ["ر و د", "ع د د", "ك ث ر", "م و ه"]) {
  if (!roots[mustHave]) fail(`Missing corrected root key: '${mustHave}'`);
}
for (const mustNotHave of ["أ ر د", "أ ع د", "ك و ث ر", "م و ي"]) {
  if (roots[mustNotHave]) fail(`Erroneous root key still present: '${mustNotHave}'`);
}

// Verify no corrupted/hallucinated wazn templates (root letters leaked into ف-ع-ل)
const badWaznTokens = [
  "فَعُور", "فِعِّيق", "فَعْد", "فَعَادَة", "فَعَر", "فَاعِح", "فِعْمَة",
  "فُعْر", "فَعِيم", "فَاعِع", "فَعَات", "فُشُوع", "فُخُول", "فَعِير",
  "فُغْيَان", "فُعُوَّة", "فَعَو", "فُعّ", "فُعْح", "فِهَاد", "فَعْن",
  "فَعْت", "فَعَاعَة",
];
for (const [k, entry] of Object.entries(roots)) {
  const parts = k.split(" ");
  if (parts.length !== 3 && !(parts.length === 4 && k === "و س و س")) {
    fail(`Invalid root key radical count for '${k}'`);
  }
  if (!entry.core || !entry.literal || !entry.field) {
    fail(`Incomplete curated root entry for '${k}'`);
  }
  const w = String(entry.wazn || "");
  for (const bad of badWaznTokens) {
    if (w.includes(bad)) {
      fail(`Corrupted wazn template '${bad}' found on root '${k}' (${w})`);
    }
  }
}

// Verify no duplicate keys in ARABIC_WORD_ROOT_OVERRIDES source
const ovBlock = html.slice(
  html.indexOf("Sanctuary.ARABIC_WORD_ROOT_OVERRIDES = {"),
  html.indexOf("Sanctuary.ARABIC_PARTICLES = {")
);
const seenOv = new Set();
for (const m of ovBlock.matchAll(/'([^']+)'\s*:\s*'([^']+)'/g)) {
  if (seenOv.has(m[1])) fail(`Duplicate override key in ARABIC_WORD_ROOT_OVERRIDES: '${m[1]}'`);
  seenOv.add(m[1]);
}
if (Sanctuary.ARABIC_WORD_ROOT_OVERRIDES["الملائكه"] !== "أ ل ك") {
  fail("الملائكه override must map to 'أ ل ك', not 'م ل ك'");
}

// 3. Quranic word-to-root regression test suite
// Format: { word, ref, expectType, expectRoot?, forbidRoots?, expectRoleSubstr? }
const REGRESSION_CASES = [
  // Primary reported bug + weak-letter (hollow/defective) collision guards
  { word: "رَيْبَ", ref: "2:2", expectType: "formation", expectRoot: "ر ي ب", forbidRoots: ["ر ب ب"] },
  { word: "مُحِيطٌۢ", ref: "2:19", expectType: "formation", forbidRoots: ["ح ي ي"] },
  { word: "أَلِيمٌۢ", ref: "2:10", expectType: "formation", forbidRoots: ["ي و م"] },
  { word: "يُوقِنُونَ", ref: "2:4", expectType: "lexicon", expectRoot: "ي ق ن", forbidRoots: ["و ق ي"] },
  { word: "ٱسْتَوْقَدَ", ref: "2:17", expectType: "formation", forbidRoots: ["و ق ي"] },
  { word: "وَقَبَ", ref: "113:3", expectType: "formation", forbidRoots: ["و ق ي"] },
  { word: "خُسْرٍ", ref: "103:2", expectType: "formation", forbidRoots: ["خ ي ر"] },
  { word: "ٱلْعُقَدِ", ref: "113:4", expectType: "formation", forbidRoots: ["ع و د"] },
  { word: "ٱلْخَنَّاسِ", ref: "114:4", expectType: "formation", forbidRoots: ["أ ن س"] },
  { word: "ٱلْءَاخِرِ", ref: "2:8", expectType: "formation", expectRoot: "أ خ ر", forbidRoots: ["أ خ و"] },
  { word: "وَبِٱلْءَاخِرَةِ", ref: "2:4", expectType: "formation", expectRoot: "أ خ ر", forbidRoots: ["أ خ و"] },
  { word: "يُخَٰدِعُونَ", ref: "2:9", expectType: "formation", forbidRoots: ["و د ع"] },
  { word: "يَخْدَعُونَ", ref: "2:9", expectType: "formation", forbidRoots: ["و د ع"] },
  { word: "مَّرَضٌۭ", ref: "2:10", expectType: "formation", forbidRoots: ["م ر ي", "ر ض ي"] },
  { word: "مَرَضًۭا", ref: "2:10", expectType: "formation", forbidRoots: ["م ر ي", "ر ض ي"] },
  { word: "يَعْمَهُونَ", ref: "2:15", expectType: "formation", forbidRoots: ["ي و م"] },
  { word: "يَرْجِعُونَ", ref: "2:18", expectType: "formation", forbidRoots: ["ر ج و"] },
  { word: "وَرَعْدٌۭ", ref: "2:19", expectType: "formation", forbidRoots: ["و ع د"] },
  { word: "ٱلْبَرْقُ", ref: "2:20", expectType: "formation", forbidRoots: ["ب ر أ"] },
  { word: "يَخْطَفُ", ref: "2:20", expectType: "formation", forbidRoots: ["خ و ف"] },
  { word: "أَعْطَيْنَٰكَ", ref: "108:1", expectType: "lexicon", expectRoot: "ع ط و", forbidRoots: ["ع و ن"] },

  // Shadda / gemination disambiguation guards
  { word: "صُمٌّۢ", ref: "2:18", expectType: "formation", expectRoot: "ص م م", forbidRoots: ["ص و م"] },
  { word: "بِرَبِّ", ref: "113:1", expectType: "lexicon", expectRoot: "ر ب ب", forbidRoots: ["ب ر أ"] },
  { word: "لِرَبِّكَ", ref: "108:2", expectType: "lexicon", expectRoot: "ر ب ب" },
  { word: "شَرِّ", ref: "113:2", expectType: "lexicon", expectRoot: "ش ر ر" },
  { word: "بِٱلْحَقِّ", ref: "103:3", expectType: "lexicon", expectRoot: "ح ق ق" },
  { word: "أُمٌّ", ref: "homograph", expectType: "lexicon", expectRoot: "أ م م" },

  // Homograph & compound particle guards
  { word: "أَلَآ", ref: "2:12", expectType: "particle", expectRoleSubstr: "Attention" },
  { word: "إِلَّآ", ref: "2:9", expectType: "particle", expectRoleSubstr: "Exception" },
  { word: "أَمْ", ref: "2:6", expectType: "particle", forbidRoots: ["أ م م"] },
  { word: "فَهُمْ", ref: "2:18", expectType: "particle", forbidRoots: ["ف ه م"] },
  { word: "بُكْمٌ", ref: "2:18", expectType: "formation" },
  { word: "بِكُمْ", ref: "prep+pron", expectType: "particle" },
  { word: "لَّهُۥ", ref: "112:4", expectType: "particle", forbidRoots: ["أ ل ه"] },
  { word: "وَلَمْ", ref: "112:3", expectType: "particle", forbidRoots: ["و ل ي"] },
  { word: "وَلَوْ", ref: "2:20", expectType: "particle", forbidRoots: ["و ل ي"] },
  { word: "وَمِن", ref: "113:3", expectType: "particle", forbidRoots: ["أ م ن"] },
  { word: "وَمِمَّا", ref: "2:3", expectType: "particle", forbidRoots: ["أ م م"] },
  { word: "وَلَٰكِن", ref: "2:12", expectType: "particle", forbidRoots: ["ك و ن"] },
  { word: "أُو۟لَٰٓئِكَ", ref: "2:5", expectType: "particle", forbidRoots: ["و ل ي"] },
  { word: "فِيهِ", ref: "2:2", expectType: "particle" },
  { word: "إِلَيْكَ", ref: "2:4", expectType: "particle" },
  { word: "الٓمٓ", ref: "2:1", expectType: "particle", expectRoleSubstr: "Muqa" },
  { word: "لَفِى", ref: "103:2", expectType: "particle" },
  { word: "ۖ", ref: "waqf", expectType: "waqf" },

  // Prefix protection, Uthmani hamza/dagger-alif, and corrected curated roots
  { word: "كَفَرُوا۟", ref: "2:6", expectType: "lexicon", expectRoot: "ك ف ر" },
  { word: "سَمْعِهِمْ", ref: "2:7", expectType: "lexicon", expectRoot: "س م ع" },
  { word: "بِسَمْعِهِمْ", ref: "2:20", expectType: "lexicon", expectRoot: "س م ع" },
  { word: "ءَامَنُوا۟", ref: "2:9", expectType: "lexicon", expectRoot: "أ م ن" },
  { word: "ءَامَنَّا", ref: "2:8", expectType: "lexicon", expectRoot: "أ م ن" },
  { word: "لِّلْمُتَّقِينَ", ref: "2:2", expectType: "lexicon", expectRoot: "و ق ي" },
  { word: "مُهْتَدِينَ", ref: "2:16", expectType: "lexicon", expectRoot: "ه د ي" },
  { word: "رَزَقْنَٰهُمْ", ref: "2:3", expectType: "lexicon", expectRoot: "ر ز ق" },
  { word: "ٱلسَّمَآءِ", ref: "2:19", expectType: "lexicon", expectRoot: "س م و" },
  { word: "شَآءَ", ref: "2:20", expectType: "formation", expectRoot: "ش ي أ" },
  { word: "ٱلْإِنسَٰنَ", ref: "103:2", expectType: "lexicon", expectRoot: "أ ن س" },
  { word: "ٱلْكَوْثَرَ", ref: "108:1", expectType: "lexicon", expectRoot: "ك ث ر" },
  { word: "ٱلْوَسْوَاسِ", ref: "114:4", expectType: "lexicon", expectRoot: "و س و س" },
  { word: "ٱلْمَلَائِكَة", ref: "angels", expectType: "formation", expectRoot: "أ ل ك", forbidRoots: ["م ل ك"] },
  { word: "مَآءً", ref: "water", expectType: "lexicon", expectRoot: "م و ه" },
  { word: "يُرِيدُ", ref: "will", expectType: "lexicon", expectRoot: "ر و د" },
  { word: "أَعَدَّ", ref: "prepared", expectType: "lexicon", expectRoot: "ع د د" },
  { word: "أَعُوذُ", ref: "113:1", expectType: "formation", expectRoot: "ع و ذ" },
];

for (const tc of REGRESSION_CASES) {
  const res = Sanctuary.Utils.buildArabicLiteralAssoc({ t: tc.word });
  if (!res) fail(`Null result for ${tc.ref} '${tc.word}'`);
  if (res.sourceType !== tc.expectType) {
    fail(`${tc.ref} '${tc.word}': expected sourceType='${tc.expectType}', got '${res.sourceType}' (root='${res.rootKey}')`);
  }
  if (tc.expectRoot && res.rootKey !== tc.expectRoot) {
    fail(`${tc.ref} '${tc.word}': expected root='${tc.expectRoot}', got '${res.rootKey}'`);
  }
  if (tc.forbidRoots && tc.forbidRoots.includes(res.rootKey)) {
    fail(`${tc.ref} '${tc.word}': matched forbidden root '${res.rootKey}'`);
  }
  if (tc.expectRoleSubstr && !String(res.pos || "").includes(tc.expectRoleSubstr)) {
    fail(`${tc.ref} '${tc.word}': expected pos containing '${tc.expectRoleSubstr}', got '${res.pos}'`);
  }
}

// 4. Verify all 29 words in Al-Fatiha 1:1-7 SEED_DATA resolve cleanly
let fatihaWords = 0;
for (const v of Sanctuary.SEED_DATA.quran[1].verses) {
  for (const w of v.words) {
    fatihaWords++;
    const res = Sanctuary.Utils.buildArabicLiteralAssoc(w);
    if (!res) fail(`Al-Fatiha 1:${v.num} '${w.t}' returned null`);
    if (w.root && w.root !== "—") {
      if (res.sourceType !== "lexicon" || res.rootKey !== w.root) {
        fail(`Al-Fatiha 1:${v.num} '${w.t}': expected lexicon root '${w.root}', got ${res.sourceType} '${res.rootKey}'`);
      }
    } else if (res.sourceType !== "particle") {
      fail(`Al-Fatiha 1:${v.num} '${w.t}': expected particle, got ${res.sourceType}`);
    }
  }
}

console.log(
  `PASS | Arabic root integrity & regression gate (${rootKeys.length} curated roots, 0 bad wazns, ${REGRESSION_CASES.length}/${REGRESSION_CASES.length} Quranic regression cases, ${fatihaWords}/${fatihaWords} Al-Fatiha seed words)`
);
