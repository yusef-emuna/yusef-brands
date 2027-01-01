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

const GOSPEL_BOOK_RE = /^(Mat|Mrk|Luk|Jhn)\.\d+\.\d+#/;
const NT_BOOK_RE = /^[1-3]?[A-Za-z]{2,3}\.\d+\.\d+#/;

/**
 * Breathing-aware Koine Greek normalization:
 * Preserves initial rough breathing (\u0314) as "h:" prefix so homographs
 * such as Ἐν/ἐν (G1722) vs. ἕν/ἓν (G1520) never collide.
 */
function normalizeGreekKey(rawWord) {
  const clean = String(rawWord || "").replace(/[.,;:··!?()\[\]«»"'’—-]/g, "").trim();
  const nfd = clean.toLowerCase().normalize("NFD");
  let hasRough = false;
  let seenBase = 0;
  for (let i = 0; i < nfd.length; i++) {
    const code = nfd.charCodeAt(i);
    if (code >= 0x0300 && code <= 0x036f) {
      if (nfd[i] === "\u0314" && seenBase <= 2) {
        hasRough = true;
        break;
      }
    } else {
      seenBase++;
      if (seenBase > 2) break;
    }
  }
  const stripped = nfd
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ς/g, "σ")
    .replace(/[^α-ω]/g, "");
  if (!stripped) return "";
  return hasRough ? `h:${stripped}` : stripped;
}

function greekInitialLetter(rawWord) {
  const stripped = String(rawWord || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ς/g, "σ")
    .replace(/[^α-ω]/g, "");
  return stripped.charAt(0) || "";
}

function mapGreekPos(tbesgPos) {
  const p = String(tbesgPos || "").trim();
  if (p === "G:V") return "Verb";
  if (p === "G:T") return "Definite Article";
  if (p === "G:PREP") return "Preposition";
  if (p === "G:CONJ") return "Conjunction";
  if (p === "G:ADV" || p.startsWith("G:ADV")) return "Adverb";
  if (p === "G:PRT" || p.startsWith("G:PRT")) return "Particle";
  if (p === "G:INJ") return "Interjection";
  if (p === "G:A") return "Adjective";
  if (p.startsWith("G:N-M-P")) return "Proper Name · Masculine";
  if (p.startsWith("G:N-F-P")) return "Proper Name · Feminine";
  if (p.startsWith("G:N-N-P") || p.endsWith("-L")) return "Proper / Place Name";
  if (p === "G:N-M") return "Noun · Masculine";
  if (p === "G:N-F") return "Noun · Feminine";
  if (p === "G:N-N") return "Noun · Neuter";
  if (p.startsWith("G:N")) return "Noun";
  if (p.startsWith("G:P") || p.startsWith("G:D") || p.startsWith("G:R") || p.startsWith("G:I") || p.startsWith("G:X") || p.startsWith("G:C") || p.startsWith("G:F") || p.startsWith("G:K") || p.startsWith("G:Q")) {
    return "Pronoun";
  }
  if (p.includes(":V")) return "Verb";
  if (p.includes(":A")) return "Adjective";
  return "Koine Greek Lexeme";
}

function parseAbbottSmith(xmlPath) {
  const xml = fs.readFileSync(xmlPath, "utf8");
  const map = new Map();
  const byKey = new Map();
  const extraEntries = [];
  const re = /<entry\s+n="([^"]+)">([\s\S]*?)<\/entry>/g;
  let m;
  while ((m = re.exec(xml))) {
    const nAttr = m[1];
    const body = m[2];
    const gNums = [...nAttr.matchAll(/\|G0*(\d+)/g)].map((gm) => Number(gm[1]));

    const formMatch = body.match(/<form>([\s\S]*?)<\/form>/);
    const formRaw = formMatch ? formMatch[1] : "";
    const orthMatch = formRaw.match(/<orth>([\s\S]*?)<\/orth>/);
    const orth = orthMatch ? cleanText(orthMatch[1]) : nAttr.split("|")[0].trim();

    // Morphological pattern from <form> (e.g., "-ου, ὁ"), excluding headword and etymology parens
    let pattern = null;
    if (formMatch) {
      const formClean = cleanText(formRaw.replace(/<orth>[\s\S]*?<\/orth>/, ""));
      const withoutParens = formClean
        .replace(/\([^)]*\)/g, "")
        .replace(/^[,;\s]+|[,;\s]+$/g, "")
        .trim();
      if (withoutParens && withoutParens.length <= 48 && /[-α-ωΑ-Ω]/.test(withoutParens)) {
        pattern = withoutParens;
      }
    }

    // Derivation inside <form> e.g. "(< λέγω)"
    const derivMatch = cleanText(formRaw).match(/\(\s*<\s*([^)]+)\)/);
    const formDeriv = derivMatch ? derivMatch[1].trim() : "";

    // <etym> (e.g. Septuagint Hebrew equivalents)
    const etymMatch = body.match(/<etym>([\s\S]*?)<\/etym>/);
    const etymText = etymMatch
      ? cleanText(etymMatch[1].replace(/<ref\b[^>]*>[\s\S]*?<\/ref>/g, ""))
          .replace(/\(\s*[,;:\s]*\)/g, "")
          .replace(/[,;]\s*[,;]+/g, ";")
          .replace(/\(\s+/g, "(")
          .replace(/\s+\)/g, ")")
          .trim()
      : "";
    const lxxHeb = etymMatch
      ? [...etymMatch[1].matchAll(/<foreign xml:lang="heb"[^>]*>([\s\S]*?)<\/foreign>/g)]
          .map((h) => cleanText(h[1]))
          .filter(Boolean)
          .slice(0, 3)
      : [];

    // Primary <gloss> tags & first <sense> text
    const glosses = [...body.matchAll(/<gloss>([\s\S]*?)<\/gloss>/g)]
      .map((g) => cleanText(g[1]))
      .filter(Boolean);

    const senseMatch = body.match(/<sense[^>]*>([\s\S]*?)<\/sense>/);
    let primarySense = "";
    if (senseMatch) {
      const cleanedSense = cleanText(
        senseMatch[1]
          .replace(/<ref\b[^>]*>[\s\S]*?<\/ref>/g, "")
          .replace(/<pb\b[^>]*\/>/g, "")
      )
        .replace(/\(\s*[,;:\s]*\)/g, "")
        .replace(/\(\s+/g, "(")
        .replace(/\s+\)/g, ")")
        .replace(/[,;]\s*[,;]+/g, ",")
        .replace(/[:;,\s]+(?:al\.?|etc\.?)[.,;:\s]*$/gi, "")
        .replace(/[:;,\s]+$/g, "")
        .trim();
      primarySense = cleanedSense;
    }

    // Synonyms from <re>
    const reWords = [...body.matchAll(/<re>([\s\S]*?)<\/re>/g)]
      .map((r) => cleanText(r[1]))
      .filter((r) => r.length > 0 && r.length < 40);

    const rec = {
      num: gNums[0] || null,
      orth,
      pattern,
      formDeriv,
      etymText,
      lxxHeb,
      glosses,
      primarySense,
      reWords,
    };

    const normKey = normalizeGreekKey(orth);
    if (gNums.length) {
      for (const num of gNums) {
        if (!map.has(num)) {
          map.set(num, { ...rec, num });
        }
      }
      if (normKey && !byKey.has(normKey)) byKey.set(normKey, rec);
    } else if (glosses.length || primarySense.length > 0) {
      extraEntries.push({ ...rec, normKey });
      if (normKey && !byKey.has(normKey)) byKey.set(normKey, rec);
    }
  }
  return { byStrong: map, byKey, extraEntries };
}

