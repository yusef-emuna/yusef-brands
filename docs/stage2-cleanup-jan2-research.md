# Stage 2 Cleanup Research & Roadmaps (2027-01-02)

This document captures the three research and planning deliverables requested on branch `stage2/cleanup-jan2` (zero unverified audio or corpus data imported):

1. **Sheikh Sudais Word-Sync Forced Alignment Plan** (MFA vs. WhisperX: feasibility, cost, accuracy, rights gate).
2. **Human English Qur'an Audio License Audit & Proposal** (license-clean sources only; logged in `DECISIONS.md`).
3. **Arabic Lexicon Completeness Plan** (MASAQ vs. CAMeL-Lab `MAQAM` reconciliation + curated etymology expansion roadmap with exact measured coverage metrics).

---

## 1. Sheikh Sudais (`ar.abdurrahmaansudais`) Word-Sync Forced Alignment Plan

### Why It Matters
Sheikh Abdul Rahman As-Sudais is now the default Qur'an reciter in `DivineRightly`, while `cpfair/quran-align` (`CC BY 4.0`) currently ships per-word timestamps only for Alafasy, Abdul Basit Murattal, Al-Husary, and Al-Minshawi (`456` chunks). Until Sudais has verified per-word timestamps, the UI honestly displays `Estimated sync` (and `Browser TTS (Estimated)` on word-tap play).

### Technical Feasibility & Method Comparison

| Method | Acoustic / Alignment Stack | Accuracy on Qur'anic Recitation | Key Strengths | Key Limitations |
| --- | --- | --- | --- | --- |
| **WhisperX + Domain-Adapted Qur'an ASR** *(Recommended Primary)* | `OdyAsh/faster-whisper-base-ar-quran` (`tarteel-ai/whisper-base-ar-quran`, `74M` params, `8.7%` WER / `6.5%` CER on unseen reciters including **Abd al-Rahman al-Sudais** per Tadabur arXiv `2604.18932v1`) + Wav2Vec2 CTC forced aligner (`whisperx.align`) + canonical Tanzil Uthmani token reconciliation (per `bilawal.net` 2026 case study) | **High for word-level highlighting:** `~95.5%` ayah alignment coverage (`96.6%` with Tadabur fine-tune); typical boundary jitter `~60–150 ms`; `76%` fewer inter-word gaps and `47%` shorter trailing-silence tails on final words when reconciled against canonical word counts | Never trusts ASR text for display — only extracts `[start_ms, end_ms]` against our verified `77,429`-word Tanzil Uthmani token stream; runs cleanly per-ayah (`6,236` short clips = fast, bounded drift) | General Arabic Wav2Vec2 (`XLSR-53` / `MMS 1B`) struggles with long Tajweed *madd* (4–6 harakat elongation) and *ghunnah* nasalization unless paired with domain-adapted Qur'an ASR + canonical word-count reconciliation; multi-word pauses (*waqf*) inside long Madani ayahs (e.g., `2:282`) need silence-aware splitting |
| **Montreal Forced Aligner (MFA v2.0.0 Arabic)** *(Secondary / Boundary Refiner)* | Kaldi GMM-HMM / DNN acoustic model (`arabic_mfa` v2.0.0 + Arabic MFA pronunciation dictionary v2.0.0) | **High phoneme precision when lexicon matches** (`>90%` phoneme boundaries on clean MSA/recitation), **lower out-of-the-box recall on Tajweed** without custom Qur'anic pronunciation rules | True forced alignment against known text (never invents words); deterministic CPU execution; zero hallucination | Standard `arabic_mfa` dictionary is trained on Modern Standard Arabic rather than Hafs Tajweed (*idgham*, *ikhfa*, *iqlab*, *qalqalah*, *madd lazim*); requires a custom Uthmani-to-phoneme G2P pronunciation dictionary covering all `77,429` tokens (or OOV rate spikes) |

