#!/usr/bin/env node
/**
 * Deterministic Stage 2 Phase B ETL:
 * Generates:
 *   1. 114 lazy per-surah offline Qur'an chunks:
 *      public/data/quran/surah/<1..114>.json
 *   2. Lazy multi-script offline search index:
 *      public/data/quran/search-index.json
 *   3. 28 lazy per-first-radical Arabic Root Concordance chunks:
 *      public/data/quran/concordance/<letter>.json
 *   4. Updates public/data/manifest.json with quran index & approved sources.
 *
 * Verified, zero-ShareAlike sources (logged in DECISIONS.md):
 *   - tanzil-uthmani-ccby3 : Tanzil Project Uthmani v1.1 (CC BY 3.0 — verbatim)
 *   - yusufali-1934-pd     : Abdullah Yusuf Ali 1934-38 original edition (Public Domain)
 *   - pickthall-1930-pd    : Marmaduke Pickthall 1930 first edition (Public Domain)
 *   - camel-maqam-ccby4    : CAMeL-Lab MAQAM Quranic Corpus, NYU Abu Dhabi 2026 (CC BY 4.0)
 *
 * Explicitly EXCLUDED:
 *   - Quranic Arabic Corpus v0.4 (conflicting GPL/NC/no-mod)
 *   - MASAQ v6 (NC) & v5 (no root column)
 *   - Unverified third-party transliteration (offline chunks use algorithmic translit from Tanzil Uthmani)
 */

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import {
  APPROVED_CORPUS_SOURCES,
  CorpusManifestSchema,
  QuranSearchIndexSchema,
  QuranSurahChunkSchema,
  RootConcordanceChunkSchema,
} from "../../../../packages/content-schemas/dist/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(__dirname, "../..");
const dataRoot = path.join(appRoot, "public", "data");
const quranRoot = path.join(dataRoot, "quran");
const surahDir = path.join(quranRoot, "surah");
const concDir = path.join(quranRoot, "concordance");
const manifestPath = path.join(dataRoot, "manifest.json");
const cacheDir = "/tmp/divinerightly-phase-b-cache";

const SOURCES = {
  tanzilUrl: "https://tanzil.net/pub/download/index.php?quranType=uthmani&outType=txt-2&agree=true",
  yusufAliUrl: "https://api.alquran.cloud/v1/quran/en.yusufali",
  pickthallUrl: "https://api.alquran.cloud/v1/quran/en.pickthall",
  maqamUrl: "https://raw.githubusercontent.com/CAMeL-Lab/MAQAM-Quranic-Corpus/main/data/MAQAM%20Dataset.csv",
};

const GENERATED_AT = "2027-01-02T00:00:00.000Z";

