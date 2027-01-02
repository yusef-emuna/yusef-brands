import { z } from "zod";

/**
 * Canonical registry of owner-approved Track 2 corpus & timestamp sources.
 * Every sourceId MUST match the Approved Track 2 `sourceId` Registry in DECISIONS.md.
 *
 * Explicitly EXCLUDED (zero ShareAlike / unverified policy):
 * - MorphGNT SBLGNT (CC BY-SA 3.0 — rejected)
 * - Perseus Lane XML (CC BY-SA 4.0 — rejected)
 * - Quranic Arabic Corpus v0.4 (conflicting GPL / no-mod / non-commercial — to-verify)
 * - Tarteel QUL unverified packs (per-resource license — to-verify)
 * - Sahih International / Ibrahim Walk (copyrighted — removed)
 * - Darussalam Ibn Kathir EN / Fons Vitae Jalalayn EN / Ma'ariful Qur'an EN (copyrighted — excluded)
 */
export const APPROVED_CORPUS_SOURCES = {
  "lane-1863-pd": {
    name: "Lane's Arabic-English Lexicon (1863-1893 print text only)",
    license: "Public Domain",
    url: "https://archive.org/details/ArabicEnglishLexicon.Lane",
    attribution: "Edward William Lane, An Arabic-English Lexicon (1863-1893, Public Domain)",
    scripts: ["ar"] as const,
  },
  "openscriptures-bdb": {
    name: "Open Scriptures HebrewLexicon (BDB 1906 & Strong's Hebrew)",
    license: "CC BY 4.0",
    url: "https://github.com/openscriptures/HebrewLexicon",
    attribution: "Open Scriptures Hebrew Bible Project (CC BY 4.0); Brown, Driver & Briggs (1906, PD)",
    scripts: ["he"] as const,
  },
  "openscriptures-morphhb": {
    name: "Open Scriptures Hebrew Bible (OSHB / WLC Morphology)",
    license: "CC BY 4.0",
    url: "https://github.com/openscriptures/morphhb",
    attribution: "Open Scriptures Hebrew Bible Project (CC BY 4.0); Westminster Leningrad Codex (PD)",
    scripts: ["he"] as const,
  },
  "stepbible-tagnt": {
    name: "STEPBible TAGNT (Translators Amalgamated Greek NT)",
    license: "CC BY 4.0",
    url: "https://github.com/STEPBible/STEPBible-Data",
    attribution: "STEP Bible (www.STEPBible.org, CC BY 4.0)",
    scripts: ["el"] as const,
  },
  "stepbible-tahot": {
    name: "STEPBible TAHOT (Translators Amalgamated Hebrew OT)",
    license: "CC BY 4.0",
    url: "https://github.com/STEPBible/STEPBible-Data",
    attribution: "STEP Bible (www.STEPBible.org, CC BY 4.0)",
    scripts: ["he"] as const,
  },
  "stepbible-tbesh": {
    name: "STEPBible TBESH (Translators Brief Lexicon of Extended Strong's for Hebrew)",
    license: "CC BY 4.0",
    url: "https://github.com/STEPBible/STEPBible-Data",
    attribution: "STEP Bible (www.STEPBible.org, CC BY 4.0)",
    scripts: ["he"] as const,
  },
  "stepbible-tbesg": {
    name: "STEPBible TBESG (Translators Brief Lexicon of Extended Strong's for Greek)",
    license: "CC BY 4.0",
    url: "https://github.com/STEPBible/STEPBible-Data",
    attribution: "STEP Bible (www.STEPBible.org, CC BY 4.0)",
    scripts: ["el"] as const,
  },
  "abbott-smith-1922-pd": {
    name: "Abbott-Smith Manual Greek Lexicon of the New Testament (1922 TEI XML)",
    license: "Public Domain",
    url: "https://github.com/translatable-exegetical-tools/Abbott-Smith",
    attribution: "G. Abbott-Smith (1922, Public Domain); translatable-exegetical-tools TEI XML (PD)",
    scripts: ["el"] as const,
  },
  "strongs-greek-1890-cc0": {
    name: "Strong's Greek Dictionary (1890, XML v1.9)",
    license: "CC0 1.0",
    url: "https://github.com/morphgnt/strongs-dictionary-xml",
    attribution: "James Strong (1890, PD); Unicode XML by Dr. Ulrik Sandborg-Petersen (CC0 1.0)",
    scripts: ["el"] as const,
  },
  "macula-greek-ccby4": {
    name: "MACULA Greek Linguistic Datasets (CC BY 4.0 / PD columns only)",
    license: "CC BY 4.0",
    url: "https://github.com/Clear-Bible/macula-greek",
    attribution: "MACULA Greek Linguistic Datasets, https://github.com/Clear-Bible/macula-greek/ (CC BY 4.0)",
    scripts: ["el"] as const,
  },
  "cpfair-quran-align": {
    name: "cpfair/quran-align Per-Word Quran Recitation Timestamps",
    license: "CC BY 4.0",
    url: "https://github.com/cpfair/quran-align",
    attribution: "Collin Fair / quran-align (https://github.com/cpfair/quran-align, CC BY 4.0)",
    scripts: ["ar"] as const,
  },
  "offline-forced-align-mfa": {
    name: "Offline Montreal Forced Aligner Pipeline (Verified/PD Audio)",
    license: "MIT",
    url: "https://github.com/MontrealCorpusTools/Montreal-Forced-Aligner",
    attribution: "Generated offline via Montreal Forced Aligner (MIT) on verified/PD audio",
    scripts: ["ar", "he", "el"] as const,
  },
  "hadeethenc": {
    name: "HadeethEnc.com Encyclopedia of Translated Prophetic Hadiths",
    license: "HadeethEnc Open Terms (Verbatim, Attribution, Non-Paywalled)",
    url: "https://hadeethenc.com/en/api-docs",
    attribution: "HadeethEnc.com (Encyclopedia of Translated Prophetic Hadiths)",
    scripts: ["ar"] as const,
  },
  "tanzil-uthmani-ccby3": {
    name: "Tanzil Project Quran Uthmani Text (v1.1)",
    license: "CC BY 3.0",
    url: "https://tanzil.net/download/",
    attribution: "Tanzil Project (https://tanzil.net, Uthmani v1.1, CC BY 3.0 — verbatim)",
    scripts: ["ar"] as const,
  },
  "yusufali-1934-pd": {
    name: "Abdullah Yusuf Ali — The Holy Qur'an (1934-38 original Lahore edition)",
    license: "Public Domain",
    url: "https://api.alquran.cloud/v1/quran/en.yusufali",
    attribution: "Abdullah Yusuf Ali (1934-38 original edition, Public Domain)",
    scripts: ["ar"] as const,
  },
  "pickthall-1930-pd": {
    name: "Marmaduke Pickthall — The Meaning of the Glorious Koran (1930 first edition)",
    license: "Public Domain",
    url: "https://api.alquran.cloud/v1/quran/en.pickthall",
    attribution: "Mohammed Marmaduke William Pickthall (1930 first edition, Public Domain)",
    scripts: ["ar"] as const,
  },
  "camel-maqam-ccby4": {
    name: "CAMeL-Lab MAQAM Quranic Arabic Morphological Corpus (NYU Abu Dhabi, 2026)",
    license: "CC BY 4.0",
    url: "https://github.com/CAMeL-Lab/MAQAM-Quranic-Corpus",
    attribution: "MAQAM © 2026 New York University Abu Dhabi / CAMeL Lab (CC BY 4.0); based on Tanzil Project (CC BY 3.0)",
    scripts: ["ar"] as const,
  },
  "tafsirnet-en-mukhtasar-ccby4": {
    name: "Al-Mukhtasar fi al-Tafsir (English Concise Quran Commentary, Tafsir Center)",
    license: "CC BY 4.0",
    url: "https://huggingface.co/datasets/tafsircenter/tafsir-mcp-data",
    attribution: "Tafsir Center for Quranic Studies (https://tafsir.net, CC BY 4.0)",
    scripts: ["ar"] as const,
  },
  "tafsirnet-ar-baghawi-ccby4": {
    name: "Tafsir al-Baghawi — Ma'alim al-Tanzil (Arabic, Imam al-Baghawi d. 510H, Tafsir Center)",
    license: "CC BY 4.0",
    url: "https://huggingface.co/datasets/tafsircenter/tafsir-mcp-data",
    attribution: "Imam al-Baghawi (d. 510H); digitized & verified by Tafsir Center for Quranic Studies (https://tafsir.net, CC BY 4.0)",
    scripts: ["ar"] as const,
  },
} as const;