### Recommended Pipeline (Zero Transcription Drift)
1. **Use per-ayah MP3s (`6,236` files, ~28–32 hours total audio for Sudais)** aligned strictly against our verified Tanzil Uthmani (`CC BY 3.0`) per-surah word arrays (`public/data/quran/surah/<1..114>.json`).
2. **Stage 1 (Alignment):** Run `WhisperX` with `tarteel-ai/whisper-base-ar-quran` (`faster-whisper` float16) + Arabic CTC aligner to produce raw word intervals per ayah.
3. **Stage 2 (Canonical Reconciliation):** Map intervals deterministically onto the exact Tanzil Uthmani token count `N` per ayah (never altering Arabic text). Flag any ayah where raw detected count deviates by `>2` words or where any word duration is `<40 ms` or `>6,500 ms` (excluding known *madd lazim* / *muqatta'at* tokens) for automated retry with **MFA Arabic v2.0.0** or manual spot-check.
4. **Stage 3 (Schema & Quality Gate):** Output in the exact existing `AudioTimestampChunkSchema` (`public/data/timestamps/ar/ar.abdurrahmaansudais/<1..114>.json`, `~550 KB` gz total across 114 lazy chunks), validated by `verify-corpus.mjs` + a new sanity check (monotonic `startMs < endMs`, `0` missing verses across `6,236` ayahs, spot-audit on Surahs 1, 2:1–10, 2:255, 36:1–12, 55, 112–114).

### Compute Cost & Time Estimate
- **Local / Free Colab T4 GPU:** **`$0`** (~45–75 minutes total for all `6,236` ayahs in FP16 with `batch_size=16`).
- **On-demand Cloud GPU (1× NVIDIA T4 / L4):** **`~$0.50–$1.50` one-time** (`<1 hour` wall-clock).
- **Recurring Hosting Cost:** **`$0/mo`** (114 small static JSON chunks served alongside existing `cpfair/quran-align` chunks on Cloudflare Pages).

### Legal / Rights Gate (Before Generating or Shipping)
- **Timestamps JSON themselves:** Factual time-offset measurements (`[wordStartIdx, wordEndIdx, startMs, endMs]`) generated by our own pipeline from our Tanzil Uthmani token stream carry our own provenance tag (`divinerightly-sudais-align-v1`) with zero ShareAlike.
- **Underlying Sudais MP3 audio streams (`cdn.islamic.network` / `everyayah.com`):** Audio redistribution/streaming rights remain **`to-verify before public launch`** in `DECISIONS.md`. Generating timestamps does not bundle MP3s, and works seamlessly for personal study now, but public launch still requires verifying stream rights or adding a confirmed CC0/licensed Arabic reciter (such as Wikimedia Commons CC0 recitations by Aaqib Azeez once complete).

---

## 2. Human English Qur'an Audio — License-Clean Research & Proposal

No audio files were imported or wired. Every candidate was evaluated against the `DECISIONS.md` rule: **public-domain or verifiably licensed only; zero unlicensed/proprietary audio; zero ShareAlike.**

| Candidate | Translation | Format / Granularity | License & Verification Evidence | Verdict |
| --- | --- | --- | --- | --- |
| **LibriVox — *The Meaning of the Glorious Koran*** (read by Julie Bynum) | Pickthall (1930, PD) | 114 chapter-level MP3s (`librivox.org/the-meaning-of-the-glorious-koran-translated-by-mohammed-marmaduke-pickthall/`) | **CC0 1.0 / Public Domain** (all LibriVox recordings are dedicated to the Public Domain worldwide; Pickthall 1930 text is PD). Direct catalog URL confirmed in references, though automated browsing of `librivox.org` was blocked in this sandbox (`to-verify` final file list & audio quality by founder before hosting). | **Best License-Clean Human Candidate (Pickthall only)** |
| **LibriVox — *Three Translations of the Koran Side by Side*** | Yusuf Ali / Pickthall / Shakir mixed | Multi-translation comparative chapters | LibriVox Public Domain, **but** reads 3 translations sequentially per section — cannot cleanly drive single-edition ayah-by-ayah playback. | **Not Suitable** |
| **EveryAyah / AlQuran.cloud (`en.walk` — Ibrahim Walk)** | Sahih International | Per-ayah MP3s (`6,236` files) | **PROHIBITED** — Sahih International translation is copyrighted (excluded in `DECISIONS.md`) and Ibrahim Walk's recording carries no verified open reuse license. | **Permanently Excluded** |
| **Way2Quran / QuranExplorer Pickthall Audio** | Pickthall | Chapter MP3s | No explicit open license or performer release statement found on distribution sites. | **Rejected (Unverified)** |
| **Commercial Audiobooks (Audible, Apple Books, Abdel Haleem / OUP, Clear Quran)** | Modern copyrighted editions | Commercial DRM / proprietary | Copyrighted text & recordings; incompatible with `$0`/open-license constraint. | **Excluded** |
| **Bonus Discovery (Arabic): Wikimedia Commons — Aaqib Azeez** | Arabic Qur'an (Murattal & Mujawwad) | 177 chapter/passage MP3s (`commons.wikimedia.org/wiki/Category:Recitations_of_the_Qur%27an_by_Aaqib_Azeez`) | **CC0 1.0 Public Domain Dedication** explicitly stated on Wikimedia Commons (no ShareAlike, no YouTube Content ID). Actively expanding toward full 114 surahs. | **Log as Future License-Clean Arabic Option** |

### Proposal (Best License-Clean Path)
1. **Short Term (Pickthall 1930 — Human Voice, `$0/mo`):**
   - Founder spot-checks Julie Bynum's LibriVox Pickthall recording (Surah 1, Surah 36, Surah 55) for vocal clarity and pronunciation accuracy.
   - If approved: host the 114 CC0 MP3s on **Cloudflare R2** (`10 GB` free storage, `$0` egress — full Qur'an Pickthall 64 kbps mono MP3 is `~600–800 MB`, well under `10 GB`), and run offline **English forced alignment** (`WhisperX` / `MFA English v3.0.0`, `>98%` ayah boundary accuracy in English) to generate 114 lightweight verse-offset JSON maps (`startMs, endMs` per ayah). That enables seamless **ayah-by-ayah human English playback** in Bilingual and EN-Only modes with zero per-ayah file explosion!
2. **Medium Term (Yusuf Ali 1934 — Default Edition):**
   - No verified standalone PD/CC0 human recording of Yusuf Ali (1934) currently exists.
   - **Recommended path:** Keep our upgraded ranked Browser TTS (`selectBestVoice` + calm cadence, `$0`) as the honest default until either (a) founder or a commissioned reader records Yusuf Ali (1934) under an explicit CC0/CC BY release (start with Juz 30 + Surahs 1, 2, 18, 36, 55, 56, 67 = ~4 hours of audio), or (b) founder explicitly approves pre-generated static open-weights neural speech (e.g., **Kokoro-82M**, `Apache 2.0`, `$0` compute on local GPU, hosted on R2 free tier, **explicitly labeled "Open Neural Speech — not human"**).

---

## 3. Arabic Lexicon Completeness Plan & Exact Coverage Metrics

### Conflict Disclosure: MASAQ vs. CAMeL-Lab `MAQAM`
During Phase B license verification (`14578c1`, logged in `DECISIONS.md`), **MASAQ** was audited and disqualified on two independent grounds:
1. **License conflict:** MASAQ v6 switched to a **Non-Commercial (`CC BY-NC`)** license (and Mendeley gates v5 behind interactive verification), conflicting with our commercial-ready, NC-free Stage 1–3 licensing rule.
2. **Schema gap:** MASAQ's 20 columns annotate morpheme segmentation and *iʿrāb* inflectional tags, **but contain no Arabic root column**.

Instead, Phase B verified and imported **CAMeL-Lab `MAQAM`** (NYU Abu Dhabi, ACL ArabicNLP 2026, **`CC BY 4.0` data / `MIT` code**, zero NC, zero ShareAlike, built on Tanzil Uthmani `CC BY 3.0`), which ALREADY gives `DivineRightly` **100.00% all-word morphological baseline coverage** across the entire Qur'an.

### Exact Current Coverage Metrics (Measured 2027-01-02 Against Shipped Corpus)

| Metric | Count | % of Corpus | Source & Status |
| --- | --- | --- | --- |
| Total Qur'anic tokens (114 surahs, 6,236 verses) | **77,429** | **100.00%** | Tanzil Uthmani v1.1 (`CC BY 3.0`) |
| Tokens with verified **Lemma (`lex`)** | **77,429** | **100.00%** | CAMeL-Lab MAQAM (`CC BY 4.0`) — **LIVE** |
| Tokens with verified **Grammar / POS (`pos`)** | **77,429** | **100.00%** | CAMeL-Lab MAQAM (`CC BY 4.0`) — **LIVE** |
| Tokens with verified **English Gloss (`stemgloss`)** | **77,429** | **100.00%** | CAMeL-Lab MAQAM (`CC BY 4.0`) — **LIVE** |
| Root-bearing tokens (with explicit Arabic root) | **50,841** | **65.66%** of all tokens | CAMeL-Lab MAQAM (`CC BY 4.0`) — **LIVE** (`1,729` unique roots) |
| Non-root tokens (particles, pronouns, prepositions, proper nouns) | **26,588** | **34.34%** of all tokens | Covered by MAQAM `lex`/`pos`/`gloss` + audited `ARABIC_PARTICLES` table |
| Curated deep etymology roots (`ARABIC_ROOTS`) | **189** audited (`185` direct MAQAM matches + weak-radical variants) | **56.81%** of all root-bearing tokens (`28,881 / 50,841`; `37.30%` of all tokens) | Audited in `0139275` (`63/63` regression cases); remaining roots show honest `"Curated Entry in Formation"` + verified MAQAM root/gloss + Root Concordance |

### Curated Etymology & All-Word Morphology Expansion Roadmap

#### Track A — All-Word Grammatical & Sub-Token Morphology Depth (`CC BY 4.0`, Zero New License Risk)
- **What's already live:** `lex`, `pos`, `stemgloss`, `root` for all `77,429` tokens (`100%`).
- **Next depth upgrade (using existing CAMeL-Lab `MAQAM` CSV columns — same `CC BY 4.0` license!):**
  - Extract MAQAM's rich per-token inflectional & proclitic/enclitic feature columns (`prc3`, `prc2`, `prc1`, `prc0`, `enc0`, `per`, `num`, `gen`, `asp`, `vox`, `cas`, `stt`, `mod`) into optional per-surah morphology fields (`~10–15%` chunk growth gz).
  - Surface clean, scholar-friendly morphological badges in Full Context (e.g., `Prefix: بِ (Preposition) + Stem: اسْم (Noun · Masculine Singular · Genitive)`) — giving learners MASAQ-grade morphological granularity on **all 77,429 tokens** under `CC BY 4.0` with zero Non-Commercial restriction.

#### Track B — Curated Arabic Root Etymology & Semantic Field Expansion (Frequency-Ordered, PD Lane Verified)
Because Qur'anic root frequency follows a steep Zipf curve, adding curated entries in strict MAQAM frequency order delivers rapid coverage gains while keeping zero invented definitions:

| Milestone | Target Unique Roots | Roots Already Curated | New Roots Needed | Root-Bearing Token Coverage | % of All Root Tokens (`50,841`) |
| --- | --- | --- | --- | --- | --- |
| **Current Baseline** | **189** (`185` MAQAM) | 185 | 0 | 28,881 | **56.81%** |
| **Milestone 1 (Top 300)** | **300** | 133 | **+167** | 41,879 | **82.37%** |
| **Milestone 2 (Top 500)** | **500** | 158 | **+342** | 46,213 | **90.90%** |
| **Milestone 3 (Top 1,000)** | **1,000** | 178 | **+822** | 49,694 | **97.74%** |
| **Milestone 4 (Complete)** | **1,729** | 185 | **+1,544** | 50,841 | **100.00%** |

- **Highest-priority next 15 uncurated roots (immediate Milestone 1 batch — `4,234` occurrences alone!):**
  `ب ي ن` (523), `ش ي أ` (519), `ر س ل` (513), `أ و ي` (418), `ك ل ل` (410), `ع ذ ب` (373), `أ خ ر` (250), `ن و س` (241), `س ب ل` (176), `ت ب ع` (174), `م ث ل` (169), `ش ر ك` (168), `م ع ي` (165), `ب ع ض` (158), `ب ن و` (155).
- **Provenance & Architecture Gate for Track B:**
  - Migrate curated Arabic roots from inline `index.html` into lazy per-letter static JSON shards (`public/data/lexicon/ar/<letter>.json`) validated by `verify-corpus.mjs` — matching the exact Hebrew/Greek architecture (`0` inline bloat).
  - Every new or updated entry must cite a verified Public Domain classical reference (**Lane's Arabic-English Lexicon 1863–1893** volume & page citation from Internet Archive PD scans — never Perseus `CC BY-SA` XML — and/or verified PD classical root references logged in `DECISIONS.md`), with `null` rather than invented text whenever a field is unverified.
  - Keep the `verify-arabic-roots.mjs` regression suite expanding alongside each milestone (requiring zero weak-radical collisions and `100%` provenance compliance).
