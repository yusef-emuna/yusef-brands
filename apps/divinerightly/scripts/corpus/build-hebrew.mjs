import fs from "node:fs";
import path from "node:path";
import {
  GENERATED_AT,
  PUBLIC_DATA_ROOT,
  UPSTREAM_PINS,
  cleanText,
  ensureSourceFile,
  extractAssocFromGlosses,
  sortObjectKeys,
  truncateClean,
  writeCompactDeterministicJson,
} from "./sources.mjs";

const TORAH_BOOKS = new Set(["Gen", "Exod", "Lev", "Num", "Deut"]);
const TANAKH_BOOKS = [
  // Torah (5)
  "Gen", "Exod", "Lev", "Num", "Deut",
  // Nevi'im (21)
  "Josh", "Judg", "1Sam", "2Sam", "1Kgs", "2Kgs", "Isa", "Jer", "Ezek",
  "Hos", "Joel", "Amos", "Obad", "Jonah", "Mic", "Nah", "Hab", "Zeph", "Hag", "Zech", "Mal",
  // Ketuvim (13)
  "Ps", "Prov", "Job", "Song", "Ruth", "Lam", "Eccl", "Esth", "Dan", "Ezra", "Neh", "1Chr", "2Chr",
];

/**
 * Strip Hebrew cantillation + vowel marks (niqqud) WITHOUT running Unicode NFC normalization
 * (OSHB README explicitly warns against NFC normalization on WLC Hebrew strings).
 */
function stripHebrewPoints(str) {
  return String(str || "")
    .replace(/[\u0591-\u05C7]/g, "")
    .replace(/[/־׃\s.,;:!?()\[\]]/g, "")
    .trim();
}

/** Normalize final Hebrew letters to base letter only for initial-letter chunk routing. */
function hebrewInitialLetter(consonantal) {
  const first = String(consonantal || "").replace(/[^\u05D0-\u05EA]/g, "").charAt(0);
  const finals = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };
  return finals[first] || first;
}

const HEBREW_POS_MAP = {
  "H:V": "Verb",
  "H:N-M": "Noun · Masculine",
  "H:N-F": "Noun · Feminine",
  "H:N": "Noun",
  "H:N-M-P": "Proper Name · Masculine",
  "H:N-F-P": "Proper Name · Feminine",
  "H:N-P": "Proper Name",
  "H:N-M-L": "Place Name",
  "H:N-F-L": "Place Name",
  "H:N-L": "Place Name",
  "H:N-M-T": "Title / Gentilic",
  "H:N-M-G": "People / Gentilic",
  "H:A": "Adjective",
  "H:Adv": "Adverb",
  "H:Prep": "Preposition",
  "H:Conj": "Conjunction",
  "H:Pron": "Pronoun",
  "H:P": "Pronoun",
  "H:Part": "Particle",
  "H:Intj": "Interjection",
  "H:Num": "Numeral",
  "H:Art": "Definite Article",
  "H:Neg": "Negative Particle",
  "H:Rel": "Relative Particle",
  "H:Dir": "Direct Object Marker",
  "H:Interr": "Interrogative",
  "N:N-M-P": "Proper Name · Masculine",
  "N:N-F-P": "Proper Name · Feminine",
  "N:N--L": "Place Name",
  "N:N--PG": "People / Group",
  "N:N--T": "Title",
};

function mapHebrewPos(tbeshPos, strongPos) {
  if (tbeshPos && HEBREW_POS_MAP[tbeshPos]) return HEBREW_POS_MAP[tbeshPos];
  if (tbeshPos) {
    if (tbeshPos.includes(":V")) return "Verb";
    if (tbeshPos.includes(":N-M-P") || tbeshPos.includes("N-M-P")) return "Proper Name · Masculine";
    if (tbeshPos.includes(":N-F-P") || tbeshPos.includes("N-F-P")) return "Proper Name · Feminine";
    if (tbeshPos.includes("-L")) return "Place Name";
    if (tbeshPos.includes(":N-M")) return "Noun · Masculine";
    if (tbeshPos.includes(":N-F")) return "Noun · Feminine";
    if (tbeshPos.includes(":N")) return "Noun";
    if (tbeshPos.includes(":A")) return "Adjective";
    if (tbeshPos.includes(":Prep")) return "Preposition";
    if (tbeshPos.includes(":Conj")) return "Conjunction";
    if (tbeshPos.includes(":Adv")) return "Adverb";
    if (tbeshPos.includes(":Pron") || tbeshPos.includes(":P")) return "Pronoun";
  }
  const s = String(strongPos || "").toLowerCase();
  if (s === "v") return "Verb";
  if (s.startsWith("n-pr")) return "Proper Name";
  if (s === "n-m") return "Noun · Masculine";
  if (s === "n-f") return "Noun · Feminine";
  if (s.startsWith("n")) return "Noun";
  if (s.startsWith("a")) return "Adjective";
  if (s.startsWith("prep")) return "Preposition";
  if (s.startsWith("conj")) return "Conjunction";
  if (s.startsWith("adv")) return "Adverb";
  if (s.startsWith("pron")) return "Pronoun";
  return "Biblical Hebrew Lexeme";
}