export type ApprovedCorpusSourceId = keyof typeof APPROVED_CORPUS_SOURCES;

export const APPROVED_CORPUS_SOURCE_IDS = Object.keys(
  APPROVED_CORPUS_SOURCES
) as [ApprovedCorpusSourceId, ...ApprovedCorpusSourceId[]];

/** Supported Track 2 scripts. */
export const CorpusScriptSchema = z.enum(["ar", "he", "el"]);
export type CorpusScript = z.infer<typeof CorpusScriptSchema>;

/** Strict allow-list of approved Track 2 sourceIds logged in DECISIONS.md. */
export const ApprovedCorpusSourceIdSchema = z.enum(APPROVED_CORPUS_SOURCE_IDS);

/**
 * Mandatory provenance citation attached to every corpus entry and chunk.
 * Enforces both allow-listed sourceId AND exact registered license string
 * (prevents sneaking ShareAlike / unverified licenses under an approved ID).
 */
export const ProvenanceRecordSchema = z
  .object({
    sourceId: ApprovedCorpusSourceIdSchema,
    entryRef: z.string().min(1, "Provenance entryRef must cite a specific entry/section"),
    license: z.string().min(1),
    url: z.string().url(),
  })
  .strict()
  .superRefine((val, ctx) => {
    const reg = APPROVED_CORPUS_SOURCES[val.sourceId];
    if (val.license !== reg.license) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["license"],
        message: `License "${val.license}" does not match registered license "${reg.license}" for source "${val.sourceId}"`,
      });
    }
  });
