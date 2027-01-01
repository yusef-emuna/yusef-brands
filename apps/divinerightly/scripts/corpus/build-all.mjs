import path from "node:path";
import { buildHebrewCorpus } from "./build-hebrew.mjs";
import { buildGreekCorpus } from "./build-greek.mjs";
import { buildQuranTimestamps } from "./build-quran-timestamps.mjs";
import { buildHadithCollections } from "./build-hadith.mjs";
import { GENERATED_AT, PUBLIC_DATA_ROOT, writeDeterministicJson } from "./sources.mjs";

async function main() {
  const he = await buildHebrewCorpus();
  const el = await buildGreekCorpus();
  const ts = await buildQuranTimestamps();
  const hadith = await buildHadithCollections();

  const allSources = [
    ...new Set([...he.sources, ...el.sources, ...ts.sources, ...hadith.sources]),
  ].sort();

  const manifest = {
    schemaVersion: 1,
    generatedAt: GENERATED_AT,
    lexiconIndex: {
      ar: false,
      he: true,
      el: true,
    },
    lexicon: {
      ar: [],
      he: he.letters,
      el: el.letters,
    },
    morph: {
      ar: [],
      he: [],
      el: [],
    },
    timestamps: {
      ar: ts.manifestChaptersByReciter,
      he: {},
      el: {},
    },
    hadith: ["collections"],
    sources: allSources,
  };

  writeDeterministicJson(path.join(PUBLIC_DATA_ROOT, "manifest.json"), manifest);

  console.log("=== Phase 2D Full Corpus & Attribution ETL Summary ===");
  console.log(
    `Hebrew (Tanakh 39 books + Strong's/TBESH): ${he.entryCount} lemmas (${he.attestedCount} attested, ${he.unattestedCount} unattested) across ${he.letters.length} letter chunks, ` +
      `${he.surfaceFormCount} surface forms, Tanakh ${he.coveredTokenTotal}/${he.corpusTokenTotal} (${he.coveragePercent}%), Torah ${he.torahCoveredTotal}/${he.torahTokenTotal} (${he.torahCoveragePercent}%)`
  );
  console.log(
    `Greek  (NT 27 books TR + Abbott-Smith):    ${el.entryCount} lemmas (${el.strongsCount} Strong's + ${el.extraAbbottSmithCount} standalone AS, ${el.attestedCount} attested) across ${el.letters.length} letter chunks, ` +
      `${el.surfaceFormCount} surface forms, NT TR ${el.coveredTokenTotal}/${el.corpusTokenTotal} (${el.coveragePercent}%), Gospels ${el.gospelsCoveredTotal}/${el.gospelsTokenTotal} (${el.gospelsCoveragePercent}%)`
  );
  for (const s of ts.stats) {
    console.log(
      `Timestamps (${s.reciterId}): ${s.surahs} surahs, ${s.ayahs} ayahs, ${s.keptSegments} word spans ` +
        `(${s.droppedSegments} degenerate dropped), ${(s.totalBytes / 1024).toFixed(1)} KB total ` +
        `(${(s.minBytes / 1024).toFixed(2)}–${(s.maxBytes / 1024).toFixed(1)} KB/surah)`
    );
  }
  console.log(
    `Hadith (HadeethEnc.com): ${hadith.verifiedCount} verified verbatim cards, ${hadith.hiddenCount} hidden/flagged`
  );
  console.log(`Manifest sources (${allSources.length}): ${allSources.join(", ")}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
