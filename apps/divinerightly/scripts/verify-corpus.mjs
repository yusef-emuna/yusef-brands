import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import {
  APPROVED_CORPUS_SOURCES,
  APPROVED_CORPUS_SOURCE_IDS,
  AudioTimestampChunkSchema,
  ChapterMorphChunkSchema,
  CorpusManifestSchema,
  HadithCollectionsChunkSchema,
  LexiconChunkSchema,
  LexiconIndexSchema,
  QuranSearchIndexSchema,
  QuranSurahChunkSchema,
  QuranTafsirChunkSchema,
  RootConcordanceChunkSchema,
} from "../../../packages/content-schemas/dist/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(appRoot, "../..");
const decisionsPath = path.join(repoRoot, "DECISIONS.md");
const dataRoot = path.join(appRoot, "public", "data");
const manifestPath = path.join(dataRoot, "manifest.json");
const fixturesPath = path.join(__dirname, "fixtures", "phase2a-provenance.fixtures.json");
const indexHtmlPath = path.join(appRoot, "index.html");

const SCHEMAS = {
  lexicon: LexiconChunkSchema,
  "lexicon-index": LexiconIndexSchema,
  morph: ChapterMorphChunkSchema,
  timestamps: AudioTimestampChunkSchema,
  "hadith-collections": HadithCollectionsChunkSchema,
  "quran-surah": QuranSurahChunkSchema,
  "quran-search-index": QuranSearchIndexSchema,
  "quran-root-concordance": RootConcordanceChunkSchema,
  "quran-tafsir": QuranTafsirChunkSchema,
};

function fail(msg) {
  console.error(`CORPUS PROVENANCE GATE FAILED: ${msg}`);
  process.exit(1);
}

// 1. Cross-check APPROVED_CORPUS_SOURCE_IDS against DECISIONS.md registry (prevents code/doc drift)
const decisionsText = fs.readFileSync(decisionsPath, "utf8");
const regStart = decisionsText.indexOf("### Approved Track 2 `sourceId` Registry");
if (regStart === -1) {
  fail("Missing '### Approved Track 2 `sourceId` Registry' section in DECISIONS.md");
}
const regEnd = decisionsText.indexOf("\n---", regStart);
const registrySection = regEnd === -1 ? decisionsText.slice(regStart) : decisionsText.slice(regStart, regEnd);

const loggedIds = new Set(
  [...registrySection.matchAll(/^- `([a-z0-9-]+)`\s+—/gm)].map((m) => m[1])
);

for (const id of APPROVED_CORPUS_SOURCE_IDS) {
  if (!loggedIds.has(id)) {
    fail(`Approved schema sourceId "${id}" is NOT logged in DECISIONS.md Approved Track 2 Registry`);
  }
  const lic = APPROVED_CORPUS_SOURCES[id].license;
  if (/BY-SA|GPL|AGPL|\bNC\b|Non-?Commercial/i.test(lic)) {
    fail(`ShareAlike/copyleft/NC license "${lic}" is prohibited in APPROVED_CORPUS_SOURCES ("${id}")`);
  }
}
for (const id of loggedIds) {
  if (!APPROVED_CORPUS_SOURCE_IDS.includes(id)) {
    fail(`DECISIONS.md lists sourceId "${id}" that is missing from packages/content-schemas APPROVED_CORPUS_SOURCES`);
  }
}
console.log(`PASS | DECISIONS.md <-> content-schemas registry synced (${APPROVED_CORPUS_SOURCE_IDS.length} approved sources, 0 ShareAlike, 0 NC)`);

// 2. Validate positive & negative provenance fixtures (proves gate rejects unlogged/rejected sources)
const fixtures = JSON.parse(fs.readFileSync(fixturesPath, "utf8"));
for (const item of fixtures.valid) {
  const schema = SCHEMAS[item.schema];
  if (!schema) fail(`Unknown fixture schema "${item.schema}"`);
  const parsed = schema.safeParse(item.payload);
  if (!parsed.success) {
    fail(`Valid fixture failed ("${item.label}"): ${parsed.error.message}`);
  }
}
for (const item of fixtures.invalid) {
  const schema = SCHEMAS[item.schema];
  if (!schema) fail(`Unknown fixture schema "${item.schema}"`);
  const parsed = schema.safeParse(item.payload);
  if (parsed.success) {
    fail(`Negative fixture was NOT rejected ("${item.label}") — provenance gate is broken!`);
  }
}
console.log(
  `PASS | Provenance gate self-tests (${fixtures.valid.length}/${fixtures.valid.length} valid accepted, ${fixtures.invalid.length}/${fixtures.invalid.length} unlogged/rejected blocked)`
);