function parseStrongsGreek(xmlPath) {
  const xml = fs.readFileSync(xmlPath, "utf8");
  const map = new Map();
  const re = /<entry\s+strongs="0*(\d+)">([\s\S]*?)<\/entry>/g;
  let m;
  while ((m = re.exec(xml))) {
    const num = Number(m[1]);
    const body = m[2];
    const gMatch = body.match(/<greek\b([^>]*)\/>/);
    const unicode = gMatch ? ((gMatch[1].match(/unicode="([^"]+)"/) || [])[1] || "") : "";
    const translit = gMatch ? ((gMatch[1].match(/translit="([^"]+)"/) || [])[1] || "") : "";
    const derivMatch = body.match(/<strongs_derivation>([\s\S]*?)<\/strongs_derivation>/);
    const defMatch = body.match(/<strongs_def>([\s\S]*?)<\/strongs_def>/);
    const derivRefs = derivMatch
      ? [...derivMatch[1].matchAll(/<strongsref\s+language="([^"]+)"\s+strongs="(\d+)"\/>/g)].map(
          (r) => `${r[1] === "GREEK" ? "G" : "H"}${Number(r[2])}`
        )
      : [];
    const expandRefs = (raw) =>
      cleanText(
        raw.replace(
          /<strongsref\s+language="([^"]+)"\s+strongs="(\d+)"\/>/g,
          (_, lang, s) => `${lang === "GREEK" ? "G" : "H"}${Number(s)}`
        )
      );
    const derivText = derivMatch ? expandRefs(derivMatch[1]).replace(/[;:\s]+$/, "") : "";
    const defText = defMatch ? expandRefs(defMatch[1]) : "";
    map.set(num, {
      num,
      unicode: cleanText(unicode),
      translit: cleanText(translit),
      derivText,
      derivRefs,
      def: defText,
    });
  }
  return map;
}

