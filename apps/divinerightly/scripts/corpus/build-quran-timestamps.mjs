import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import {
  GENERATED_AT,
  PUBLIC_DATA_ROOT,
  UPSTREAM_PINS,
  ensureDownloadedFile,
} from "./sources.mjs";

/**
 * Verified clean reciters in `cpfair/quran-align` release-2016-11-24 matching DivineRightly's reciterIds.
 * Note: `Abdurrahmaan_As-Sudais_192kbps.json` in the upstream zip starts with an upstream PocketSphinx
 * crash trace and is intentionally excluded so `ar.abdurrahmaansudais` remains honestly on "Estimated sync".
 */
const RECITER_MAP = [
  { reciterId: "ar.alafasy", zipEntry: "Alafasy_128kbps.json" },
  { reciterId: "ar.husary", zipEntry: "Husary_64kbps.json" },
  { reciterId: "ar.minshawi", zipEntry: "Minshawy_Murattal_128kbps.json" },
  { reciterId: "ar.abdulbasitmurattal", zipEntry: "Abdul_Basit_Murattal_64kbps.json" },
];

export async function buildQuranTimestamps() {
  const pin = UPSTREAM_PINS.quranAlign;
  const zipPath = await ensureDownloadedFile(
    path.join("quran-align", pin.assetName),
    pin.assetUrl
  );

  const outBase = path.join(PUBLIC_DATA_ROOT, "timestamps", "ar");
  fs.rmSync(outBase, { recursive: true, force: true });

  const manifestChaptersByReciter = {};
  const stats = [];

  for (const { reciterId, zipEntry } of RECITER_MAP) {
    const rawText = execFileSync("unzip", ["-p", zipPath, zipEntry], {
      maxBuffer: 25 * 1024 * 1024,
    }).toString("utf8");
    const rows = JSON.parse(rawText);

    const bySurah = new Map();
    let keptSegments = 0;
    let droppedSegments = 0;

    for (const row of rows) {
      const sNum = Number(row.surah);
      const aNum = Number(row.ayah);
      if (!Number.isInteger(sNum) || sNum < 1 || sNum > 114 || !Number.isInteger(aNum) || aNum < 1) {
        continue;
      }
      const cleanSegs = [];
      for (const seg of row.segments || []) {
        if (
          Array.isArray(seg) &&
          seg.length === 4 &&
          seg.every((v) => Number.isInteger(v)) &&
          seg[0] >= 0 &&
          seg[1] > seg[0] &&
          seg[2] >= 0 &&
          seg[3] >= seg[2]
        ) {
          cleanSegs.push(seg);
          keptSegments++;
        } else {
          droppedSegments++;
        }
      }
      if (!cleanSegs.length) continue;
      cleanSegs.sort((a, b) => a[2] - b[2] || a[0] - b[0]);
      if (!bySurah.has(sNum)) bySurah.set(sNum, new Map());
      bySurah.get(sNum).set(aNum, cleanSegs);
    }

    const surahNums = [...bySurah.keys()].sort((a, b) => a - b);
    const reciterDir = path.join(outBase, reciterId);
    fs.mkdirSync(reciterDir, { recursive: true });

    let totalBytes = 0;
    let minBytes = Infinity;
    let maxBytes = 0;
    let ayahCount = 0;

    for (const sNum of surahNums) {
      const ayahMap = bySurah.get(sNum);
      const sortedAyahs = [...ayahMap.keys()].sort((a, b) => a - b);
      const verses = {};
      for (const aNum of sortedAyahs) {
        verses[String(aNum)] = ayahMap.get(aNum);
        ayahCount++;
      }
      const chunk = {
        schemaVersion: 1,
        kind: "timestamps",
        script: "ar",
        reciterId,
        chapterKey: String(sNum),
        generatedAt: GENERATED_AT,
        sources: [pin.sourceId],
        provenance: [
          {
            sourceId: pin.sourceId,
            entryRef: `${pin.tag}:${zipEntry}:surah-${sNum}`,
            license: pin.license,
            url: pin.url,
          },
        ],
        verses,
      };
      // Compact deterministic JSON keeps per-surah timestamp chunks ~0.5-25 KB
      const serialized = JSON.stringify(chunk) + "\n";
      const target = path.join(reciterDir, `${sNum}.json`);
      fs.writeFileSync(target, serialized, "utf8");
      const bytes = Buffer.byteLength(serialized, "utf8");
      totalBytes += bytes;
      if (bytes < minBytes) minBytes = bytes;
      if (bytes > maxBytes) maxBytes = bytes;
    }

    manifestChaptersByReciter[reciterId] = surahNums.map(String);
    stats.push({
      reciterId,
      surahs: surahNums.length,
      ayahs: ayahCount,
      keptSegments,
      droppedSegments,
      totalBytes,
      minBytes,
      maxBytes,
    });
  }

  return {
    manifestChaptersByReciter,
    stats,
    sources: [pin.sourceId],
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  buildQuranTimestamps()
    .then((res) => {
      for (const s of res.stats) {
        console.log(
          `${s.reciterId}: ${s.surahs} surahs, ${s.ayahs} ayahs, ${s.keptSegments} spans (${s.droppedSegments} degenerate dropped), ${(s.totalBytes / 1024).toFixed(1)} KB total (${s.minBytes}B..${(s.maxBytes / 1024).toFixed(1)}KB)`
        );
      }
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