// 3. Validate public/data/manifest.json and every static corpus chunk under public/data/
if (!fs.existsSync(manifestPath)) {
  fail(`Missing corpus manifest at ${manifestPath}`);
}
const manifestRaw = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const manifestRes = CorpusManifestSchema.safeParse(manifestRaw);
if (!manifestRes.success) {
  fail(`Invalid public/data/manifest.json: ${manifestRes.error.message}`);
}
const manifest = manifestRes.data;

function collectJsonFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectJsonFiles(full, out);
    else if (entry.isFile() && entry.name.endsWith(".json")) out.push(full);
  }
  return out;
}

const declaredRelPaths = new Set();
for (const script of ["ar", "he", "el"]) {
  if (manifest.lexiconIndex && manifest.lexiconIndex[script]) {
    declaredRelPaths.add(path.join("lexicon", script, "index.json"));
  }
  for (const letter of manifest.lexicon[script]) {
    declaredRelPaths.add(path.join("lexicon", script, `${letter}.json`));
  }
  for (const chap of manifest.morph[script]) {
    declaredRelPaths.add(path.join("morph", script, `${chap}.json`));
  }
  for (const [reciter, chapters] of Object.entries(manifest.timestamps[script])) {
    for (const chap of chapters) {
      declaredRelPaths.add(path.join("timestamps", script, reciter, `${chap}.json`));
    }
  }
}
if (Array.isArray(manifest.hadith)) {
  for (const name of manifest.hadith) {
    declaredRelPaths.add(path.join("hadith", `${name}.json`));
  }
}
if (manifest.quran) {
  for (const s of manifest.quran.surahs) {
    declaredRelPaths.add(path.join("quran", "surah", `${s}.json`));
  }
  if (manifest.quran.searchIndex) {
    declaredRelPaths.add(path.join("quran", "search-index.json"));
  }
  for (const letter of manifest.quran.concordance) {
    declaredRelPaths.add(path.join("quran", "concordance", `${letter}.json`));
  }
  if (manifest.quran.tafsir) {
    for (const [editionKey, editionMeta] of Object.entries(manifest.quran.tafsir)) {
      for (const s of editionMeta.surahs) {
        declaredRelPaths.add(path.join("quran", "tafsir", editionKey, `${s}.json`));
      }
    }
  }
}

for (const rel of declaredRelPaths) {
  const full = path.join(dataRoot, rel);
  if (!fs.existsSync(full)) {
    fail(`manifest.json declares missing corpus chunk: ${rel}`);
  }
}

const diskFiles = collectJsonFiles(dataRoot).filter((f) => path.resolve(f) !== path.resolve(manifestPath));
const lexiconChunksByKey = new Map();
const lexiconIndexes = [];
let validatedChunks = 0;
let totalEntries = 0;
let timestampChunks = 0;
let hadithVerifiedCount = 0;
let hadithHiddenCount = 0;
let quranSurahChunks = 0;
let quranVerseTotal = 0;
let concordanceChunks = 0;
let concordanceRootsTotal = 0;
let searchIndexVerses = 0;
let tafsirChunks = 0;
let tafsirVerseTotal = 0;

for (const file of diskFiles) {
  const rel = path.relative(dataRoot, file);
  if (!declaredRelPaths.has(rel)) {
    fail(`Undeclared corpus JSON file on disk (not in manifest.json): ${rel}`);
  }
  const json = JSON.parse(fs.readFileSync(file, "utf8"));
  const schema = SCHEMAS[json.kind];
  if (!schema) {
    fail(`Unknown chunk kind "${json.kind}" in ${rel}`);
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    fail(`Corpus chunk failed provenance/schema validation (${rel}): ${parsed.error.message}`);
  }
  const data = parsed.data;
  for (const srcId of data.sources) {
    if (!manifest.sources.includes(srcId)) {
      fail(`Chunk ${rel} cites source "${srcId}" missing from manifest.sources`);
    }
  }
  if (data.kind === "lexicon") {
    lexiconChunksByKey.set(`${data.script}:${data.letter}`, data);
    totalEntries += Object.keys(data.entries).length;
  } else if (data.kind === "lexicon-index") {
    lexiconIndexes.push({ rel, data });
  } else if (data.kind === "timestamps") {
    timestampChunks++;
  } else if (data.kind === "hadith-collections") {
    for (const entries of Object.values(data.collections)) {
      for (const entry of entries) {
        if (entry.verified) hadithVerifiedCount++;
        else hadithHiddenCount++;
      }
    }
  } else if (data.kind === "quran-surah") {
    quranSurahChunks++;
    quranVerseTotal += data.verses.length;
  } else if (data.kind === "quran-search-index") {
    searchIndexVerses = data.verses.length;
  } else if (data.kind === "quran-root-concordance") {
    concordanceChunks++;
    concordanceRootsTotal += Object.keys(data.roots).length;
  } else if (data.kind === "quran-tafsir") {
    tafsirChunks++;
    tafsirVerseTotal += Object.keys(data.verses).length;
  }
  validatedChunks++;
}

