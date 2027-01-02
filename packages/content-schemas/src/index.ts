import { z } from "zod";

/** Supported languages across the brand family. */
export const LanguageCodeSchema = z.enum(["en", "ar", "he", "el", "am", "fr", "gez"]);
export type LanguageCode = z.infer<typeof LanguageCodeSchema>;

/** Text direction for native LTR/RTL rendering. */
export const TextDirectionSchema = z.enum(["ltr", "rtl"]);
export type TextDirection = z.infer<typeof TextDirectionSchema>;

/** Publication lifecycle status used across all brands. */
export const ContentStatusSchema = z.enum(["draft", "coming-soon", "published"]);
export type ContentStatus = z.infer<typeof ContentStatusSchema>;

/** Shared base frontmatter schema for journal posts, notes, and essays. */
const IsoDateOrDateSchema = z.union([z.string().date(), z.date()]);

export const BaseEntrySchema = z.object({
  title: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase kebab-case slugs").optional(),
  summary: z.string().min(1).max(280),
  status: ContentStatusSchema.default("draft"),
  publishedAt: IsoDateOrDateSchema.optional(),
  updatedAt: IsoDateOrDateSchema.optional(),
  tags: z.array(z.string().min(1)).default([]),
  lang: LanguageCodeSchema.default("en"),
  dir: TextDirectionSchema.default("ltr"),
});
export type BaseEntry = z.infer<typeof BaseEntrySchema>;

/** Collective.Remembering — documentary project / story unit. */
export const ProjectSchema = BaseEntrySchema.extend({
  location: z.string().min(1),
  year: z.number().int().min(1900).max(2100),
  medium: z
    .array(z.enum(["photography", "film", "reels", "commercial-art", "archive"]))
    .min(1),
  clientOrSubject: z.string().min(1).optional(),
  coverImage: z.object({
    src: z.string().min(1),
    alt: z.string().min(1),
    credit: z.string().min(1),
  }),
  gallery: z
    .array(
      z.object({
        src: z.string().min(1),
        alt: z.string().min(1),
        caption: z.string().optional(),
      })
    )
    .default([]),
  storyRole: z.string().min(1).optional(),
  featured: z.boolean().default(false),
});
export type Project = z.infer<typeof ProjectSchema>;

/** Emuna.Institute — scriptural/scientific proof unit. */
export const ProofSchema = BaseEntrySchema.extend({
  scriptureConcept: z.string().min(1),
  traditionSource: z.string().min(1),
  scientificDomain: z.enum([
    "cosmology",
    "biology",
    "physics",
    "history",
    "psychology",
    "other",
  ]),
  claimSummary: z.string().min(1),
  evidenceLevel: z.enum(["established", "emerging", "philosophical"]),
  sources: z
    .array(
      z.object({
        title: z.string().min(1),
        author: z.string().min(1).optional(),
        year: z.number().int().optional(),
        url: z.string().url().optional(),
        type: z.enum(["scripture", "peer-reviewed", "commentary"]),
      })
    )
    .min(1),
  reflection: z.string().min(1),
});
export type Proof = z.infer<typeof ProofSchema>;

/** PanAfricaConnect — nation / people profile unit (i18n-ready). */
export const NationProfileSchema = BaseEntrySchema.extend({
  region: z.enum(["north", "west", "east", "central", "southern", "diaspora"]),
  countryOrPeople: z.string().min(1),
  languages: z.array(z.string().min(1)).default([]),
  culturalEtiquette: z.array(z.string().min(1)).default([]),
  economicOpportunities: z.array(z.string().min(1)).default([]),
  travelAndRelocation: z.array(z.string().min(1)).default([]),
  sources: z
    .array(
      z.object({
        title: z.string().min(1),
        url: z.string().url().optional(),
      })
    )
    .default([]),
  translationStatus: z
    .record(LanguageCodeSchema, z.enum(["complete", "in-progress", "planned"]))
    .default({ en: "complete" }),
});
export type NationProfile = z.infer<typeof NationProfileSchema>;