function parseTbesg(txtPath) {
  const lines = fs.readFileSync(txtPath, "utf8").split(/\r?\n/);
  const byStrong = new Map();
  for (const line of lines) {
    if (!line || line.startsWith("#") || line.startsWith("$") || line.startsWith("=")) continue;
    const cols = line.split("\t");
    if (cols.length < 7) continue;
    const extId = cols[0].trim();
    const m = extId.match(/^G0*(\d+)([A-Za-z]?)$/);
    if (!m) continue;
    const num = Number(m[1]);
    const rawSuffix = m[2];
    const rankPrio = rawSuffix === "" ? 0 : (rawSuffix === "A" ? 1 : (/^[A-Z]$/.test(rawSuffix) ? 2 : 3));
    const rec = {
      extId,
      num,
      suffix: rawSuffix,
      rankPrio,
      greek: cols[3].trim(),
      translit: cols[4].trim(),
      pos: cols[5].trim(),
      gloss: cols[6].trim(),
    };
    const existing = byStrong.get(num);
    if (!existing || rec.rankPrio < existing.rankPrio) {
      byStrong.set(num, rec);
    }
  }
  return byStrong;
}

function scanNtTagnt(txtPaths) {
  const lemmaCounts = new Map(); // strongNum -> count (all 27 NT books TR)
  const gospelsLemmaCounts = new Map(); // strongNum -> count (4 Gospels TR)
  const surfaceCounts = new Map(); // normalizedGreekKey -> Map<strongNum, count>
  let corpusTokenTotal = 0;
  let gospelsTokenTotal = 0;

  for (const txtPath of txtPaths) {
    const lines = fs.readFileSync(txtPath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      if (!line || !NT_BOOK_RE.test(line)) continue;
      const isGospel = GOSPEL_BOOK_RE.test(line);
      const cols = line.split("\t");
      if (cols.length < 6) continue;
      const editions = cols[5] || "";
      // Align frequency counts and surface forms with Textus Receptus (TR)
      if (!/\bTR\b/.test(editions)) continue;

      const strongCol = cols[3] || "";
      const gMatch = strongCol.match(/G0*(\d+)/);
      if (!gMatch) continue;
      const strongNum = Number(gMatch[1]);
      corpusTokenTotal++;
      if (isGospel) gospelsTokenTotal++;
      lemmaCounts.set(strongNum, (lemmaCounts.get(strongNum) || 0) + 1);
      if (isGospel) gospelsLemmaCounts.set(strongNum, (gospelsLemmaCounts.get(strongNum) || 0) + 1);

      // Col 1 looks like: "Ἐν (En)" or "λόγος, (logos)"
      const rawGreek = (cols[1] || "").split(/\s*\(/)[0].trim();
      const normKey = normalizeGreekKey(rawGreek);
      if (normKey) {
        let inner = surfaceCounts.get(normKey);
        if (!inner) {
          inner = new Map();
          surfaceCounts.set(normKey, inner);
        }
        inner.set(strongNum, (inner.get(strongNum) || 0) + 1);
      }
    }
  }

  return { lemmaCounts, gospelsLemmaCounts, surfaceCounts, corpusTokenTotal, gospelsTokenTotal };
}

export async function buildGreekCorpus() {
  const tagntMatJhnPath = await ensureSourceFile(
    "stepbible/TAGNT-Mat-Jhn.txt",
    UPSTREAM_PINS.stepbible.repo,
    UPSTREAM_PINS.stepbible.sha,
    "Translators Amalgamated OT+NT/TAGNT Mat-Jhn - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt"
  );
  const tagntActRevPath = await ensureSourceFile(
    "stepbible/TAGNT-Act-Rev.txt",
    UPSTREAM_PINS.stepbible.repo,
    UPSTREAM_PINS.stepbible.sha,
    "Translators Amalgamated OT+NT/TAGNT Act-Rev - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt"
  );
  const tbesgPath = await ensureSourceFile(
    "stepbible/TBESG.txt",
    UPSTREAM_PINS.stepbible.repo,
    UPSTREAM_PINS.stepbible.sha,
    "Lexicons/TBESG - Translators Brief lexicon of Extended Strongs for Greek - STEPBible.org CC BY.txt"
  );
  const abbottPath = await ensureSourceFile(
    "abbott-smith/abbott-smith.tei.xml",
    UPSTREAM_PINS.abbottSmith.repo,
    UPSTREAM_PINS.abbottSmith.sha,
    "abbott-smith.tei.xml"
  );
  const strongsPath = await ensureSourceFile(
    "strongs-greek/strongsgreek.xml",
    UPSTREAM_PINS.strongsGreek.repo,
    UPSTREAM_PINS.strongsGreek.sha,
    "strongsgreek.xml"
  );

  const { lemmaCounts, gospelsLemmaCounts, surfaceCounts, corpusTokenTotal, gospelsTokenTotal } =
    scanNtTagnt([tagntMatJhnPath, tagntActRevPath]);
  const { byStrong: abbottMap, byKey: abbottByKey, extraEntries: abbottExtras } = parseAbbottSmith(abbottPath);
  const strongsMap = parseStrongsGreek(strongsPath);
  const tbesgMap = parseTbesg(tbesgPath);

  // Include all attested NT TR lemmas ordered by full-NT frequency descending,
  // plus remaining Abbott-Smith / Strong's lemmas (unattested under TR) sorted by G-number.
  const allCandidateNums = new Set([
    ...lemmaCounts.keys(),
    ...abbottMap.keys(),
    ...strongsMap.keys(),
  ]);
  const ranked = [...allCandidateNums]
    .filter((num) => abbottMap.has(num) || strongsMap.has(num) || tbesgMap.has(num))
    .map((num) => [num, lemmaCounts.get(num) || 0])
    .sort((a, b) => b[1] - a[1] || a[0] - b[0]);

  const includedSet = new Set(ranked.map(([num]) => num));
  const attestedCount = ranked.filter(([, c]) => c > 0).length;
  const coveredTokenTotal = ranked.reduce((sum, [, c]) => sum + c, 0);
  const coveragePercent = Number(((coveredTokenTotal / corpusTokenTotal) * 100).toFixed(2));
  const gospelsCoveredTotal = [...gospelsLemmaCounts.entries()]
    .filter(([num]) => includedSet.has(num))
    .reduce((sum, [, c]) => sum + c, 0);
  const gospelsCoveragePercent = Number(((gospelsCoveredTotal / gospelsTokenTotal) * 100).toFixed(2));

  const chunksByLetter = new Map();
  const entryMetaByNum = new Map();
  const matchedAbbottKeys = new Set();
  const usedSources = new Set(["stepbible-tagnt"]);

  ranked.forEach(([num, occurrences], idx) => {
    const rank = occurrences > 0 ? idx + 1 : undefined;
    const st = strongsMap.get(num);
    const tb = tbesgMap.get(num);
    let as = abbottMap.get(num) || null;
    if (!as) {
      const candidateLemma = (tb && tb.greek) || (st && st.unicode) || "";
      const k = normalizeGreekKey(candidateLemma);
      if (k && abbottByKey.has(k)) {
        as = abbottByKey.get(k);
        matchedAbbottKeys.add(k);
      }
    }

    const lemma = (as && as.orth) || (tb && tb.greek) || (st && st.unicode) || `G${num}`;
    const key = normalizeGreekKey(lemma) || `g${num}`;
    if (key && as) matchedAbbottKeys.add(key);
    const letter = greekInitialLetter(lemma) || "α";
    const id = `el:G${num}`;

    const transliteration = (st && st.translit) || (tb && tb.translit) || key;
    const pos = mapGreekPos(tb && tb.pos);
    const pattern = (as && as.pattern) || null;

    const coreRaw =
      (tb && tb.gloss) ||
      (as && as.glosses && as.glosses[0]) ||
      (st && st.def) ||
      `Greek lexeme G${num}`;
    const core = cleanText(coreRaw) || `Greek lexeme G${num}`;

    let literalRaw = "";
    if (as && as.glosses && as.glosses.length) {
      const glossSummary = as.glosses.slice(0, 5).join("; ");
      literalRaw =
        as.primarySense && as.primarySense.length >= 24 && as.primarySense.length <= 240
          ? as.primarySense
          : glossSummary;
    } else if (st && st.def) {
      literalRaw = st.def;
    } else {
      literalRaw = core;
    }
    const literal = truncateClean(cleanText(literalRaw), 260) || core;

    const assoc = extractAssocFromGlosses(
      [core, ...(as && as.glosses ? as.glosses.slice(0, 6) : [])],
      5
    );
    if (!assoc.length) assoc.push(truncateClean(core, 36));

    // Related terms strictly from Abbott-Smith derivation, LXX Hebrew links, <re> synonyms, or Strong's refs
    const related = [];
    const seenRel = new Set([lemma]);
    if (as && as.formDeriv && !seenRel.has(as.formDeriv)) {
      seenRel.add(as.formDeriv);
      related.push(`from ${as.formDeriv}`);
    }
    if (as && as.lxxHeb && as.lxxHeb.length) {
      related.push(`LXX: ${as.lxxHeb.join(", ")}`);
    }
    if (as && as.reWords) {
      for (const rw of as.reWords) {
        if (!seenRel.has(rw) && related.length < 6) {
          seenRel.add(rw);
          related.push(rw);
        }
      }
    }
    if (st && st.derivRefs) {
      for (const ref of st.derivRefs) {
        if (!seenRel.has(ref) && related.length < 6) {
          seenRel.add(ref);
          related.push(`Strong's ${ref}`);
        }
      }
    }

    // Etymological / Septuagint note strictly from Abbott-Smith <etym> or Strong's <strongs_derivation>
    const noteParts = [];
    if (as && as.etymText) {
      noteParts.push(as.etymText);
    } else if (st && st.derivText) {
      noteParts.push(`Derivation: ${st.derivText}`);
    }
    const note = noteParts.length ? truncateClean(noteParts.join(" "), 240) : null;

    const provenance = [];
    if (as) {
      usedSources.add("abbott-smith-1922-pd");
      provenance.push({
        sourceId: "abbott-smith-1922-pd",
        entryRef: `Abbott-Smith ${as.orth}${as.num ? ` (G${as.num})` : ""}`,
        license: UPSTREAM_PINS.abbottSmith.license,
        url: UPSTREAM_PINS.abbottSmith.url,
      });
    }
    if (st) {
      usedSources.add("strongs-greek-1890-cc0");
      provenance.push({
        sourceId: "strongs-greek-1890-cc0",
        entryRef: `Strong's G${num}`,
        license: UPSTREAM_PINS.strongsGreek.license,
        url: UPSTREAM_PINS.strongsGreek.url,
      });
    }
    if (tb) {
      usedSources.add("stepbible-tbesg");
      provenance.push({
        sourceId: "stepbible-tbesg",
        entryRef: `STEPBible TBESG ${tb.extId}`,
        license: UPSTREAM_PINS.stepbible.license,
        url: UPSTREAM_PINS.stepbible.url,
      });
    }
    if (occurrences > 0 && rank !== undefined) {
      provenance.push({
        sourceId: "stepbible-tagnt",
        entryRef: `TAGNT NT TR rank #${rank} (${occurrences}×)`,
        license: UPSTREAM_PINS.stepbible.license,
        url: UPSTREAM_PINS.stepbible.url,
      });
    }

    const entry = {
      id,
      script: "el",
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

  // Also emit remaining substantive Abbott-Smith headwords that have no Strong's G-number
  // so Abbott-Smith coverage is complete (citing abbott-smith-1922-pd only).
  let extraAbbottCount = 0;
  const extraMeta = [];
  for (const as of abbottExtras) {
    if (!as.normKey || matchedAbbottKeys.has(as.normKey)) continue;
    matchedAbbottKeys.add(as.normKey);
    extraAbbottCount++;
    const id = `el:AS-${extraAbbottCount}`;
    const letter = greekInitialLetter(as.orth) || "α";
    const coreRaw = (as.glosses && as.glosses[0]) || truncateClean(as.primarySense, 80);
    const core = cleanText(coreRaw);
    if (!core) continue;
    const literalRaw =
      as.primarySense && as.primarySense.length >= 12
        ? as.primarySense
        : (as.glosses || [core]).slice(0, 5).join("; ");
    const literal = truncateClean(cleanText(literalRaw), 260) || core;
    const assoc = extractAssocFromGlosses([core, ...(as.glosses || []).slice(0, 5)], 5);
    if (!assoc.length) assoc.push(truncateClean(core, 36));
    const related = [];
    if (as.formDeriv) related.push(`from ${as.formDeriv}`);
    if (as.lxxHeb && as.lxxHeb.length) related.push(`LXX: ${as.lxxHeb.join(", ")}`);
    for (const rw of as.reWords || []) {
      if (related.length < 6) related.push(rw);
    }
    const note = as.etymText ? truncateClean(as.etymText, 240) : null;
    usedSources.add("abbott-smith-1922-pd");
    const entry = {
      id,
      script: "el",
      key: as.normKey,
      lemma: as.orth,
      transliteration: as.normKey.replace(/^h:/, ""),
      pos: "Koine Greek Lexeme",
      pattern: as.pattern || null,
      literal,
      core,
      assoc,
      field: null,
      related,
      note,
      provenance: [
        {
          sourceId: "abbott-smith-1922-pd",
          entryRef: `Abbott-Smith ${as.orth}`,
          license: UPSTREAM_PINS.abbottSmith.license,
          url: UPSTREAM_PINS.abbottSmith.url,
        },
      ],
    };
    if (!chunksByLetter.has(letter)) {
      chunksByLetter.set(letter, { entries: {}, sources: new Set() });
    }
    const bucket = chunksByLetter.get(letter);
    bucket.entries[id] = entry;
    bucket.sources.add("abbott-smith-1922-pd");
    extraMeta.push({ id, letter, key: as.normKey });
  }

  // Clean and emit compact deterministic per-letter Greek lexicon chunks
  const elDir = path.join(PUBLIC_DATA_ROOT, "lexicon", "el");
  fs.rmSync(elDir, { recursive: true, force: true });
  fs.mkdirSync(elDir, { recursive: true });

  const emittedLetters = [...chunksByLetter.keys()].sort();
  for (const letter of emittedLetters) {
    const bucket = chunksByLetter.get(letter);
    writeCompactDeterministicJson(path.join(elDir, `${letter}.json`), {
      schemaVersion: 1,
      kind: "lexicon",
      script: "el",
      letter,
      generatedAt: GENERATED_AT,
      sources: [...bucket.sources].sort(),
      entries: sortObjectKeys(bucket.entries),
    });
  }

  // Build verified full-NT TR surface-form index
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
  for (const meta of extraMeta) {
    if (!forms[meta.key]) {
      forms[meta.key] = [meta.id, meta.letter];
    }
  }

  writeCompactDeterministicJson(path.join(elDir, "index.json"), {
    schemaVersion: 1,
    kind: "lexicon-index",
    script: "el",
    generatedAt: GENERATED_AT,
    topCount: ranked.length + extraMeta.length,
    corpusTokenTotal,
    coveredTokenTotal,
    coveragePercent,
    sources: ["stepbible-tagnt"],
    provenance: [
      {
        sourceId: "stepbible-tagnt",
        entryRef: `STEPBible TAGNT Full NT TR (27 books @ ${UPSTREAM_PINS.stepbible.sha.slice(0, 7)})`,
        license: UPSTREAM_PINS.stepbible.license,
        url: UPSTREAM_PINS.stepbible.url,
      },
    ],
    forms: sortObjectKeys(forms),
  });

  return {
    script: "el",
    entryCount: ranked.length + extraMeta.length,
    strongsCount: ranked.length,
    extraAbbottSmithCount: extraMeta.length,
    attestedCount,
    unattestedCount: ranked.length - attestedCount,
    letters: emittedLetters,
    surfaceFormCount: Object.keys(forms).length,
    corpusTokenTotal,
    coveredTokenTotal,
    coveragePercent,
    gospelsTokenTotal,
    gospelsCoveredTotal,
    gospelsCoveragePercent,
    sources: [...usedSources].sort(),
    top10: ranked.slice(0, 10).map(([num, c], i) => ({
      rank: i + 1,
      id: `el:G${num}`,
      lemma: entryMetaByNum.get(num).key,
      occurrences: c,
    })),
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  buildGreekCorpus()
    .then((stats) => {
      console.log("Greek ETL complete:", JSON.stringify(stats, null, 2));
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