function extractBinyanim(text) {
  const binyanim = ["Qal", "Niphal", "Piel", "Pual", "Hiphil", "Hophal", "Hithpael", "Polel", "Hithpolel"];
  const found = binyanim.filter((b) => new RegExp(`\\(${b}\\)`, "i").test(String(text || "")));
  return found.length ? found.join(" / ") : null;
}

function parseHebrewStrong(xmlPath) {
  const xml = fs.readFileSync(xmlPath, "utf8");
  const map = new Map();
  const re = /<entry id="H(\d+)">([\s\S]*?)<\/entry>/g;
  let m;
  while ((m = re.exec(xml))) {
    const num = Number(m[1]);
    const body = m[2];
    const wMatch = body.match(/<w\b([^>]*)>([\s\S]*?)<\/w>/);
    const attrs = wMatch ? wMatch[1] : "";
    const lemma = wMatch ? cleanText(wMatch[2]) : "";
    const xlit = (attrs.match(/xlit="([^"]+)"/) || [])[1] || "";
    const pos = (attrs.match(/pos="([^"]+)"/) || [])[1] || "";
    const sourceMatch = body.match(/<source>([\s\S]*?)<\/source>/);
    const meaningMatch = body.match(/<meaning>([\s\S]*?)<\/meaning>/);
    const sourceNoteRaw = sourceMatch
      ? cleanText(
          sourceMatch[1].replace(
            /<w src="H(\d+)">([\s\S]*?)<\/w>/g,
            (_, refNum, txt) => {
              const cleaned = cleanText(txt);
              return /^\d+$/.test(cleaned) ? `H${refNum}` : `${cleaned} (H${refNum})`;
            }
          )
        ).replace(/[;:\s]+$/, "")
      : "";
    const meaningRaw = meaningMatch
      ? cleanText(
          meaningMatch[1].replace(
            /<w src="H(\d+)">([\s\S]*?)<\/w>/g,
            (_, refNum, txt) => {
              const cleaned = cleanText(txt);
              return /^\d+$/.test(cleaned) ? `H${refNum}` : `${cleaned} (H${refNum})`;
            }
          )
        )
      : "";
    const defs = [...(meaningMatch ? meaningMatch[1] : "").matchAll(/<def>([\s\S]*?)<\/def>/g)].map((d) =>
      cleanText(d[1])
    );
    const refs = [...(sourceMatch ? sourceMatch[1] : "").matchAll(/<w src="H(\d+)">([\s\S]*?)<\/w>/g)].map(
      (r) => ({ num: Number(r[1]), text: cleanText(r[2]) })
    );
    map.set(num, {
      num,
      lemma,
      xlit: cleanText(xlit),
      pos,
      sourceNote: sourceNoteRaw,
      meaning: meaningRaw,
      defs,
      refs,
    });
  }
  return map;
}