export type ProvenanceRecord = z.infer<typeof ProvenanceRecordSchema>;

/**
 * Unified lexicon entry schema matching Arabic's rich study depth across ar/he/el.
 * Every field must come from a verified source; unsupported optional fields MUST be null.
 */
export const LexiconEntrySchema = z
  .object({
    id: z.string().regex(/^(ar|he|el):[A-Za-z0-9._:-]+$/, "Expected script:entryId (e.g. he:H1254, el:G3056)"),
    script: CorpusScriptSchema,
    key: z.string().min(1),
    lemma: z.string().min(1),
    transliteration: z.string().min(1),
    pos: z.string().min(1),
    pattern: z.string().min(1).nullable(),
    literal: z.string().min(1),
    core: z.string().min(1),
    assoc: z.array(z.string().min(1)).min(1).max(8),
    field: z.string().min(1).nullable(),
    related: z.array(z.string().min(1)).max(16).default([]),
    note: z.string().min(1).nullable(),
    rank: z.number().int().positive().optional(),
    occurrences: z.number().int().positive().optional(),
    provenance: z.array(ProvenanceRecordSchema).min(1, "Every lexicon entry requires at least one verified provenance record"),
  })
  .strict()
  .superRefine((entry, ctx) => {
    if (!entry.id.startsWith(`${entry.script}:`)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["id"],
        message: `Entry id "${entry.id}" must start with script prefix "${entry.script}:"`,
      });
    }
  });
export type LexiconEntry = z.infer<typeof LexiconEntrySchema>;

/** Lazy-loaded per-letter lexicon chunk (`public/data/lexicon/{ar,he,el}/<letter>.json`). */
export const LexiconChunkSchema = z
  .object({
    schemaVersion: z.literal(1),
    kind: z.literal("lexicon"),
    script: CorpusScriptSchema,
    letter: z.string().min(1),
    generatedAt: z.string().datetime(),
    sources: z.array(ApprovedCorpusSourceIdSchema).min(1),
    entries: z.record(z.string().min(1), LexiconEntrySchema),
  })
  .strict()
  .superRefine((chunk, ctx) => {
    const declared = new Set(chunk.sources);
    for (const [k, entry] of Object.entries(chunk.entries)) {
      if (entry.script !== chunk.script) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["entries", k, "script"],
          message: `Entry script "${entry.script}" does not match chunk script "${chunk.script}"`,
        });
      }
      for (const p of entry.provenance) {
        if (!declared.has(p.sourceId)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["entries", k, "provenance"],
            message: `Entry cites sourceId "${p.sourceId}" not listed in chunk.sources`,
          });
        }
      }
    }
  });
export type LexiconChunk = z.infer<typeof LexiconChunkSchema>;