// Verify referential integrity between lexicon-index surface forms and actual letter chunks
for (const { rel, data } of lexiconIndexes) {
  for (const [surface, [entryId, letter]] of Object.entries(data.forms)) {
    const chunk = lexiconChunksByKey.get(`${data.script}:${letter}`);
    if (!chunk) {
      fail(`${rel}: surface form "${surface}" points to missing letter chunk "${data.script}:${letter}"`);
    }
    if (!chunk.entries[entryId]) {
      fail(`${rel}: surface form "${surface}" points to missing entry "${entryId}" in letter chunk "${letter}"`);
    }
  }
}

const tafsirSummary = tafsirChunks > 0 ? `, ${tafsirChunks} tafsir chunks (${tafsirVerseTotal} entries)` : "";
const quranSummary = quranSurahChunks > 0
  ? `, ${quranSurahChunks} offline Qur'an surahs (${quranVerseTotal} verses), ${searchIndexVerses} indexed verses, ${concordanceChunks} root concordance chunks (${concordanceRootsTotal} roots)${tafsirSummary}`
  : "";

console.log(
  `PASS | public/data/manifest.json valid (${validatedChunks} chunks validated, ${totalEntries} provenance-tagged lexicon entries, ${lexiconIndexes.length} surface indexes, ${timestampChunks} timestamp chunks, ${hadithVerifiedCount} verified / ${hadithHiddenCount} hidden Hadith refs${quranSummary})`
);

// 4. Verify Greek 'εν' vs 'h:εν' disambiguation & zero duplicate keys in index.html
const html = fs.readFileSync(indexHtmlPath, "utf8");
const lexBlockMatch = html.match(/Sanctuary\.GREEK_LEXICON\s*=\s*(\{[\s\S]*?\n      \});/);
if (!lexBlockMatch) {
  fail("Sanctuary.GREEK_LEXICON block not found in apps/divinerightly/index.html");
}
const rawKeys = [...lexBlockMatch[1].matchAll(/^\s*'([^']+)'\s*:/gm)].map((m) => m[1]);
const seenKeys = new Set();
for (const k of rawKeys) {
  if (seenKeys.has(k)) {
    fail(`Duplicate key '${k}' detected in Sanctuary.GREEK_LEXICON`);
  }
  seenKeys.add(k);
}

const trFnMatch = html.match(/Sanctuary\.Utils\.transliterateGreekWord\s*=\s*function\s*\(rawWord\)\s*\{[\s\S]*?\n      \};/);
const anFnMatch = html.match(/Sanctuary\.Utils\.analyzeGreekWord\s*=\s*function\s*\(rawWord\)\s*\{[\s\S]*?\n      \};/);
if (!trFnMatch || !anFnMatch) {
  fail("Greek transliteration/analysis functions not found in apps/divinerightly/index.html");
}

const sandbox = { Sanctuary: { Utils: {}, MorphStore: null } };
vm.runInNewContext(
  `${lexBlockMatch[0]}\n${trFnMatch[0]}\n${anFnMatch[0]}`,
  sandbox
);

const enCap = sandbox.Sanctuary.Utils.analyzeGreekWord("Ἐν");
const enLow = sandbox.Sanctuary.Utils.analyzeGreekWord("ἐν");
const henAcute = sandbox.Sanctuary.Utils.analyzeGreekWord("ἕν");
const henGrave = sandbox.Sanctuary.Utils.analyzeGreekWord("ἓν");

if (!enCap.root.includes("G1722") || !enLow.root.includes("G1722")) {
  fail(`Greek smooth-breathing Ἐν/ἐν failed to resolve to G1722 (got ${enCap.root} / ${enLow.root})`);
}
if (!henAcute.root.includes("G1520") || !henGrave.root.includes("G1520")) {
  fail(`Greek rough-breathing ἕν/ἓν failed to resolve to G1520 (got ${henAcute.root} / ${henGrave.root})`);
}
console.log(
  `PASS | Greek breathing disambiguation verified (Ἐν -> ${enCap.root}, ἕν -> ${henAcute.root}; ${rawKeys.length} unique keys, 0 duplicates)`
);
