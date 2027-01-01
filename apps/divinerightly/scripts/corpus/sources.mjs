import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const APP_ROOT = path.resolve(__dirname, "../..");
export const REPO_ROOT = path.resolve(APP_ROOT, "../..");
export const CACHE_ROOT = path.join(REPO_ROOT, ".cache", "corpus-sources");
export const PUBLIC_DATA_ROOT = path.join(APP_ROOT, "public", "data");

/** Deterministic build timestamp so repeated ETL runs emit byte-identical JSON. */
export const GENERATED_AT = "2026-12-31T00:00:00.000Z";

/** Exact pinned upstream commits for reproducible, auditable ETL builds (zero ShareAlike). */
export const UPSTREAM_PINS = {
  morphhb: {
    repo: "openscriptures/morphhb",
    sha: "db6c5c9b46b8f39346f10915ddb1a70dcd429901",
    sourceId: "openscriptures-morphhb",
    license: "CC BY 4.0",
    url: "https://github.com/openscriptures/morphhb",
  },
  hebrewLexicon: {
    repo: "openscriptures/HebrewLexicon",
    sha: "21c9add13bc727d3a951361778e97e3ff7afd1ce",
    sourceId: "openscriptures-bdb",
    license: "CC BY 4.0",
    url: "https://github.com/openscriptures/HebrewLexicon",
  },
  stepbible: {
    repo: "STEPBible/STEPBible-Data",
    sha: "5de0a47f35f0fc13dfe1430d104e5db8a4285f9c",
    license: "CC BY 4.0",
    url: "https://github.com/STEPBible/STEPBible-Data",
  },
  abbottSmith: {
    repo: "translatable-exegetical-tools/Abbott-Smith",
    sha: "8c00cb244761aa23659421a8cbbbf7a3b27b7d59",
    sourceId: "abbott-smith-1922-pd",
    license: "Public Domain",
    url: "https://github.com/translatable-exegetical-tools/Abbott-Smith",
  },
  strongsGreek: {
    repo: "morphgnt/strongs-dictionary-xml",
    sha: "dd6758b82f46b620804a8ea677d715844679eea1",
    sourceId: "strongs-greek-1890-cc0",
    license: "CC0 1.0",
    url: "https://github.com/morphgnt/strongs-dictionary-xml",
  },
  quranAlign: {
    repo: "cpfair/quran-align",
    tag: "release-2016-11-24",
    assetName: "quran-align-data-2016-11-24.zip",
    assetUrl:
      "https://github.com/cpfair/quran-align/releases/download/release-2016-11-24/quran-align-data-2016-11-24.zip",
    sourceId: "cpfair-quran-align",
    license: "CC BY 4.0",
    url: "https://github.com/cpfair/quran-align",
  },
};

export async function ensureSourceFile(relCachePath, repo, sha, repoPath) {
  const fullPath = path.join(CACHE_ROOT, relCachePath);
  if (fs.existsSync(fullPath)) {
    return fullPath;
  }
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  const encodedPath = repoPath.split("/").map(encodeURIComponent).join("/");
  const url = `https://raw.githubusercontent.com/${repo}/${sha}/${encodedPath}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: HTTP ${res.status}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(fullPath, buf);
  return fullPath;
}

export async function ensureDownloadedFile(relCachePath, url) {
  const fullPath = path.join(CACHE_ROOT, relCachePath);
  if (fs.existsSync(fullPath)) {
    return fullPath;
  }
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: HTTP ${res.status}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(fullPath, buf);
  return fullPath;
}

export function decodeXmlEntities(str) {
  return String(str || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)));
}

export function cleanText(str) {
  return decodeXmlEntities(
    String(str || "")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<br\s*\/?>/gi, "; ")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();
}

export function truncateClean(str, maxLen = 280) {
  const s = String(str || "").trim();
  if (s.length <= maxLen) return s;
  const cut = s.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > maxLen * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\s]+$/, "")}…`;
}

/**
 * Extract 1..maxItems concise sense keywords strictly from verified gloss strings
 * (never invents concepts outside the source glosses).
 */
export function extractAssocFromGlosses(glossList, maxItems = 5) {
  const out = [];
  const seen = new Set();
  for (const raw of glossList) {
    if (!raw) continue;
    const parts = String(raw)
      .replace(/\([^)]*\)/g, " ")
      .replace(/\[[^\]]*\]/g, " ")
      .split(/[,;/|]+/);
    for (let p of parts) {
      p = p
        .replace(/^(?:to\s+be\s+|to\s+|a\s+|an\s+|the\s+|of\s+|in\s+)/i, "")
        .replace(/^["'“”‘’]+|["'“”‘’.:!?]+$/g, "")
        .replace(/\s+/g, " ")
        .trim();
      if (!p || p.length < 2 || p.length > 36) continue;
      const lower = p.toLowerCase();
      if (seen.has(lower)) continue;
      seen.add(lower);
      out.push(p);
      if (out.length >= maxItems) return out;
    }
  }
  return out;
}

export function writeDeterministicJson(targetPath, obj) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, JSON.stringify(obj, null, 2) + "\n", "utf8");
}

export function writeCompactDeterministicJson(targetPath, obj) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, JSON.stringify(obj) + "\n", "utf8");
}

/** Sort object keys lexicographically so emitted JSON is 100% deterministic. */
export function sortObjectKeys(obj) {
  const out = {};
  for (const k of Object.keys(obj).sort()) {
    out[k] = obj[k];
  }
  return out;
}