/**
 * Lazy-loaded surface-form lookup index (`public/data/lexicon/{ar,he,el}/index.json`).
 * Maps verified inflected surface forms (from OSHB / STEPBible TAGNT) to `[lexiconId, letterChunk]`
 * so MorphStore resolves inflected words cleanly while fetching only the needed letter chunk.
 */
export const LexiconIndexSchema = z
  .object({
    schemaVersion: z.literal(1),
    kind: z.literal("lexicon-index"),
    script: CorpusScriptSchema,
    generatedAt: z.string().datetime(),
    topCount: z.number().int().positive(),
    corpusTokenTotal: z.number().int().positive(),
    coveredTokenTotal: z.number().int().positive(),
    coveragePercent: z.number().min(0).max(100),
    sources: z.array(ApprovedCorpusSourceIdSchema).min(1),
    provenance: z.array(ProvenanceRecordSchema).min(1),
    forms: z.record(
      z.string().min(1),
      z.tuple([
        z.string().regex(/^(ar|he|el):[A-Za-z0-9._:-]+$/),
        z.string().min(1),
      ])
    ),
  })
  .strict();
export type LexiconIndex = z.infer<typeof LexiconIndexSchema>;

/** Compact token-level morphological parse record inside a chapter morph chunk. */
export const MorphTokenSchema = z
  .object({
    i: z.number().int().nonnegative(),
    t: z.string().min(1),
    lemma: z.string().min(1),
    lexiconId: z.string().regex(/^(ar|he|el):[A-Za-z0-9._:-]+$/).optional(),
    root: z.string().min(1).optional(),
    pos: z.string().min(1),
    morph: z.string().min(1),
    gloss: z.string().min(1).optional(),
  })
  .strict();
export type MorphToken = z.infer<typeof MorphTokenSchema>;

/** Lazy-loaded per-chapter morphology chunk (`public/data/morph/{ar,he,el}/<chapter>.json`). */
export const ChapterMorphChunkSchema = z
  .object({
    schemaVersion: z.literal(1),
    kind: z.literal("morph"),
    script: CorpusScriptSchema,
    chapterKey: z.string().min(1),
    generatedAt: z.string().datetime(),
    sources: z.array(ApprovedCorpusSourceIdSchema).min(1),
    provenance: z.array(ProvenanceRecordSchema).min(1),
    verses: z.record(z.string().regex(/^\d+$/), z.array(MorphTokenSchema).min(1)),
  })
  .strict();
export type ChapterMorphChunk = z.infer<typeof ChapterMorphChunkSchema>;

/** Single word audio timing span `[wordStartIdx, wordEndIdxExclusive, startMs, endMs]`. */
export const WordTimingSpanSchema = z
  .tuple([
    z.number().int().nonnegative(),
    z.number().int().positive(),
    z.number().int().nonnegative(),
    z.number().int().nonnegative(),
  ])
  .refine(([wStart, wEnd, tStart, tEnd]) => wEnd > wStart && tEnd >= tStart, {
    message: "Timing span must satisfy wordEnd > wordStart and endMs >= startMs",
  });
export type WordTimingSpan = z.infer<typeof WordTimingSpanSchema>;

/** Lazy-loaded per-chapter audio word-timestamp chunk (`public/data/timestamps/{ar,he,el}/<reciter>/<chapter>.json`). */
export const AudioTimestampChunkSchema = z
  .object({
    schemaVersion: z.literal(1),
    kind: z.literal("timestamps"),
    script: CorpusScriptSchema,
    reciterId: z.string().regex(/^[a-z0-9._-]+$/),
    chapterKey: z.string().min(1),
    generatedAt: z.string().datetime(),
    sources: z.array(ApprovedCorpusSourceIdSchema).min(1),
    provenance: z.array(ProvenanceRecordSchema).min(1),
    verses: z.record(z.string().regex(/^\d+$/), z.array(WordTimingSpanSchema).min(1)),
  })
  .strict();
export type AudioTimestampChunk = z.infer<typeof AudioTimestampChunkSchema>;

/**
 * Verified or hidden-flagged Hadith collection entry (`public/data/hadith/collections.json`).
 * Structurally guarantees:
 * - Verified entries carry verbatim text, visible attribution credit, and approved provenance.
 * - Unverified/unavailable entries stay hidden (`verified: false`, `text: null`, `hiddenReason`).
 */
export const HadithVerifiedEntrySchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    book: z.enum(["bukhari", "muslim", "nawawi", "riyad"]),
    ref: z.string().min(1),
    topic: z.string().min(1),
    verified: z.literal(true),
    hadeethEncId: z.string().regex(/^\d+$/),
    title: z.string().min(1),
    text: z.string().min(1),
    textAr: z.string().min(1),
    narratorAttribution: z.string().min(1),
    grade: z.string().min(1),
    referenceAr: z.string().min(1),
    sourceCredit: z.string().includes("HadeethEnc.com"),
    sourceUrl: z.string().url(),
    note: z.string().min(1).nullable().optional(),
    provenance: z.array(ProvenanceRecordSchema).min(1),
  })
  .strict();

export const HadithHiddenEntrySchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    book: z.enum(["bukhari", "muslim", "nawawi", "riyad"]),
    ref: z.string().min(1),
    topic: z.string().min(1),
    verified: z.literal(false),
    hadeethEncId: z.string().regex(/^\d+$/).nullable(),
    text: z.null(),
    textAr: z.null(),
    hiddenReason: z.string().min(1),
  })
  .strict();

export const HadithEntrySchema = z.discriminatedUnion("verified", [
  HadithVerifiedEntrySchema,
  HadithHiddenEntrySchema,
]);
export type HadithEntry = z.infer<typeof HadithEntrySchema>;

/** Lazy-loaded attributed Hadith collections chunk (`public/data/hadith/collections.json`). */
export const HadithCollectionsChunkSchema = z
  .object({
    schemaVersion: z.literal(1),
    kind: z.literal("hadith-collections"),
    generatedAt: z.string().datetime(),
    sources: z.array(ApprovedCorpusSourceIdSchema).min(1),
    provenance: z.array(ProvenanceRecordSchema).min(1),
    collections: z
      .object({
        bukhari: z.array(HadithEntrySchema),
        muslim: z.array(HadithEntrySchema),
        nawawi: z.array(HadithEntrySchema),
        riyad: z.array(HadithEntrySchema),
      })
      .strict(),
  })
  .strict()
  .superRefine((chunk, ctx) => {
    const declared = new Set(chunk.sources);
    for (const [book, entries] of Object.entries(chunk.collections)) {
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        if (!entry) continue;
        if (entry.book !== book) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["collections", book, i, "book"],
            message: `Hadith entry book "${entry.book}" does not match collection key "${book}"`,
          });
        }
        if (entry.verified === true) {
          for (const p of entry.provenance) {
            if (!declared.has(p.sourceId)) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ["collections", book, i, "provenance"],
                message: `Hadith entry cites sourceId "${p.sourceId}" not listed in chunk.sources`,
              });
            }
          }
        }
      }
    }
  });
export type HadithCollectionsChunk = z.infer<typeof HadithCollectionsChunkSchema>;

/**
 * Compact word tuple inside offline surah chunks:
 * `[surfaceUthmani, rootOrNull, lemmaOrNull, posOrNull, glossOrNull]`
 * or 6-tuple with compact MAQAM inflectional/clitic feature string:
 * `[surfaceUthmani, rootOrNull, lemmaOrNull, posOrNull, glossOrNull, morphFeaturesOrNull]`.
 */
export const QuranSurahWordSchema = z.union([
  z.tuple([
    z.string().min(1),
    z.string().min(1).nullable(),
    z.string().min(1).nullable(),
    z.string().min(1).nullable(),
    z.string().min(1).nullable(),
  ]),
  z.tuple([
    z.string().min(1),
    z.string().min(1).nullable(),
    z.string().min(1).nullable(),
    z.string().min(1).nullable(),
    z.string().min(1).nullable(),
    z.string().min(1).nullable(),
  ]),
]);
export type QuranSurahWord = z.infer<typeof QuranSurahWordSchema>;

/** Single verse inside an offline lazy-loaded Qur'an surah chunk (`public/data/quran/surah/<1..114>.json`). */
export const QuranSurahVerseSchema = z
  .object({
    n: z.number().int().positive(),
    ar: z.string().min(1),
    tr: z.string().min(1),
    ya: z.string().min(1),
    pk: z.string().min(1),
    w: z.array(QuranSurahWordSchema).min(1),
  })
  .strict();
