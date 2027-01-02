#!/usr/bin/env node
/**
 * Deterministic Stage 2 Phase C Tafsir ETL:
 * Generates 228 lazy per-surah static Tafsir JSON chunks from the official certified
 * Tafsir Center for Quranic Studies (https://tafsir.net) CC BY 4.0 dataset
 * (`tafsircenter/tafsir-mcp-data`, pinned rev `dbbfa77518a724a10e72d8d7fd48d2d36a50fa9e`):
 *
 *   1. English *Al-Mukhtasar fi al-Tafsir* (6,236 verses, verbatim):
 *      public/data/quran/tafsir/en-mukhtasar/<1..114>.json
 *   2. Arabic *Tafsir al-Baghawi* (*Ma'alim al-Tanzil*, Imam al-Baghawi d. 510H, 6,236 verses, verbatim):
 *      public/data/quran/tafsir/ar-baghawi/<1..114>.json
 *   3. Updates public/data/manifest.json with `quran.tafsir` metadata & approved sources.
 *
 * License verification (logged in DECISIONS.md):
 *   - tafsirnet-en-mukhtasar-ccby4 : CC BY 4.0 (Tafsir Center for Quranic Studies, tafsir.net)
 *   - tafsirnet-ar-baghawi-ccby4   : CC BY 4.0 (Imam al-Baghawi d. 510H / Tafsir Center, tafsir.net)
 *   - Zero ShareAlike, zero Non-Commercial.
 *   - Explicitly excluded: Darussalam Ibn Kathir EN, Fons Vitae Jalalayn EN, Ma'ariful Qur'an EN.
 */

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import {
  APPROVED_CORPUS_SOURCES,
  CorpusManifestSchema,
  QuranTafsirChunkSchema,
} from "../../../../packages/content-schemas/dist/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(__dirname, "../..");
const dataRoot = path.join(appRoot, "public", "data");
const tafsirRoot = path.join(dataRoot, "quran", "tafsir");
const manifestPath = path.join(dataRoot, "manifest.json");
const cacheDir = "/tmp/divinerightly-phase-c-cache";
const dbCachePath = path.join(cacheDir, "quran.db");

const DATASET_REV = "dbbfa77518a724a10e72d8d7fd48d2d36a50fa9e";
const DATASET_SHORT_REV = DATASET_REV.slice(0, 8);
const DATASET_DB_URL = `https://huggingface.co/datasets/tafsircenter/tafsir-mcp-data/resolve/${DATASET_REV}/quran.db`;
const GENERATED_AT = "2027-01-02T00:00:00.000Z";

const EDITIONS = [
  {
    editionKey: "en-mukhtasar",
    language: "en",
    direction: "ltr",
    title: "Al-Mukhtasar fi al-Tafsir (English)",
    scholar: "Tafsir Center for Quranic Studies (Markaz Tafsir)",
    version: `tafsir-mcp-data@${DATASET_SHORT_REV}`,
    sourceId: "tafsirnet-en-mukhtasar-ccby4",
    tableLabel: "QuranTafseer.Mukhtasaren",
    sql: "SELECT surahNo AS surah, ayahNo AS ayah, Mukhtasaren AS text FROM QuranTafseer ORDER BY surahNo, ayahNo",
  },
  {
    editionKey: "ar-baghawi",
    language: "ar",
    direction: "rtl",
    title: "Tafsir al-Baghawi (Ma'alim al-Tanzil)",
    scholar: "Imam al-Husayn ibn Mas'ud al-Baghawi (d. 510H)",
    version: `tafsir-mcp-data@${DATASET_SHORT_REV}`,
    sourceId: "tafsirnet-ar-baghawi-ccby4",
    tableLabel: "tafsir_baghawy.tafsir",
    sql: "SELECT sura AS surah, aya AS ayah, tafsir AS text FROM tafsir_baghawy ORDER BY sura, aya",
  },
];

function ensureDatabase() {
  fs.mkdirSync(cacheDir, { recursive: true });
  if (fs.existsSync(dbCachePath) && fs.statSync(dbCachePath).size > 100_000_000) {
    return dbCachePath;
  }
  console.log(`Downloading certified Tafsir Center quran.db (rev ${DATASET_SHORT_REV}) ...`);
  execFileSync("curl", ["-fSL", "--retry", "2", "-o", dbCachePath, DATASET_DB_URL], {
    stdio: "inherit",
  });
  return dbCachePath;
}