function parseLexicalIndex(xmlPath) {
  const xml = fs.readFileSync(xmlPath, "utf8");
  const byId = new Map();
  const byStrong = new Map();
  const re = /<entry id="([^"]+)">([\s\S]*?)<\/entry>/g;
  let m;
  while ((m = re.exec(xml))) {
    const id = m[1];
    const body = m[2];
    const wMatch = body.match(/<w\b([^>]*)>([\s\S]*?)<\/w>/);
    const word = wMatch ? cleanText(wMatch[2]) : "";
    const xlit = wMatch ? ((wMatch[1].match(/xlit="([^"]+)"/) || [])[1] || "") : "";
    const defMatch = body.match(/<def>([\s\S]*?)<\/def>/);
    const xrefMatch = body.match(/<xref\b([^>]*)\/>/);
    const bdb = xrefMatch ? ((xrefMatch[1].match(/bdb="([^"]+)"/) || [])[1] || "") : "";
    const strongRaw = xrefMatch ? ((xrefMatch[1].match(/strong="(\d+)"/) || [])[1] || "") : "";
    const etymMatch = body.match(/<etym\b([^>]*)>([\s\S]*?)<\/etym>/);
    const etymType = etymMatch ? ((etymMatch[1].match(/type="([^"]+)"/) || [])[1] || "") : "";
    const etymRoot = etymMatch ? ((etymMatch[1].match(/root="([^"]+)"/) || [])[1] || "") : "";
    const etymVal = etymMatch ? cleanText(etymMatch[2]) : "";

    const rec = {
      id,
      word,
      xlit: cleanText(xlit),
      def: defMatch ? cleanText(defMatch[1]) : "",
      bdb,
      strong: strongRaw ? Number(strongRaw) : null,
      etymType,
      etymRoot,
      etymVal,
    };
    byId.set(id, rec);
    if (rec.strong && !byStrong.has(rec.strong)) {
      byStrong.set(rec.strong, rec);
    }
  }
  return { byId, byStrong };
}

function parseBdb(xmlPath) {
  const xml = fs.readFileSync(xmlPath, "utf8");
  const map = new Map();
  const re = /<entry id="([^"]+)"[^>]*>([\s\S]*?)<\/entry>/g;
  let m;
  while ((m = re.exec(xml))) {
    const id = m[1];
    const body = m[2];
    const defs = [...body.matchAll(/<def>([\s\S]*?)<\/def>/g)]
      .map((d) => cleanText(d[1]))
      .filter(Boolean);
    const senses = [...body.matchAll(/<sense\b[^>]*>([\s\S]*?)<\/sense>/g)]
      .map((s) => cleanText(s[1]))
      .filter((s) => s.length > 1);
    map.set(id, { id, defs, senses });
  }
  return map;
}

function parseTbesh(txtPath) {
  const lines = fs.readFileSync(txtPath, "utf8").split(/\r?\n/);
  const byStrong = new Map();
  for (const line of lines) {
    if (!line || line.startsWith("#") || line.startsWith("$") || line.startsWith("=")) continue;
    const cols = line.split("\t");
    if (cols.length < 7) continue;
    const extId = cols[0].trim();
    const numMatch = extId.match(/^H0*(\d+)([A-Za-z]?)$/);
    if (!numMatch) continue;
    const num = Number(numMatch[1]);
    const rawSuffix = numMatch[2];
    const rankPrio = rawSuffix === "" ? 0 : (rawSuffix === "A" ? 1 : (rawSuffix === "G" ? 2 : (/^[A-Z]$/.test(rawSuffix) ? 3 : 4)));
    const rec = {
      extId,
      num,
      suffix: rawSuffix,
      rankPrio,
      hebrew: cols[3].trim(),
      translit: cols[4].trim(),
      pos: cols[5].trim(),
      gloss: cols[6].trim(),
      meaningHtml: (cols[7] || "").trim(),
      meaningText: cleanText(cols[7] || ""),
    };
    const existing = byStrong.get(num);
    if (!existing || rec.rankPrio < existing.rankPrio) {
      byStrong.set(num, rec);
    }
  }
  return byStrong;
}

function scanTanakhMorphhb(bookEntries) {
  const lemmaCounts = new Map(); // strongNum -> count (full Tanakh)
  const torahLemmaCounts = new Map(); // strongNum -> count (Torah 5 books)
  const surfaceCounts = new Map(); // consonantalSurface -> Map<strongNum, count>
  let corpusTokenTotal = 0;
  let torahTokenTotal = 0;

  for (const { book, filePath } of bookEntries) {
    const isTorah = TORAH_BOOKS.has(book);
    const xml = fs.readFileSync(filePath, "utf8");
    const re = /<w\s+([^>]*)>([\s\S]*?)<\/w>/g;
    let m;
    while ((m = re.exec(xml))) {
      corpusTokenTotal++;
      if (isTorah) torahTokenTotal++;
      const attrs = m[1];
      const rawSurface = m[2];
      const lemmaAttr = (attrs.match(/lemma="([^"]+)"/) || [])[1] || "";
      // Primary lexical Strong's number is the numeric component (e.g. "b/7225" -> 7225, "1254 a" -> 1254)
      const numMatch = lemmaAttr.match(/(?:^|\/)(\d+)/);
      if (!numMatch) continue;
      const strongNum = Number(numMatch[1]);
      lemmaCounts.set(strongNum, (lemmaCounts.get(strongNum) || 0) + 1);
      if (isTorah) torahLemmaCounts.set(strongNum, (torahLemmaCounts.get(strongNum) || 0) + 1);

      const fullSurface = stripHebrewPoints(rawSurface);
      const parts = rawSurface.split("/");
      const stemSurface = stripHebrewPoints(parts[parts.length - 1]);

      for (const form of [fullSurface, stemSurface]) {
        if (!form || !/[\u05D0-\u05EA]/.test(form)) continue;
        let inner = surfaceCounts.get(form);
        if (!inner) {
          inner = new Map();
          surfaceCounts.set(form, inner);
        }
        inner.set(strongNum, (inner.get(strongNum) || 0) + 1);
      }
    }
  }

  return { lemmaCounts, torahLemmaCounts, surfaceCounts, corpusTokenTotal, torahTokenTotal };
}

export async function buildHebrewCorpus() {
  const bookEntries = [];
  for (const book of TANAKH_BOOKS) {
    const filePath = await ensureSourceFile(
      `morphhb/${book}.xml`,
      UPSTREAM_PINS.morphhb.repo,
      UPSTREAM_PINS.morphhb.sha,
      `wlc/${book}.xml`
    );
    bookEntries.push({ book, filePath });
  }
  const strongPath = await ensureSourceFile(
    "hebrewlexicon/HebrewStrong.xml",
    UPSTREAM_PINS.hebrewLexicon.repo,
    UPSTREAM_PINS.hebrewLexicon.sha,
    "HebrewStrong.xml"
  );
  const lexIdxPath = await ensureSourceFile(
    "hebrewlexicon/LexicalIndex.xml",
    UPSTREAM_PINS.hebrewLexicon.repo,
    UPSTREAM_PINS.hebrewLexicon.sha,
    "LexicalIndex.xml"
  );
  const bdbPath = await ensureSourceFile(
    "hebrewlexicon/BrownDriverBriggs.xml",
    UPSTREAM_PINS.hebrewLexicon.repo,
    UPSTREAM_PINS.hebrewLexicon.sha,
    "BrownDriverBriggs.xml"
  );
  const tbeshPath = await ensureSourceFile(
    "stepbible/TBESH.txt",
    UPSTREAM_PINS.stepbible.repo,
    UPSTREAM_PINS.stepbible.sha,
    "Lexicons/TBESH - Translators Brief lexicon of Extended Strongs for Hebrew - STEPBible.org CC BY.txt"
  );

  const { lemmaCounts, torahLemmaCounts, surfaceCounts, corpusTokenTotal, torahTokenTotal } =
    scanTanakhMorphhb(bookEntries);
  const strongMap = parseHebrewStrong(strongPath);
  const { byId: lexById, byStrong: lexByStrong } = parseLexicalIndex(lexIdxPath);
  const bdbMap = parseBdb(bdbPath);
  const tbeshMap = parseTbesh(tbeshPath);

  // Include all attested Tanakh lemmas ordered by full-Tanakh frequency descending,
  // then remaining Strong's / TBESH lemmas (unattested under WLC numeric Strong's) sorted by ID.
  const allCandidateNums = new Set([
    ...lemmaCounts.keys(),
    ...strongMap.keys(),
    ...tbeshMap.keys(),
  ]);
  const ranked = [...allCandidateNums]
    .filter((num) => strongMap.has(num) || tbeshMap.has(num))
    .map((num) => [num, lemmaCounts.get(num) || 0])
    .sort((a, b) => b[1] - a[1] || a[0] - b[0]);

  const includedSet = new Set(ranked.map(([num]) => num));
  const attestedCount = ranked.filter(([, c]) => c > 0).length;
  const coveredTokenTotal = ranked.reduce((sum, [, c]) => sum + c, 0);
  const coveragePercent = Number(((coveredTokenTotal / corpusTokenTotal) * 100).toFixed(2));
  const torahCoveredTotal = [...torahLemmaCounts.entries()]
    .filter(([num]) => includedSet.has(num))
    .reduce((sum, [, c]) => sum + c, 0);
  const torahCoveragePercent = Number(((torahCoveredTotal / torahTokenTotal) * 100).toFixed(2));

  const chunksByLetter = new Map();
  const entryMetaByNum = new Map();
  const usedSources = new Set(["openscriptures-morphhb"]);

  ranked.forEach(([num, occurrences], idx) => {
    const rank = occurrences > 0 ? idx + 1 : undefined;
    const strong = strongMap.get(num);
    const lex = lexByStrong.get(num);
    const bdb = lex && lex.bdb ? bdbMap.get(lex.bdb) : null;
    const tbesh = tbeshMap.get(num);

    const lemma = (strong && strong.lemma) || (tbesh && tbesh.hebrew) || (lex && lex.word) || `H${num}`;
    const key = stripHebrewPoints(lemma) || `H${num}`;
    const letter = hebrewInitialLetter(key) || "א";
    const id = `he:H${num}`;

    const transliteration =
      (strong && strong.xlit) ||
      (tbesh && tbesh.translit) ||
      (lex && lex.xlit) ||
      `H${num}`;

    const pos = mapHebrewPos(tbesh && tbesh.pos, strong && strong.pos);
    const pattern = extractBinyanim(tbesh && tbesh.meaningText);

    // Core gloss strictly from TBESH / LexicalIndex / Strong's
    const coreRaw =
      (tbesh && tbesh.gloss) ||
      (lex && lex.def) ||
      (strong && strong.defs && strong.defs[0]) ||
      (bdb && bdb.defs && bdb.defs[0]) ||
      `Hebrew lexeme H${num}`;
    const core = cleanText(coreRaw) || `Hebrew lexeme H${num}`;

    // Literal / primary definition strictly from BDB 1906, TBESH abridged BDB, or Strong's <meaning>
    let literalRaw = "";
    if (bdb && bdb.senses && bdb.senses.length) {
      literalRaw = bdb.senses.slice(0, 3).join("; ");
    } else if (tbesh && tbesh.meaningText) {
      literalRaw = tbesh.meaningText;
    } else if (strong && strong.meaning) {
      literalRaw = strong.meaning;
    } else {
      literalRaw = core;
    }
    const literal = truncateClean(cleanText(literalRaw), 260) || core;

    const assoc = extractAssocFromGlosses(
      [
        core,
        ...(bdb && bdb.defs ? bdb.defs.slice(0, 5) : []),
        ...(strong && strong.defs ? strong.defs.slice(0, 5) : []),
      ],
      5
    );
    if (!assoc.length) assoc.push(truncateClean(core, 36));

    // Related lemmas strictly from LexicalIndex <etym> root family and Strong's <source> refs
    const related = [];
    const seenRel = new Set([lemma, key]);
    const seenStrongNums = new Set([num]);
    if (lex && lex.etymType === "sub" && lex.etymVal) {
      const parent = lexById.get(lex.etymVal);
      if (parent && parent.word && !seenRel.has(parent.word)) {
        seenRel.add(parent.word);
        if (parent.strong) seenStrongNums.add(parent.strong);
        related.push(parent.strong ? `${parent.word} (H${parent.strong})` : parent.word);
      }
      if (parent && parent.etymVal) {
        for (const sibId of parent.etymVal.split(/[\s,]+/)) {
          const sib = lexById.get(sibId.trim());
          if (sib && sib.word && !seenRel.has(sib.word) && (!sib.strong || !seenStrongNums.has(sib.strong)) && related.length < 6) {
            seenRel.add(sib.word);
            if (sib.strong) seenStrongNums.add(sib.strong);
            related.push(sib.strong ? `${sib.word} (H${sib.strong})` : sib.word);
          }
        }
      }
    }
    if (strong && strong.refs) {
      for (const r of strong.refs) {
        if (seenStrongNums.has(r.num) || related.length >= 6) continue;
        seenStrongNums.add(r.num);
        const refEntry = strongMap.get(r.num);
        const label = refEntry && refEntry.lemma
          ? `${refEntry.lemma} (H${r.num})`
          : (/^\d+$/.test(r.text) ? `H${r.num}` : `${r.text} (H${r.num})`);
        if (!seenRel.has(label)) {
          seenRel.add(label);
          related.push(label);
        }
      }
    }

    // Note strictly from Strong's <source> etymology note (null if absent or empty)
    const noteParts = [];
    if (strong && strong.sourceNote) {
      noteParts.push(`Etymology: ${strong.sourceNote}`);
    }
    const note = noteParts.length ? truncateClean(noteParts.join(" "), 220) : null;

    const provenance = [];
    if (bdb || strong) {
      usedSources.add("openscriptures-bdb");
      const refParts = [];
      if (bdb) refParts.push(`BDB ${bdb.id}`);
      if (strong) refParts.push(`Strong's H${num}`);
      provenance.push({
        sourceId: "openscriptures-bdb",
        entryRef: refParts.join(" · "),
        license: UPSTREAM_PINS.hebrewLexicon.license,
        url: UPSTREAM_PINS.hebrewLexicon.url,
      });
    }
    if (tbesh) {
      usedSources.add("stepbible-tbesh");
      provenance.push({
        sourceId: "stepbible-tbesh",
        entryRef: `STEPBible TBESH ${tbesh.extId}`,
        license: UPSTREAM_PINS.stepbible.license,
        url: UPSTREAM_PINS.stepbible.url,
      });
    }
    if (occurrences > 0 && rank !== undefined) {
      provenance.push({
        sourceId: "openscriptures-morphhb",
        entryRef: `OSHB Tanakh rank #${rank} (${occurrences}×)`,
        license: UPSTREAM_PINS.morphhb.license,
        url: UPSTREAM_PINS.morphhb.url,
      });
    }

    const entry = {
      id,
      script: "he",
      key,
      lemma,
      transliteration,
      pos,
      pattern,
      literal,
      core,
      assoc,
      field: null,
      related,
      note,
      ...(rank !== undefined ? { rank, occurrences } : {}),
      provenance,
    };

    if (!chunksByLetter.has(letter)) {
      chunksByLetter.set(letter, { entries: {}, sources: new Set() });
    }
    const bucket = chunksByLetter.get(letter);
    bucket.entries[id] = entry;
    for (const p of provenance) bucket.sources.add(p.sourceId);
    entryMetaByNum.set(num, { id, letter, key });
  });

  // Clean and emit compact deterministic per-letter Hebrew lexicon chunks
  const heDir = path.join(PUBLIC_DATA_ROOT, "lexicon", "he");
  fs.rmSync(heDir, { recursive: true, force: true });
  fs.mkdirSync(heDir, { recursive: true });

  const emittedLetters = [...chunksByLetter.keys()].sort();
  for (const letter of emittedLetters) {
    const bucket = chunksByLetter.get(letter);
    writeCompactDeterministicJson(path.join(heDir, `${letter}.json`), {
      schemaVersion: 1,
      kind: "lexicon",
      script: "he",
      letter,
      generatedAt: GENERATED_AT,
      sources: [...bucket.sources].sort(),
      entries: sortObjectKeys(bucket.entries),
    });
  }

  // Build verified full-Tanakh surface-form index across all emitted lemmas
  const forms = {};
  for (const [surface, numCounts] of surfaceCounts.entries()) {
    let bestNum = null;
    let bestCount = 0;
    for (const [num, c] of numCounts.entries()) {
      if (!includedSet.has(num)) continue;
      if (c > bestCount || (c === bestCount && (bestNum === null || num < bestNum))) {
        bestNum = num;
        bestCount = c;
      }
    }
    if (bestNum !== null) {
      const meta = entryMetaByNum.get(bestNum);
      forms[surface] = [meta.id, meta.letter];
    }
  }
  for (const [, meta] of entryMetaByNum.entries()) {
    if (!forms[meta.key]) {
      forms[meta.key] = [meta.id, meta.letter];
    }
  }

  writeCompactDeterministicJson(path.join(heDir, "index.json"), {
    schemaVersion: 1,
    kind: "lexicon-index",
    script: "he",
    generatedAt: GENERATED_AT,
    topCount: ranked.length,
    corpusTokenTotal,
    coveredTokenTotal,
    coveragePercent,
    sources: ["openscriptures-morphhb"],
    provenance: [
      {
        sourceId: "openscriptures-morphhb",
        entryRef: `OSHB Tanakh (39 books @ ${UPSTREAM_PINS.morphhb.sha.slice(0, 7)})`,
        license: UPSTREAM_PINS.morphhb.license,
        url: UPSTREAM_PINS.morphhb.url,
      },
    ],
    forms: sortObjectKeys(forms),
  });

  return {
    script: "he",
    entryCount: ranked.length,
    attestedCount,
    unattestedCount: ranked.length - attestedCount,
    letters: emittedLetters,
    surfaceFormCount: Object.keys(forms).length,
    corpusTokenTotal,
    coveredTokenTotal,
    coveragePercent,
    torahTokenTotal,
    torahCoveredTotal,
    torahCoveragePercent,
    sources: [...usedSources].sort(),
    top10: ranked.slice(0, 10).map(([num, c], i) => ({
      rank: i + 1,
      id: `he:H${num}`,
      lemma: entryMetaByNum.get(num).key,
      occurrences: c,
    })),
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  buildHebrewCorpus()
    .then((stats) => {
      console.log("Hebrew ETL complete:", JSON.stringify(stats, null, 2));
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
