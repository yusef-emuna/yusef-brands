# DivineRightly Track 2 Corpus ETL (`scripts/corpus/`)

Deterministic, reproducible ETL pipeline that builds lazy-loaded static JSON lexicon chunks under `apps/divinerightly/public/data/lexicon/` from pinned, owner-approved Public Domain, CC0, and CC BY 4.0 upstream repositories (**zero ShareAlike**).

## Running the ETL

```bash
node apps/divinerightly/scripts/corpus/build-all.mjs
pnpm check
```

Raw upstream files are cached outside git in `.cache/corpus-sources/` (gitignored). If the cache is empty, `sources.mjs` fetches the exact pinned commits below over HTTPS from `raw.githubusercontent.com`. Re-running `build-all.mjs` produces byte-identical JSON.

## Pinned Upstream Sources (All Logged in `DECISIONS.md`)

| Script | `sourceId` | Repository & Pinned Commit | License |
| :--- | :--- | :--- | :--- |
| Hebrew (`he`) | `openscriptures-morphhb` | `openscriptures/morphhb` @ `db6c5c9b46b8f39346f10915ddb1a70dcd429901` (`wlc/Gen–Deut.xml`) | CC BY 4.0 (WLC PD) |
| Hebrew (`he`) | `openscriptures-bdb` | `openscriptures/HebrewLexicon` @ `21c9add13bc727d3a951361778e97e3ff7afd1ce` (`BrownDriverBriggs.xml`, `HebrewStrong.xml`, `LexicalIndex.xml`) | CC BY 4.0 (BDB 1906 PD) |
| Hebrew (`he`) | `stepbible-tbesh` | `STEPBible/STEPBible-Data` @ `5de0a47f35f0fc13dfe1430d104e5db8a4285f9c` (`Lexicons/TBESH...txt`) | CC BY 4.0 |
| Greek (`el`) | `stepbible-tagnt` | `STEPBible/STEPBible-Data` @ `5de0a47f35f0fc13dfe1430d104e5db8a4285f9c` (`TAGNT Mat-Jhn...txt`) | CC BY 4.0 |
| Greek (`el`) | `stepbible-tbesg` | `STEPBible/STEPBible-Data` @ `5de0a47f35f0fc13dfe1430d104e5db8a4285f9c` (`Lexicons/TBESG...txt`) | CC BY 4.0 |
| Greek (`el`) | `abbott-smith-1922-pd` | `translatable-exegetical-tools/Abbott-Smith` @ `8c00cb244761aa23659421a8cbbbf7a3b27b7d59` (`abbott-smith.tei.xml`) | Public Domain |
| Greek (`el`) | `strongs-greek-1890-cc0` | `morphgnt/strongs-dictionary-xml` @ `dd6758b82f46b620804a8ea677d715844679eea1` (`strongsgreek.xml`) | CC0 1.0 |

## Frequency Ranking Methodology

- **Hebrew (`build-hebrew.mjs`):** Scans every `<w>` element across all 5 Torah books (`Gen.xml`, `Exod.xml`, `Lev.xml`, `Num.xml`, `Deut.xml`) in `openscriptures/morphhb` without running Unicode NFC normalization (per OSHB guidance). Extracts each word's primary lexical Strong's ID, ranks by `(occurrences DESC, strongNum ASC)`, selects the top **200** lemmas, partitions entries into per-letter files (`public/data/lexicon/he/<letter>.json`), and emits a verified Torah surface-form index (`public/data/lexicon/he/index.json`).
- **Koine Greek (`build-greek.mjs`):** Scans every Textus Receptus (`TR`) token across all 4 Gospels (`Mat`, `Mrk`, `Luk`, `Jhn`) in STEPBible `TAGNT`. Ranks base Strong's IDs by `(occurrences DESC, strongNum ASC)`, selects the top **200** lemmas, partitions entries into per-letter files (`public/data/lexicon/el/<letter>.json`), and emits a breathing-aware Gospel surface-form index (`public/data/lexicon/el/index.json`, preserving initial rough breathing `'h:'` so homographs like `Ἐν`/`ἐν` vs. `ἕν`/`ἓν` never collide).
- **Arabic (`ar`):** Unchanged in Phase 2B (per owner decision: wait for clean machine-readable PD 1863–1893 Lane's Lexicon text/citation table; never invent or tag unverified citations).

## Honesty & Provenance Guardrails

- Every entry carries mandatory `provenance[]` records validated against `packages/content-schemas/src/corpus.ts` and `DECISIONS.md` via `apps/divinerightly/scripts/verify-corpus.mjs`.
- Optional linguistic/etymological fields (`pattern`, `field`, `note`, `related`) are populated **strictly** when explicitly present in the cited source and left `null` / `[]` otherwise — zero invented content.
