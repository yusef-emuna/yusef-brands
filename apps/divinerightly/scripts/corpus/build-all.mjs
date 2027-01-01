import path from "node:path";
import { buildHebrewCorpus } from "./build-hebrew.mjs";
import { buildGreekCorpus } from "./build-greek.mjs";
import { GENERATED_AT, PUBLIC_DATA_ROOT, writeDeterministicJson } from "./sources.mjs";

async function main() {
  const he = await buildHebrewCorpus();
  const el = await buildGreekCorpus();

  const allSources = [...new Set([...he.sources, ...el.sources])].sort();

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
      ar: {},
      he: {},
      el: {},
    },
    sources: allSources,
  };

  writeDeterministicJson(path.join(PUBLIC_DATA_ROOT, "manifest.json"), manifest);

  console.log("=== Phase 2B Corpus ETL Summary ===");
  console.log(
    `Hebrew (Torah Gen–Deut): ${he.entryCount} lemmas across ${he.letters.length} letter chunks, ` +
      `${he.surfaceFormCount} surface forms, covering ${he.coveredTokenTotal}/${he.corpusTokenTotal} tokens (${he.coveragePercent}%)`
  );
  console.log(
    `Greek  (Gospels TR):     ${el.entryCount} lemmas across ${el.letters.length} letter chunks, ` +
      `${el.surfaceFormCount} surface forms, covering ${el.coveredTokenTotal}/${el.corpusTokenTotal} tokens (${el.coveragePercent}%)`
  );
  console.log(`Manifest sources (${allSources.length}): ${allSources.join(", ")}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