export type QuranSurahVerse = z.infer<typeof QuranSurahVerseSchema>;

/** Lazy-loaded per-surah offline Qur'an chunk (`public/data/quran/surah/<1..114>.json`). */
export const QuranSurahChunkSchema = z
  .object({
    schemaVersion: z.literal(1),
    kind: z.literal("quran-surah"),
    surah: z.number().int().min(1).max(114),
    nameAr: z.string().min(1),
    nameEn: z.string().min(1),
    revelationType: z.enum(["Meccan", "Medinan"]),
    ayahCount: z.number().int().positive(),
    basmala: z.string().min(1).nullable(),
    generatedAt: z.string().datetime(),
    sources: z.array(ApprovedCorpusSourceIdSchema).min(1),
    provenance: z.array(ProvenanceRecordSchema).min(1),
    verses: z.array(QuranSurahVerseSchema).min(1),
  })
  .strict()
  .superRefine((chunk, ctx) => {
    if (chunk.verses.length !== chunk.ayahCount) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["verses"],
        message: `Surah ${chunk.surah} declares ayahCount=${chunk.ayahCount} but has ${chunk.verses.length} verses`,
      });
    }
    const declared = new Set(chunk.sources);
    for (const p of chunk.provenance) {
      if (!declared.has(p.sourceId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["provenance"],
          message: `Provenance cites sourceId "${p.sourceId}" not listed in chunk.sources`,
        });
      }
    }
  });
export type QuranSurahChunk = z.infer<typeof QuranSurahChunkSchema>;

/** Compact verse entry `[surah, ayah, arPlain, arUthmani, ya, pk, rootsSpaceDelimited]` for offline search. */
export const QuranSearchEntrySchema = z.tuple([
  z.number().int().min(1).max(114),
  z.number().int().positive(),
  z.string().min(1),
  z.string().min(1),
  z.string().min(1),
  z.string().min(1),
  z.string(),
]);
export type QuranSearchEntry = z.infer<typeof QuranSearchEntrySchema>;

/** Lazy-loaded multi-script offline Qur'an search index (`public/data/quran/search-index.json`). */
export const QuranSearchIndexSchema = z
  .object({
    schemaVersion: z.literal(1),
    kind: z.literal("quran-search-index"),
    verseCount: z.number().int().positive(),
    generatedAt: z.string().datetime(),
    sources: z.array(ApprovedCorpusSourceIdSchema).min(1),
    provenance: z.array(ProvenanceRecordSchema).min(1),
    verses: z.array(QuranSearchEntrySchema).min(1),
  })
  .strict()
  .superRefine((chunk, ctx) => {
    if (chunk.verses.length !== chunk.verseCount) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["verses"],
        message: `Search index declares verseCount=${chunk.verseCount} but has ${chunk.verses.length} verses`,
      });
    }
    const declared = new Set(chunk.sources);
    for (const p of chunk.provenance) {
      if (!declared.has(p.sourceId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["provenance"],
          message: `Provenance cites sourceId "${p.sourceId}" not listed in chunk.sources`,
        });
      }
    }
  });
export type QuranSearchIndex = z.infer<typeof QuranSearchIndexSchema>;

/** Single root occurrence `[surah, ayah, wordIdx0Based, surfaceUthmani, glossOrNull]`. */
export const RootOccurrenceSchema = z.tuple([
  z.number().int().min(1).max(114),
  z.number().int().positive(),
  z.number().int().nonnegative(),
  z.string().min(1),
  z.string().min(1).nullable(),
]);
export type RootOccurrence = z.infer<typeof RootOccurrenceSchema>;

/** Provenance-tagged Arabic root concordance entry inside a per-letter chunk. */
export const RootConcordanceEntrySchema = z
  .object({
    root: z.string().min(1),
    count: z.number().int().positive(),
    verseCount: z.number().int().positive(),
    lemmas: z.array(z.string().min(1)).max(24),
    refs: z.array(RootOccurrenceSchema).min(1),
  })
  .strict();
export type RootConcordanceEntry = z.infer<typeof RootConcordanceEntrySchema>;