/** DivineRightly — licensed translation record (enforces DECISIONS.md rule). */
export const LicensedTranslationSchema = z.object({
  source: z.string().min(1),
  license: z.string().min(1),
  licenseUrl: z.string().url().optional(),
  text: z.string().min(1),
});
export type LicensedTranslation = z.infer<typeof LicensedTranslationSchema>;

/** DivineRightly — structured verse/word record for future corpus data. */
export const ScriptureVerseSchema = z.object({
  id: z.string().regex(/^(quran|torah|gospel|ethiopian):[a-z0-9-]+:\d+$/, "Expected tradition:book:verse"),
  tradition: z.enum(["quran", "torah", "gospel", "ethiopian"]),
  language: z.enum(["ar", "he", "el", "gez"]),
  originalText: z.string().min(1),
  transliteration: z.string().min(1),
  translations: z.array(LicensedTranslationSchema).min(1),
  words: z
    .array(
      z.object({
        index: z.number().int().nonnegative(),
        token: z.string().min(1),
        lemma: z.string().optional(),
        root: z.string().optional(),
        morphology: z.string().optional(),
        gloss: z.string().min(1),
        symbolNote: z.string().optional(),
      })
    )
    .default([]),
  audio: z
    .object({
      recitationUrl: z.string().url().optional(),
      translationUrl: z.string().url().optional(),
      license: z.string().min(1),
      wordTimingsMs: z.array(z.number().int().nonnegative()).default([]),
    })
    .optional(),
  crossRefs: z.array(z.string()).default([]),
  exegesisIds: z.array(z.string()).default([]),
});
export type ScriptureVerse = z.infer<typeof ScriptureVerseSchema>;

/** DivineRightly — language learning lesson metadata. */
export const LessonSchema = BaseEntrySchema.extend({
  track: z.enum(["arabic", "hebrew", "greek", "geez"]),
  level: z.enum(["foundations", "intermediate", "advanced"]),
  estimatedMinutes: z.number().int().positive(),
  prerequisites: z.array(z.string()).default([]),
});
export type Lesson = z.infer<typeof LessonSchema>;

export {
  APPROVED_CORPUS_SOURCES,
  APPROVED_CORPUS_SOURCE_IDS,
  ApprovedCorpusSourceIdSchema,
  AudioTimestampChunkSchema,
  ChapterMorphChunkSchema,
  CorpusManifestSchema,
  CorpusScriptSchema,
  HadithCollectionsChunkSchema,
  HadithEntrySchema,
  HadithHiddenEntrySchema,
  HadithVerifiedEntrySchema,
  LexiconChunkSchema,
  LexiconEntrySchema,
  LexiconIndexSchema,
  MorphTokenSchema,
  ProvenanceRecordSchema,
  QuranSearchEntrySchema,
  QuranSearchIndexSchema,
  QuranSurahChunkSchema,
  QuranSurahVerseSchema,
  QuranSurahWordSchema,
  QuranTafsirChunkSchema,
  QuranTafsirEditionKeySchema,
  RootConcordanceChunkSchema,
  RootConcordanceEntrySchema,
  RootOccurrenceSchema,
  WordTimingSpanSchema,
  type ApprovedCorpusSourceId,
  type AudioTimestampChunk,
  type ChapterMorphChunk,
  type CorpusManifest,
  type CorpusScript,
  type HadithCollectionsChunk,
  type HadithEntry,
  type LexiconChunk,
  type LexiconEntry,
  type LexiconIndex,
  type MorphToken,
  type ProvenanceRecord,
  type QuranSearchEntry,
  type QuranSearchIndex,
  type QuranSurahChunk,
  type QuranSurahVerse,
  type QuranSurahWord,
  type QuranTafsirChunk,
  type QuranTafsirEditionKey,
  type RootConcordanceChunk,
  type RootConcordanceEntry,
  type RootOccurrence,
  type WordTimingSpan,
} from "./corpus.js";