async function fetchCached(url, cacheName) {
  fs.mkdirSync(cacheDir, { recursive: true });
  const cachePath = path.join(cacheDir, cacheName);
  if (fs.existsSync(cachePath) && fs.statSync(cachePath).size > 1000) {
    return fs.readFileSync(cachePath, "utf8");
  }
  console.log(`Fetching ${url} ...`);
  const res = await fetch(url, {
    headers: { "User-Agent": "DivineRightly-ETL/1.0 (+https://divinerightly.pages.dev)" },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  const text = await res.text();
  if (text.length < 1000) {
    throw new Error(`Unexpectedly short response (${text.length} bytes) from ${url}`);
  }
  fs.writeFileSync(cachePath, text, "utf8");
  return text;
}

/** RFC-4180 compliant single-pass CSV parser supporting quoted commas & escaped quotes. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field.replace(/\r$/, ""));
      if (row.length > 1 || row[0] !== "") rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field.replace(/\r$/, ""));
    if (row.length > 1 || row[0] !== "") rows.push(row);
  }
  const header = rows.shift();
  return rows.map((cols) => {
    const obj = {};
    for (let i = 0; i < header.length; i++) {
      obj[header[i]] = cols[i] ?? "";
    }
    return obj;
  });
}

/** Normalize Arabic to unvocalized plain base letters for diacritic-insensitive offline search. */
function toPlainArabic(str) {
  return String(str || "")
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/[ىئ]/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim();
}

/** Normalize first radical letter of an Arabic root into 28 canonical letter buckets. */
function firstRootBucket(rootSpaced) {
  const first = rootSpaced.split(" ")[0] || "";
  if (/[أإآٱء]/.test(first)) return "ا";
  if (first === "ى" || first === "ئ") return "ي";
  if (first === "ؤ") return "و";
  if (first === "ة") return "ه";
  return first || "ا";
}

/** Clean MAQAM POS tags to clear human-readable grammatical labels. */
const POS_LABELS = {
  noun: "Noun",
  noun_prop: "Proper Noun",
  noun_num: "Numeral Noun",
  noun_quant: "Quantifier",
  verb: "Verb",
  verb_pseudo: "Emphatic Particle",
  adj: "Adjective",
  adj_comp: "Comparative Adjective",
  adj_num: "Ordinal Adjective",
  adv: "Adverb",
  adv_interrog: "Interrogative Adverb",
  adv_rel: "Relative Adverb",
  pron: "Pronoun",
  pron_dem: "Demonstrative Pronoun",
  pron_rel: "Relative Pronoun",
  pron_interrog: "Interrogative Pronoun",
  pron_exclam: "Exclamative Pronoun",
  prep: "Preposition",
  conj: "Conjunction",
  conj_sub: "Subordinating Conjunction",
  part: "Particle",
  part_neg: "Negative Particle",
  part_voc: "Vocative Particle",
  part_interrog: "Interrogative Particle",
  part_restrict: "Restrictive Particle",
  part_focus: "Focus Particle",
  part_fut: "Future Particle",
  part_verb: "Verbal Particle",
  part_det: "Definite Article",
  interj: "Interjection",
  abbrev: "Muqatta'at (Disjoined Letters)",
};

function cleanPos(rawPos) {
  const p = String(rawPos || "").trim().toLowerCase();
  if (!p || p === "0" || p === "na") return null;
  return POS_LABELS[p] || p.replace(/_/g, " ");
}

function cleanGloss(rawGloss) {
  const g = String(rawGloss || "").trim();
  if (!g || g === "0" || g === "na" || g === "NO_GLOSS") return null;
  const parts = g
    .split(";")
    .map((s) => s.replace(/_/g, " ").replace(/\s+/g, " ").trim())
    .filter(Boolean);
  if (!parts.length) return null;
  return parts.slice(0, 2).join("; ");
}

function cleanRoot(rawRoot) {
  const r = String(rawRoot || "").trim();
  if (!r || r === "0" || r === "na" || r === "NTWS" || r === "NONE" || r === "-") return null;
  const letters = r
    .split(/[.\s]+/)
    .map((c) => c.trim())
    .filter((c) => /[\u0621-\u064A]/.test(c));
  if (letters.length < 2 || letters.length > 5) return null;
  return letters.join(" ");
}

function cleanLex(rawLex) {
  const l = String(rawLex || "").trim();
  if (!l || l === "0" || l === "na") return null;
  return l;
}

const MAQAM_MORPH_COLS = [
  "prc3",
  "prc2",
  "prc1",
  "prc0",
  "per",
  "asp",
  "vox",
  "mod",
  "gen",
  "num",
  "stt",
  "cas",
  "enc0",
  "enc1",
];

/**
 * Pack non-empty MAQAM inflectional & clitic features into a compact pipe-delimited string
 * (e.g. "prc1=bi_prep|gen=m|num=s|stt=c|cas=g"). Excludes "0", "na", and "u" (undefined).
 */
function packMaqamMorph(row) {
  const parts = [];
  for (const col of MAQAM_MORPH_COLS) {
    const val = String(row[col] || "").trim();
    if (!val || val === "0" || val === "na" || val === "u") continue;
    parts.push(`${col}=${val}`);
  }
  return parts.length ? parts.join("|") : null;
}

/**
 * Deterministic algorithmic phonetic transliteration from diacritized Uthmani Arabic.
 * Purely mechanical Unicode-to-Latin mapping (zero external unlicensed transliteration text).
 */
const AR_CONS = {
  "ء": "ʾ", "أ": "ʾ", "إ": "ʾ", "ؤ": "ʾ", "ئ": "ʾ", "آ": "ʾā",
  "ا": "ā", "ٱ": "", "ب": "b", "ت": "t", "ث": "th", "ج": "j",
  "ح": "ḥ", "خ": "kh", "د": "d", "ذ": "dh", "ر": "r", "ز": "z",
  "س": "s", "ش": "sh", "ص": "ṣ", "ض": "ḍ", "ط": "ṭ", "ظ": "ẓ",
  "ع": "ʿ", "غ": "gh", "ف": "f", "ق": "q", "ك": "k", "ل": "l",
  "م": "m", "ن": "n", "ه": "h", "و": "w", "ي": "y", "ى": "ā", "ة": "h",
};
const AR_VOWELS = {
  "\u064E": "a", "\u064F": "u", "\u0650": "i",
  "\u064B": "an", "\u064C": "un", "\u064D": "in",
  "\u0670": "ā",
};
const SUN_LETTERS = new Set(["ت", "ث", "د", "ذ", "ر", "ز", "س", "ش", "ص", "ض", "ط", "ظ", "ل", "ن"]);

function transliterateArabicWord(word) {
  // Strip waqf marks & tatweel
  const w = word.replace(/[\u06D6-\u06ED\u0640\u0653\u0654\u0655\u06DF-\u06E4]/g, "");
  if (!w) return "";
  let out = "";
  const chars = [...w];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const next = chars[i + 1] || "";
    const next2 = chars[i + 2] || "";

    // Definite article al- / sun-letter assimilation
    if (i === 0 && (ch === "ٱ" || ch === "ا") && next === "ل") {
      const afterLamIdx = next2 === "\u0652" ? 3 : 2;
      const sunChar = chars[afterLamIdx] || "";
      if (SUN_LETTERS.has(sunChar) && chars[afterLamIdx + 1] === "\u0651") {
        const sc = AR_CONS[sunChar] || "";
        out += `a${sc}-`;
        i = afterLamIdx - 1;
        continue;
      }
      if (next2 === "\u0652") {
        out += "al-";
        i = 2;
        continue;
      }
    }

    if (ch === "\u0651") {
      // Shadda: double previous consonant if possible
      const prevCons = chars[i - 1];
      if (prevCons && AR_CONS[prevCons] && AR_CONS[prevCons].length <= 2) {
        out += AR_CONS[prevCons];
      }
      continue;
    }
    if (ch === "\u0652") continue; // sukun
    if (AR_VOWELS[ch]) {
      out += AR_VOWELS[ch];
      continue;
    }
    // Long vowels: a + ا -> ā, i + ي (unvoweled) -> ī, u + و (unvoweled) -> ū
    if (ch === "ا" && out.endsWith("a") && !AR_VOWELS[next] && next !== "\u0651") {
      out = out.slice(0, -1) + "ā";
      continue;
    }
    if (ch === "ي" && out.endsWith("i") && (!next || next === "\u0652" || (!AR_VOWELS[next] && next !== "\u0651"))) {
      out = out.slice(0, -1) + "ī";
      continue;
    }
    if (ch === "و" && out.endsWith("u") && (!next || next === "\u0652" || (!AR_VOWELS[next] && next !== "\u0651"))) {
      out = out.slice(0, -1) + "ū";
      continue;
    }
    if (ch === "ى" && out.endsWith("a")) {
      out = out.slice(0, -1) + "ā";
      continue;
    }
    if (ch === "ة" && (next === "\u064E" || next === "\u064F" || next === "\u0650" || next === "\u064B" || next === "\u064C" || next === "\u064D")) {
      out += "t";
      continue;
    }
    if (AR_CONS[ch] !== undefined) {
      out += AR_CONS[ch];
    }
  }
  return out.replace(/^ʾ([auiāīū])/, "$1").replace(/--+/g, "-").trim() || word;
}

function transliterateVerse(arVerse) {
  return arVerse
    .split(/\s+/)
    .map(transliterateArabicWord)
    .filter(Boolean)
    .join(" ");
}

function makeProvenance(sourceId, entryRef) {
  const reg = APPROVED_CORPUS_SOURCES[sourceId];
  return {
    sourceId,
    entryRef,
    license: reg.license,
    url: reg.url,
  };
}

async function main() {
  const [tanzilTxt, yaRaw, pkRaw, maqamCsv] = await Promise.all([
    fetchCached(SOURCES.tanzilUrl, "tanzil-uthmani-v1.1.txt"),
    fetchCached(SOURCES.yusufAliUrl, "en.yusufali.json"),
    fetchCached(SOURCES.pickthallUrl, "en.pickthall.json"),
    fetchCached(SOURCES.maqamUrl, "maqam-dataset.csv"),
  ]);

  // 1. Parse Tanzil Uthmani v1.1 (surah|ayah|text)
  const tanzilMap = new Map();
  let tanzilCount = 0;
  for (const line of tanzilTxt.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const parts = trimmed.split("|");
    if (parts.length < 3) continue;
    const s = Number(parts[0]);
    const a = Number(parts[1]);
    const txt = parts.slice(2).join("|").replace(/^\uFEFF/, "").trim();
    if (s >= 1 && s <= 114 && a >= 1 && txt) {
      tanzilMap.set(`${s}:${a}`, txt);
      tanzilCount++;
    }
  }
  if (tanzilCount !== 6236) {
    throw new Error(`Expected 6,236 Tanzil verses, got ${tanzilCount}`);
  }
  const CANONICAL_BASMALA = tanzilMap.get("1:1");
  console.log(`Parsed Tanzil Uthmani v1.1: ${tanzilCount} verses (Basmala: ${CANONICAL_BASMALA})`);

  // 2. Parse Yusuf Ali (1934 PD) & Pickthall (1930 PD)
  const yaJson = JSON.parse(yaRaw);
  const pkJson = JSON.parse(pkRaw);
  if (yaJson.code !== 200 || pkJson.code !== 200) {
    throw new Error("Failed to parse PD translation JSONs");
  }
  const surahMeta = new Map();
  const yaMap = new Map();
  const pkMap = new Map();
  for (const s of yaJson.data.surahs) {
    surahMeta.set(s.number, {
      surah: s.number,
      nameAr: s.name,
      nameEn: s.englishName,
      revelationType: s.revelationType === "Medinan" ? "Medinan" : "Meccan",
      ayahCount: s.ayahs.length,
    });
    for (const a of s.ayahs) {
      yaMap.set(`${s.number}:${a.numberInSurah}`, String(a.text || "").trim());
    }
  }
  for (const s of pkJson.data.surahs) {
    for (const a of s.ayahs) {
      pkMap.set(`${s.number}:${a.numberInSurah}`, String(a.text || "").trim());
    }
  }
  // Empirically verify 1934 PD Yusuf Ali & 1930 PD Pickthall signatures
  if (!yaMap.get("2:255")?.includes("permitteth") || !yaMap.get("1:5")?.includes("Thee do we worship")) {
    throw new Error("Yusuf Ali PD edition signature check failed!");
  }
  if (!pkMap.get("2:255")?.includes("overtaketh") || !pkMap.get("1:1")?.includes("Beneficent")) {
    throw new Error("Pickthall PD edition signature check failed!");
  }
  console.log(`Verified PD translations: Yusuf Ali (1934) = ${yaMap.size} verses, Pickthall (1930) = ${pkMap.size} verses`);

  // 3. Parse CAMeL-Lab MAQAM (CC BY 4.0)
  const maqamRows = parseCsv(maqamCsv);
  if (maqamRows.length !== 77429) {
    console.warn(`Note: MAQAM row count = ${maqamRows.length}`);
  }
  const maqamByVerse = new Map();
  const concordanceByRoot = new Map(); // rootSpaced -> { root, lemmas: Set, verses: Set, refs: [] }
  let rootTaggedCount = 0;

  for (const r of maqamRows) {
    const s = Number(r.surah_index);
    const a = Number(r.verse_index);
    if (!(s >= 1 && s <= 114 && a >= 1)) continue;
    const key = `${s}:${a}`;
    let list = maqamByVerse.get(key);
    if (!list) {
      list = [];
      maqamByVerse.set(key, list);
    }
    const wIdx = list.length;
    // Strip leading standalone waqf mark attached by MAQAM tokenization so word tokens stay clean
    const rawSurface = String(r.tanzil_diac_uthmani || r.tanzil_diac_imlaay || "").trim();
    const surface = rawSurface.replace(/^[\u06D6-\u06ED]+\s+/, "").trim() || rawSurface;
    const root = cleanRoot(r.root);
    const lex = cleanLex(r.lex);
    const pos = cleanPos(r.pos);
    const gloss = cleanGloss(r.stemgloss);
    const morph = packMaqamMorph(r);

    list.push([surface, root, lex, pos, gloss, morph]);

    if (root) {
      rootTaggedCount++;
      let entry = concordanceByRoot.get(root);
      if (!entry) {
        entry = { root, lemmas: new Set(), verses: new Set(), refs: [] };
        concordanceByRoot.set(root, entry);
      }
      if (lex && entry.lemmas.size < 24) entry.lemmas.add(lex);
      entry.verses.add(key);
      entry.refs.push([s, a, wIdx, surface, gloss]);
    }
  }
  console.log(
    `Parsed CAMeL-Lab MAQAM: ${maqamRows.length} tokens across ${maqamByVerse.size} verses, ${rootTaggedCount} root-tagged tokens, ${concordanceByRoot.size} unique roots`
  );

  // 4. Write 114 lazy per-surah static JSON chunks + build offline search index
  fs.mkdirSync(surahDir, { recursive: true });
  fs.mkdirSync(concDir, { recursive: true });

  const searchVerses = [];
  const surahSizes = [];
  let totalSurahRaw = 0;
  let totalSurahGz = 0;

  for (let sNum = 1; sNum <= 114; sNum++) {
    const meta = surahMeta.get(sNum);
    if (!meta) throw new Error(`Missing metadata for surah ${sNum}`);
    const hasBasmalaBanner = sNum !== 1 && sNum !== 9;
    const verses = [];

    for (let aNum = 1; aNum <= meta.ayahCount; aNum++) {
      const key = `${sNum}:${aNum}`;
      let ar = tanzilMap.get(key);
      if (!ar) throw new Error(`Missing Tanzil text for ${key}`);
      // For Surahs 2..114 except 9, Tanzil txt-2 prepends the canonical Basmala to Ayah 1;
      // hoist it cleanly to the surah-level `basmala` field so Ayah 1 aligns 1-to-1 with MAQAM words.
      if (hasBasmalaBanner && aNum === 1 && ar.startsWith(CANONICAL_BASMALA)) {
        const stripped = ar.slice(CANONICAL_BASMALA.length).trim();
        if (stripped) ar = stripped;
      }
      const ya = yaMap.get(key);
      const pk = pkMap.get(key);
      const words = maqamByVerse.get(key);
      if (!ya || !pk || !words || !words.length) {
        throw new Error(`Incomplete data for ${key}`);
      }
      const tr = transliterateVerse(ar);
      verses.push({ n: aNum, ar, tr, ya, pk, w: words });

      const uniqueRoots = [...new Set(words.map((w) => w[1]).filter(Boolean))].join("|");
      searchVerses.push([sNum, aNum, toPlainArabic(ar), ar, ya, pk, uniqueRoots]);
    }

    const chunk = {
      schemaVersion: 1,
      kind: "quran-surah",
      surah: sNum,
      nameAr: meta.nameAr,
      nameEn: meta.nameEn,
      revelationType: meta.revelationType,
      ayahCount: meta.ayahCount,
      basmala: hasBasmalaBanner ? CANONICAL_BASMALA : null,
      generatedAt: GENERATED_AT,
      sources: [
        "tanzil-uthmani-ccby3",
        "yusufali-1934-pd",
        "pickthall-1930-pd",
        "camel-maqam-ccby4",
      ],
      provenance: [
        makeProvenance("tanzil-uthmani-ccby3", `Surah ${sNum} (1-${meta.ayahCount}) verbatim Uthmani v1.1`),
        makeProvenance("yusufali-1934-pd", `Surah ${sNum} (1-${meta.ayahCount}) 1934 original edition`),
        makeProvenance("pickthall-1930-pd", `Surah ${sNum} (1-${meta.ayahCount}) 1930 first edition`),
        makeProvenance("camel-maqam-ccby4", `Surah ${sNum} word morphology & roots (MAQAM Dataset.csv)`),
      ],
      verses,
    };

    QuranSurahChunkSchema.parse(chunk);
    const jsonStr = JSON.stringify(chunk);
    const outPath = path.join(surahDir, `${sNum}.json`);
    fs.writeFileSync(outPath, jsonStr, "utf8");
    const rawBytes = Buffer.byteLength(jsonStr, "utf8");
    const gzBytes = zlib.gzipSync(jsonStr).length;
    totalSurahRaw += rawBytes;
    totalSurahGz += gzBytes;
    surahSizes.push({ sNum, rawBytes, gzBytes });
  }

  // 5. Write offline multi-script search index (`public/data/quran/search-index.json`)
  const searchIndex = {
    schemaVersion: 1,
    kind: "quran-search-index",
    verseCount: searchVerses.length,
    generatedAt: GENERATED_AT,
    sources: [
      "tanzil-uthmani-ccby3",
      "yusufali-1934-pd",
      "pickthall-1930-pd",
      "camel-maqam-ccby4",
    ],
    provenance: [
      makeProvenance("tanzil-uthmani-ccby3", "Full Qur'an 6,236 verses (Surahs 1-114)"),
      makeProvenance("yusufali-1934-pd", "Full Qur'an 6,236 verses (1934 original edition)"),
      makeProvenance("pickthall-1930-pd", "Full Qur'an 6,236 verses (1930 first edition)"),
      makeProvenance("camel-maqam-ccby4", "Per-verse unique root index (MAQAM Dataset.csv)"),
    ],
    verses: searchVerses,
  };
  QuranSearchIndexSchema.parse(searchIndex);
  const searchStr = JSON.stringify(searchIndex);
  fs.writeFileSync(path.join(quranRoot, "search-index.json"), searchStr, "utf8");
  const searchRaw = Buffer.byteLength(searchStr, "utf8");
  const searchGz = zlib.gzipSync(searchStr).length;

  // 6. Write per-first-radical Arabic Root Concordance chunks (`public/data/quran/concordance/<letter>.json`)
  const byBucket = new Map();
  for (const [root, entry] of concordanceByRoot.entries()) {
    const bucket = firstRootBucket(root);
    let map = byBucket.get(bucket);
    if (!map) {
      map = {};
      byBucket.set(bucket, map);
    }
    map[root] = {
      root,
      count: entry.refs.length,
      verseCount: entry.verses.size,
      lemmas: [...entry.lemmas],
      refs: entry.refs,
    };
  }

  const sortedLetters = [...byBucket.keys()].sort((a, b) => a.localeCompare(b, "ar"));
  let totalConcRaw = 0;
  let totalConcGz = 0;
  for (const letter of sortedLetters) {
    const rootsObj = byBucket.get(letter);
    // Deterministic key order
    const orderedRoots = {};
    for (const k of Object.keys(rootsObj).sort((a, b) => a.localeCompare(b, "ar"))) {
      orderedRoots[k] = rootsObj[k];
    }
    const rootCount = Object.keys(orderedRoots).length;
    const chunk = {
      schemaVersion: 1,
      kind: "quran-root-concordance",
      letter,
      generatedAt: GENERATED_AT,
      sources: ["camel-maqam-ccby4", "tanzil-uthmani-ccby3"],
      provenance: [
        makeProvenance("camel-maqam-ccby4", `Roots starting with ${letter} (${rootCount} roots, MAQAM Dataset.csv)`),
        makeProvenance("tanzil-uthmani-ccby3", "Verse reference coordinates & Uthmani word forms (Tanzil v1.1)"),
      ],
      roots: orderedRoots,
    };
    RootConcordanceChunkSchema.parse(chunk);
    const str = JSON.stringify(chunk);
    fs.writeFileSync(path.join(concDir, `${letter}.json`), str, "utf8");
    totalConcRaw += Buffer.byteLength(str, "utf8");
    totalConcGz += zlib.gzipSync(str).length;
  }

  // 7. Update public/data/manifest.json
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const existingTafsir = manifest.quran?.tafsir;
  manifest.generatedAt = GENERATED_AT;
  manifest.quran = {
    surahs: Array.from({ length: 114 }, (_, i) => String(i + 1)),
    searchIndex: true,
    concordance: sortedLetters,
    ...(existingTafsir ? { tafsir: existingTafsir } : {}),
  };
  const newSources = [
    "tanzil-uthmani-ccby3",
    "yusufali-1934-pd",
    "pickthall-1930-pd",
    "camel-maqam-ccby4",
  ];
  for (const s of newSources) {
    if (!manifest.sources.includes(s)) manifest.sources.push(s);
  }
  CorpusManifestSchema.parse(manifest);
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");

  const largestSurah = surahSizes.reduce((a, b) => (b.gzBytes > a.gzBytes ? b : a));
  const smallestSurah = surahSizes.reduce((a, b) => (b.gzBytes < a.gzBytes ? b : a));
  console.log("\n=== Phase B Offline Qur'an & MAQAM ETL Complete ===");
  console.log(
    `114 Surah chunks: ${(totalSurahRaw / 1024).toFixed(1)} KB raw / ${(totalSurahGz / 1024).toFixed(1)} KB gz ` +
      `(smallest: Surah ${smallestSurah.sNum} ${(smallestSurah.gzBytes / 1024).toFixed(1)} KB gz; largest: Surah ${largestSurah.sNum} ${(largestSurah.gzBytes / 1024).toFixed(1)} KB gz)`
  );
  console.log(`Offline Search Index (6,236 verses): ${(searchRaw / 1024).toFixed(1)} KB raw / ${(searchGz / 1024).toFixed(1)} KB gz`);
  console.log(
    `${sortedLetters.length} Root Concordance chunks (${concordanceByRoot.size} roots, ${rootTaggedCount} refs): ` +
      `${(totalConcRaw / 1024).toFixed(1)} KB raw / ${(totalConcGz / 1024).toFixed(1)} KB gz`
  );
}

main().catch((err) => {
  console.error("Phase B ETL failed:", err);
  process.exit(1);
});
