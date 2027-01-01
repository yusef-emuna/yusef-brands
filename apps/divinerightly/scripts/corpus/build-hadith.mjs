import fs from "node:fs";
import path from "node:path";
import {
  CACHE_ROOT,
  GENERATED_AT,
  PUBLIC_DATA_ROOT,
  writeDeterministicJson,
} from "./sources.mjs";

const HADEETHENC_LICENSE = "HadeethEnc Open Terms (Verbatim, Attribution, Non-Paywalled)";
const HADEETHENC_DOCS_URL = "https://hadeethenc.com/en/api-docs";
const HADEETHENC_BASE_API = "https://hadeethenc.com/api/v1/hadeeths/one/";

/**
 * Canonical mapping of the 10 Library Hadith references against verified HadeethEnc IDs.
 * Every entry's Arabic `reference` field from HadeethEnc is asserted during ETL so
 * no misnumbered or unverified text can ever enter `public/data/hadith/collections.json`.
 */
const CANONICAL_TARGETS = [
  {
    id: "bukhari-1",
    book: "bukhari",
    ref: "Sahih al-Bukhari 1",
    topic: "Actions & Intentions",
    hadeethEncId: "4560",
    refAssertions: ["صحيح البخاري", "(1)"],
    note: null,
  },
  {
    id: "bukhari-13",
    book: "bukhari",
    ref: "Sahih al-Bukhari 13",
    topic: "Brotherhood",
    hadeethEncId: "4717",
    refAssertions: ["صحيح البخاري", "(13)"],
    note: null,
  },
  {
    id: "bukhari-6018",
    book: "bukhari",
    ref: "Sahih al-Bukhari 6018",
    topic: "Good Speech & Neighbors",
    hadeethEncId: "5437",
    refAssertions: ["صحيح البخاري", "(6018)"],
    note: null,
  },
  {
    id: "muslim-2564",
    book: "muslim",
    ref: "Sahih Muslim 2564",
    topic: "Hearts & Deeds",
    hadeethEncId: "4555",
    refAssertions: ["صحيح مسلم", "(2564)"],
    note: null,
  },
  {
    id: "muslim-2588",
    book: "muslim",
    ref: "Sahih Muslim 2588",
    topic: "Charity, Forgiveness & Humility",
    hadeethEncId: "5512",
    refAssertions: ["صحيح مسلم", "(2588)"],
    note: null,
  },
  {
    id: "nawawi-15",
    book: "nawawi",
    ref: "40 Hadith Nawawi #15",
    topic: "Good Speech, Guests & Neighbors",
    hadeethEncId: "5437",
    refAssertions: ["الأربعين", "(6018)"],
    note: null,
  },
  {
    id: "nawawi-16",
    book: "nawawi",
    ref: "40 Hadith Nawawi #16",
    topic: "Controlling Anger",
    hadeethEncId: "4709",
    refAssertions: ["الأربعين", "(6116)"],
    note: null,
  },
  {
    id: "nawawi-32",
    book: "nawawi",
    ref: "40 Hadith Nawawi #32",
    topic: "No Harm",
    hadeethEncId: "66531",
    refAssertions: ["الأربعين", "(3079)"],
    note: null,
  },
  {
    id: "riyad-46",
    book: "riyad",
    ref: "Riyad as-Salihin 46",
    topic: "Seeking Refuge from Anger",
    hadeethEncId: "3578",
    refAssertions: ["رياض الصالحين", "(3282)"],
    note: "Canonical Riyad as-Salihin #46 (Sahih al-Bukhari 3282; Sahih Muslim 2610). Corrected from early prototype misnumbering.",
  },
  {
    id: "riyad-222",
    book: "riyad",
    ref: "Riyad as-Salihin 222",
    topic: "Unity of the Believers",
    hadeethEncId: "66266",
    refAssertions: ["صحيح البخاري", "(481)"],
    note: null,
    missingEnReason:
      "Canonical Riyad as-Salihin #222 (Abu Musa al-Ash'ari, Bukhari 481 / Muslim 2585) is currently available on HadeethEnc.com (ID 66266) in Arabic only without an English translation; kept hidden until a verified English translation is published.",
  },
];