/** Lazy-loaded per-first-radical Arabic Root Concordance chunk (`public/data/quran/concordance/<letter>.json`). */
export const RootConcordanceChunkSchema = z
  .object({
    schemaVersion: z.literal(1),
    kind: z.literal("quran-root-concordance"),
    letter: z.string().min(1),
    generatedAt: z.string().datetime(),
    sources: z.array(ApprovedCorpusSourceIdSchema).min(1),
    provenance: z.array(ProvenanceRecordSchema).min(1),
    roots: z.record(z.string().min(1), RootConcordanceEntrySchema),
  })
  .strict()
  .superRefine((chunk, ctx) => {
    const declared = new Set(chunk.sources);
    for (const p of chunk.provenance) {
      if (!declared.has(p.sourceId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["provenance"],
          message: `Provenance cites sourceId "${p.sourceId}" not listed in chunk.sources`,
        });
      }
    }
  });
export type RootConcordanceChunk = z.infer<typeof RootConcordanceChunkSchema>;

/** Approved license-clean Tafsir edition keys. */
export const QuranTafsirEditionKeySchema = z.enum(["en-mukhtasar", "ar-baghawi"]);
export type QuranTafsirEditionKey = z.infer<typeof QuranTafsirEditionKeySchema>;

/** Lazy-loaded per-surah Qur'an Tafsir chunk (`public/data/quran/tafsir/<edition>/<1..114>.json`). */
export const QuranTafsirChunkSchema = z
  .object({
    schemaVersion: z.literal(1),
    kind: z.literal("quran-tafsir"),
    editionKey: QuranTafsirEditionKeySchema,
    language: z.enum(["en", "ar"]),
    direction: z.enum(["ltr", "rtl"]),
    title: z.string().min(1),
    scholar: z.string().min(1),
    version: z.string().min(1),
    surah: z.number().int().min(1).max(114),
    generatedAt: z.string().datetime(),
    sources: z.array(ApprovedCorpusSourceIdSchema).min(1),
    provenance: z.array(ProvenanceRecordSchema).min(1),
    verses: z.record(z.string().regex(/^\d+$/), z.string().min(1)),
  })
  .strict()
  .superRefine((chunk, ctx) => {
    const declared = new Set(chunk.sources);
    for (const p of chunk.provenance) {
      if (!declared.has(p.sourceId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["provenance"],
          message: `Provenance cites sourceId "${p.sourceId}" not listed in chunk.sources`,
        });
      }
    }
  });
export type QuranTafsirChunk = z.infer<typeof QuranTafsirChunkSchema>;

/** Static index manifest (`public/data/manifest.json`) so MorphStore never fires 404s for unpopulated chunks. */
export const CorpusManifestSchema = z
  .object({
    schemaVersion: z.literal(1),
    generatedAt: z.string().datetime(),
    lexiconIndex: z
      .object({
        ar: z.boolean(),
        he: z.boolean(),
        el: z.boolean(),
      })
      .strict()
      .optional(),
    lexicon: z.object({
      ar: z.array(z.string().min(1)),
      he: z.array(z.string().min(1)),
      el: z.array(z.string().min(1)),
    }).strict(),
    morph: z.object({
      ar: z.array(z.string().min(1)),
      he: z.array(z.string().min(1)),
      el: z.array(z.string().min(1)),
    }).strict(),
    timestamps: z.object({
      ar: z.record(z.string().min(1), z.array(z.string().min(1))),
      he: z.record(z.string().min(1), z.array(z.string().min(1))),
      el: z.record(z.string().min(1), z.array(z.string().min(1))),
    }).strict(),
    hadith: z.array(z.string().min(1)).optional(),
    quran: z
      .object({
        surahs: z.array(z.string().regex(/^\d+$/)),
        searchIndex: z.boolean(),
        concordance: z.array(z.string().min(1)),
        tafsir: z
          .record(
            QuranTafsirEditionKeySchema,
            z
              .object({
                title: z.string().min(1),
                scholar: z.string().min(1),
                language: z.enum(["en", "ar"]),
                direction: z.enum(["ltr", "rtl"]),
                version: z.string().min(1),
                sourceId: ApprovedCorpusSourceIdSchema,
                license: z.string().min(1),
                attribution: z.string().min(1),
                url: z.string().url(),
                surahs: z.array(z.string().regex(/^\d+$/)),
              })
              .strict()
          )
          .optional(),
      })
      .strict()
      .optional(),
    sources: z.array(ApprovedCorpusSourceIdSchema),
  })
  .strict();
export type CorpusManifest = z.infer<typeof CorpusManifestSchema>;