function main() {
  const dbPath = ensureDatabase();
  const db = new DatabaseSync(dbPath, { readOnly: true });

  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  if (!manifest.quran) {
    throw new Error("manifest.json is missing quran metadata; run build-quran-phase-b.mjs first");
  }
  manifest.quran.tafsir = {};

  for (const ed of EDITIONS) {
    const reg = APPROVED_CORPUS_SOURCES[ed.sourceId];
    if (!reg) {
      throw new Error(`Source "${ed.sourceId}" is not in APPROVED_CORPUS_SOURCES`);
    }
    const rows = db.prepare(ed.sql).all();
    if (rows.length !== 6236) {
      throw new Error(`Expected 6,236 rows for ${ed.editionKey}, got ${rows.length}`);
    }

    const bySurah = new Map();
    for (const row of rows) {
      const s = Number(row.surah);
      const a = Number(row.ayah);
      const txt = String(row.text || "").trim();
      if (!(s >= 1 && s <= 114 && a >= 1) || !txt) {
        throw new Error(`Empty or invalid row in ${ed.editionKey} at ${s}:${a}`);
      }
      let map = bySurah.get(s);
      if (!map) {
        map = {};
        bySurah.set(s, map);
      }
      map[String(a)] = txt;
    }

    const outDir = path.join(tafsirRoot, ed.editionKey);
    fs.mkdirSync(outDir, { recursive: true });

    let totalRaw = 0;
    let totalGz = 0;
    let largest = { surah: 1, raw: 0, gz: 0 };
    let smallest = { surah: 1, raw: Infinity, gz: Infinity };
    const surahList = [];

    for (let s = 1; s <= 114; s++) {
      const verses = bySurah.get(s);
      if (!verses || Object.keys(verses).length === 0) {
        throw new Error(`Missing surah ${s} in ${ed.editionKey}`);
      }
      const chunk = {
        schemaVersion: 1,
        kind: "quran-tafsir",
        editionKey: ed.editionKey,
        language: ed.language,
        direction: ed.direction,
        title: ed.title,
        scholar: ed.scholar,
        version: ed.version,
        surah: s,
        generatedAt: GENERATED_AT,
        sources: [ed.sourceId],
        provenance: [
          {
            sourceId: ed.sourceId,
            entryRef: `${ed.tableLabel} Surah ${s} (1-${Object.keys(verses).length}, rev ${DATASET_SHORT_REV})`,
            license: reg.license,
            url: reg.url,
          },
        ],
        verses,
      };

      QuranTafsirChunkSchema.parse(chunk);
      const jsonStr = JSON.stringify(chunk);
      fs.writeFileSync(path.join(outDir, `${s}.json`), jsonStr, "utf8");
      const raw = Buffer.byteLength(jsonStr, "utf8");
      const gz = zlib.gzipSync(jsonStr).length;
      totalRaw += raw;
      totalGz += gz;
      if (gz > largest.gz) largest = { surah: s, raw, gz };
      if (gz < smallest.gz) smallest = { surah: s, raw, gz };
      surahList.push(String(s));
    }

    manifest.quran.tafsir[ed.editionKey] = {
      title: ed.title,
      scholar: ed.scholar,
      language: ed.language,
      direction: ed.direction,
      version: ed.version,
      sourceId: ed.sourceId,
      license: reg.license,
      attribution: reg.attribution,
      url: reg.url,
      surahs: surahList,
    };
    if (!manifest.sources.includes(ed.sourceId)) {
      manifest.sources.push(ed.sourceId);
    }

    console.log(
      `PASS | ${ed.editionKey}: 114 surahs (6,236 verses) | ${(totalRaw / 1024).toFixed(1)} KB raw / ${(totalGz / 1024).toFixed(1)} KB gz ` +
        `(smallest: Surah ${smallest.surah} ${(smallest.gz / 1024).toFixed(1)} KB gz; largest: Surah ${largest.surah} ${(largest.raw / 1024).toFixed(1)} KB raw / ${(largest.gz / 1024).toFixed(1)} KB gz)`
    );
  }

  db.close();
  manifest.generatedAt = GENERATED_AT;
  CorpusManifestSchema.parse(manifest);
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  console.log("=== Phase C Tafsir ETL Complete (228 chunks validated & registered) ===");
}

main();