async function fetchHadeethEncCached(id, lang) {
  const cachePath = path.join(CACHE_ROOT, "hadeethenc", `${id}.${lang}.json`);
  if (fs.existsSync(cachePath)) {
    const raw = fs.readFileSync(cachePath, "utf8");
    return raw === "null" ? null : JSON.parse(raw);
  }
  fs.mkdirSync(path.dirname(cachePath), { recursive: true });
  const url = `${HADEETHENC_BASE_API}?id=${encodeURIComponent(id)}&language=${encodeURIComponent(lang)}`;
  const res = await fetch(url);
  if (res.status === 404) {
    fs.writeFileSync(cachePath, "null", "utf8");
    return null;
  }
  if (!res.ok) {
    throw new Error(`HadeethEnc fetch failed (${url}): HTTP ${res.status}`);
  }
  const data = await res.json();
  fs.writeFileSync(cachePath, JSON.stringify(data, null, 2) + "\n", "utf8");
  return data;
}

export async function buildHadithCollections() {
  const collections = {
    bukhari: [],
    muslim: [],
    nawawi: [],
    riyad: [],
  };

  let verifiedCount = 0;
  let hiddenCount = 0;

  for (const target of CANONICAL_TARGETS) {
    const ar = await fetchHadeethEncCached(target.hadeethEncId, "ar");
    if (!ar || !ar.reference) {
      throw new Error(`Missing Arabic record/reference on HadeethEnc for ${target.ref} (ID ${target.hadeethEncId})`);
    }
    for (const token of target.refAssertions) {
      if (!ar.reference.includes(token)) {
        throw new Error(
          `Canonical reference assertion failed for ${target.ref} (HadeethEnc ID ${target.hadeethEncId}): expected "${token}" in "${ar.reference}"`
        );
      }
    }

    const en = await fetchHadeethEncCached(target.hadeethEncId, "en");
    if (!en || !en.hadeeth || !en.hadeeth.trim()) {
      collections[target.book].push({
        id: target.id,
        book: target.book,
        ref: target.ref,
        topic: target.topic,
        verified: false,
        hadeethEncId: target.hadeethEncId,
        text: null,
        textAr: null,
        hiddenReason:
          target.missingEnReason ||
          `English translation not yet published on HadeethEnc.com (ID ${target.hadeethEncId}); kept hidden under the Attribution Gate.`,
      });
      hiddenCount++;
      continue;
    }

    const sourceUrl = `https://hadeethenc.com/en/browse/hadith/${target.hadeethEncId}`;
    const entry = {
      id: target.id,
      book: target.book,
      ref: target.ref,
      topic: target.topic,
      verified: true,
      hadeethEncId: String(en.id || target.hadeethEncId),
      title: String(en.title || target.topic).trim(),
      // Verbatim English translation from HadeethEnc.com — NEVER altered
      text: String(en.hadeeth),
      // Verbatim Arabic text from HadeethEnc.com — NEVER altered
      textAr: String(en.hadeeth_ar || ar.hadeeth),
      narratorAttribution: String(en.attribution || ar.attribution || "HadeethEnc.com").trim(),
      grade: String(en.grade || ar.grade || "Verified").trim(),
      referenceAr: String(ar.reference)
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .slice(0, 3)
        .join(" · "),
      sourceCredit: `HadeethEnc.com (Encyclopedia of Translated Prophetic Hadiths · Hadith #${target.hadeethEncId})`,
      sourceUrl,
      note: target.note,
      provenance: [
        {
          sourceId: "hadeethenc",
          entryRef: `hadeethenc:${target.hadeethEncId}`,
          license: HADEETHENC_LICENSE,
          url: sourceUrl,
        },
      ],
    };

    collections[target.book].push(entry);
    verifiedCount++;
  }

  const outPath = path.join(PUBLIC_DATA_ROOT, "hadith", "collections.json");
  const payload = {
    schemaVersion: 1,
    kind: "hadith-collections",
    generatedAt: GENERATED_AT,
    sources: ["hadeethenc"],
    provenance: [
      {
        sourceId: "hadeethenc",
        entryRef: "hadeethenc:api-v1:selected-canonical-10",
        license: HADEETHENC_LICENSE,
        url: HADEETHENC_DOCS_URL,
      },
    ],
    collections,
  };

  writeDeterministicJson(outPath, payload);

  return {
    outPath,
    verifiedCount,
    hiddenCount,
    sources: ["hadeethenc"],
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  buildHadithCollections()
    .then((res) => {
      console.log(
        `Built Hadith collections: ${res.verifiedCount} verified verbatim from HadeethEnc.com, ${res.hiddenCount} hidden/flagged -> ${res.outPath}`
      );
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
