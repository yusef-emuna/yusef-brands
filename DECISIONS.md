# Decisions Log

Recorded architectural, brand, licensing, and workflow decisions for `yusef-brands`.

## 2026-12-29 — Approved Plan Adjustments

1. **Order of work (updated 2026-12-29 evening):**
   1. Monorepo foundation (committed at `99639fc`).
   2. `DivineRightly` — audit, stabilize, and deploy existing Gemini Canvas prototype only (moved ahead of `Collective.Remembering` for personal use).
   3. `Collective.Remembering` — first editorial quiet-presence site.
   4. `Emuna.Institute` — quiet presence.
   5. `PanAfricaConnect` — quiet presence (English Stage 1, i18n-ready).

2. **DivineRightly Stage 1 cap:**
   - Strictly limited to auditing, stabilizing, and deploying the existing Gemini Canvas prototype (archived untouched at `prototypes/divinerightly-canvas/DivineRIghlyCanvasPrototype`).
   - No new features, no backend, no accounts in Stage 1.
   - If stabilization exceeds a small effort, stop and report back instead of expanding scope.

3. **Asset workflow (no Google Drive):**
   - Selected logos and photography will be uploaded directly into the repository.
   - Do **not** connect Google Drive.

4. **Domains & hosting (buy nothing in Stage 1):**
   - `DivineRightly` Stage 1 deploys from GitHub to **Netlify** (static publish directory `apps/divinerightly`, $0/mo).
   - Cloudflare Pages free tier (`*.pages.dev` subdomains) remains planned for the other three brands unless consolidated on Netlify (open decision for owner).
   - Existing portfolio remains untouched on Netlify free tier.
   - Later domain candidates noted for Stage 2: `emuna.institute` and `.com` alternatives (`collectiveremembering.com`, `divinerightly.com`, `panafricaconnect.com`). Note: `.remembering` and `.rightly` are not valid ICANN TLDs.

5. **Founder attribution & contact email:**
   - Use the name **Yusef Emuna** on all four sites.
   - Contact email is `[PLACEHOLDER: contact email]` until domains exist.

6. **Known social handles:**
   - Instagram: `@collective.remembering`, `@emuna.institute`, `@divine.rightly`, `@panafricaconnect`.
   - TikTok: `/collectiveremembering`, `/emunainstitute`, `/divinerightly`.

7. **Scripture content & licensing rule (all stages, no exceptions):**
   - Public-domain or verifiably licensed translations, tafsir, and audio only.
   - Every text, translation, tafsir, and audio source must be logged in the table below before inclusion.

8. **Future AI teacher rule (Stage 3 only):**
   - Must cite sources for every answer.
   - Must state its limits clearly and direct users to qualified scholars.
   - Never issues fatwa or poses as a religious authority.

9. **Commerce & Islamic values compliance:**
   - Stage 1 commerce slots remain disabled and unbuilt beyond the placeholder `<CommerceSlot enabled={false} />` component.
   - No Stripe or Lemon Squeezy accounts created in Stage 1.
   - Whenever payments are enabled in future stages, all riba-based BNPL / installment financing (Klarna, Afterpay, Affirm, Sezzle, etc.) must be permanently disabled.

10. **Repository structure & stack:**
    - Single `pnpm` workspace monorepo (`yusef-brands`) with `apps/` and `packages/` (`design-system`, `ui`, `content-schemas`, `commerce`).
    - Astro 5 + Tailwind CSS v4 (with logical CSS properties for RTL readiness) for editorial sites; minimal-change stabilization path for `DivineRightly`'s Gemini Canvas prototype.
    - Self-hosted SIL OFL fonts (including Arabic/Hebrew/Greek/Ge'ez).

11. **Content editing & analytics:**
    - Stage 1 uses Git-backed Markdown/MDX edited in GitHub or Antigravity ($0, zero extra maintenance). Optional Git-backed visual editor (Pages CMS / Keystatic) considered in Stage 2.
    - Zero analytics in Stage 1.

## 2026-12-29 — DivineRightly Prototype Audit & Stabilization Decisions

1. **Sahih International (`en.sahih` text and `en.walk` Ibrahim Walk MP3 audio) completely removed** from UI and code until a verified license is obtained. Keep Pickthall (1930), Yusuf Ali (1934), JPS 1917, WEB, and Textus Receptus.
2. **Arabic Quran audio CDNs (`cdn.islamic.network`, `everyayah.com`)** stay as streams for Stage 1 personal use; terms are logged as **"to verify before public launch"**.
3. **Rename "Daily Contemplation Oracle" → "Daily Contemplation"** everywhere, including DOM IDs and JS identifiers.
4. **Known technical debt accepted & deferred (logged below):**
   - Tailwind Play CDN (`cdn.tailwindcss.com`) and Google Fonts stay for Stage 1 prototype deploy; replace with self-hosted OFL fonts and compiled CSS during foundation cleanup.
   - `packages/design-system/src/theme-divinerightly.css` uses muted olive (`#4c5d49`) while the Canvas prototype uses archival crimson (`#9E2A2B`); reconcile palette choice in Stage 2.
   - Embedded Library Hadith excerpts (`Sahih al-Bukhari` / `Sahih Muslim`) are unattributed English summaries; verify translator/PD source before public launch.
   - `api.quran.com/api/v4` word-by-word glosses and `api.alquran.cloud` `en.transliteration` require license/terms verification before public launch.
   - Non-seeded chapters rely on live third-party APIs (`alquran.cloud`, `quran.com`, `sefaria.org`, `bolls.life`); Stage 1 guards all fetches with 8s timeouts and graceful offline notices rather than bundling full corpora.
   - `DivineRightly` Stage 1 HTML uses physical CSS utility classes (`text-right`, `border-l-4`, `ml-1`) from the prototype; convert to logical CSS properties during Stage 2 cleanup.
5. **Ge'ez / Amharic (Ethiopian Orthodox tradition):** Recorded as a deliberate later stage, not a permanent exclusion.
6. **Footer attribution:** Added **Yusef Emuna** and `[PLACEHOLDER: contact email]`.
7. **Security & Seed Accuracy:** Audited all 26 `innerHTML` assignments, escaped all API-fed and user-influenced fields, restored all 18 seed verses to full 1-to-1 word-level coherence, and defined missing Hebrew utility/letter definitions (`HEBREW_LETTERS`, `stripHebrewNiqqud`, `transliterateHebrew`, `analyzeHebrewWord`) so the Torah reader and Hebrew Live Morphology work offline and online.

## 2026-12-30 — DivineRightly UX Lock-In (Direction C) & Stage 2 Cleanup Sprint

1. **Approved UX direction — Direction C (Olive Spine + Crimson Accent):**
   - **Olive study spine (`--color-accent`):** `#4C5D49` (light) / `#8CA087` (dark) for primary study chrome, active nav tabs, primary buttons, controls, and focus rings.
   - **Crimson sanctuary accent (`--color-sanctuary`):** `#9E2A2B` (light) / `#DF6B6D` (dark, lifted for `>= 4.5:1` AA contrast) reserved for Daily Contemplation emblem, active verse marker, and active morphology word/root highlight.
   - **Brass highlight (`--color-highlight`):** `#7D5E29` (light text-safe, `5.12:1` on canvas) / `#C29C5F` (dark, `7.36:1`); `#A8844A` reserved strictly for decorative borders/rules (`--color-highlight-rule`).
   - **Grounds & ink:** Warm parchment `#F4ECE1` / `#FAF5ED` / `#EAE0D0` and ink `#241C17` / `#615145` (light); `#14110F` / `#1C1815` / `#251F1B` and ink `#ECE3D6` / `#B0A293` (dark).
   - **Typography (all SIL OFL, self-hosted via `@fontsource` / WOFF2):** `Newsreader` (display), `Source Serif 4` (English reading), `Inter` (UI), `Scheherazade New` (Arabic RTL), `Frank Ruhl Libre` (Hebrew RTL), `Gentium Plus` (Koine Greek LTR). `Noto Serif Ethiopic` / `Abyssinica SIL` planned when Ge'ez/Amharic begins.
2. **Stage 2 cleanup sprint scope (branch `stage2-cleanup`, review before merge):**
   - Compile Tailwind CSS v4 at build time (Vite + `@tailwindcss/vite`), removing Tailwind Play CDN.
   - Self-host SIL OFL WOFF2 fonts, removing Google Fonts CDN.
   - Convert all `43` physical Tailwind classes + `9` raw CSS physical properties to logical CSS equivalents.
   - Apply Direction C tokens with verified WCAG AA contrast in both light and dark modes.
   - Zero feature changes, zero scripture text changes (all 18 seed verses re-verified token-for-token).
3. **Library Hadith license gap closed in log:** Added `40 Hadith Nawawi` (#15, #16, #32) and `Riyad as-Salihin` (46, 222) alongside Bukhari/Muslim as `"To verify before public launch"`.

## 2026-12-31 — UX Overhaul Direction C Approved (Modern Codex Workbench)

1. **Approved layout & palette revision (branch `ux-overhaul`, review via preview deploy before merge to `main`):**
   - **Layout model:** Direction C — **Modern Codex Workbench** (desktop `>= 1280px`: 3-zone academic codex with collapsible chapter/tradition rail, centered verse stream, dockable scrollable right Morphology Inspector, and in-flow bottom audio bar; mobile/tablet `< 1280px`: one-thumb sticky top rail, bottom thumb bar, and 3-state peekable Morphology sheet).
   - **Palette swap (crimson primary + olive quiet support, all pairs verified WCAG AA `>= 5.12:1`):**
     - **Primary spine (`--color-accent` — Archival Crimson):** `#9E2A2B` (`#FAF5ED` contrast text, `6.86:1`) in light mode; lifted `#DF6B6D` (`#14110F` contrast text, `5.79:1`) in dark mode — drives active nav tabs, primary buttons, active verse border/glow, Daily Contemplation emblem, and active word highlights.
     - **Quiet support (`--color-support` — Muted Olive):** `#4C5D49` (`#FAF5ED` text, `6.52:1`) in light mode; `#8CA087` (`#14110F` text, `6.71:1`) in dark mode — drives secondary lexical/root badges, mastery/status indicators, and quiet filter pills.
     - **Highlight (`--color-highlight` — Brass):** `#7D5E29` (`5.12:1` text-safe light) / `#C29C5F` (`7.36:1` dark); `#A8844A` decorative rules only.
     - **Grounds & fonts unchanged:** Warm parchment `#F4ECE1` / `#FAF5ED` / `#EAE0D0` (light) and `#14110F` / `#1C1815` / `#251F1B` (dark); self-hosted SIL OFL `Newsreader`, `Source Serif 4`, `Inter`, `Scheherazade New`, `Frank Ruhl Libre`, `Gentium Plus`.
2. **Track 1 phased execution (report and wait after each phase):**
   - **Phase 1:** Palette token swap + duplicate CSS consolidation (3 `.live-morph-dock` blocks + duplicate `.letter-tile`).
   - **Phase 2:** Persistent navigation (sticky toolbar, Prev/Next chapter, selector, search, display controls; mobile bottom thumb bar).
   - **Phase 3:** 3-state Live Morphology dock (`hidden`/`minimized`/`expanded`/`full`, internal scroll, persisted, cleared on tradition switch, zero overlap).
   - **Phase 4:** Audio scrubber + dual-script highlight plumbing with honest `"Estimated sync"` badge (highlighting only where explicit word-to-gloss alignment exists).
3. **Track 2 gate:** Word-corpus and timestamp depth work does not start until Track 1 is merged and license verification results are explicitly approved.

## 2026-12-31 — Cloudflare Pages Hosting Shift & Track 2 License Verification

1. **Hosting shift (Netlify paused until Jan 16; Cloudflare Pages active target):**
   - Netlify free-tier build credits are exhausted until Jan 16; the currently published Netlify production site remains live untouched as fallback. Do not modify DNS or Netlify settings.
   - Cloudflare Pages (`*.pages.dev`, connected to `yusef-emuna/yusef-brands`, production branch `main`, build command `pnpm --filter @yusef-brands/divinerightly build`, output directory `apps/divinerightly/dist`) is the active Stage 1/2 deploy target ($0/mo, unlimited static bandwidth, 500 builds/month).
   - Cloudflare is not linked in the remote agent VM (`no-wrangler`, no `CLOUDFLARE_API_TOKEN`); connecting GitHub in the Cloudflare Dashboard is preferred over Wrangler direct upload because it preserves automatic Git deploys and PR preview URLs.
2. **Track 2 Word-Corpus & Audio Timestamp License Verification (research only — no data imported until approved):**
   - **ShareAlike / Copyleft rule:** Prefer **Public Domain**, **CC0**, and **CC BY 4.0** sources so DivineRightly's unified JSON chunks carry no viral ShareAlike obligations. Any **CC BY-SA** dataset (e.g., Perseus Lane XML or MorphGNT) must either be replaced by a verified CC BY 4.0 / PD alternative or strictly segregated in its own CC BY-SA-licensed static data directory with full attribution and license text.
   - **Ambiguous / Conflicting licenses (`to-verify`):** Never assume permission. **Quranic Arabic Corpus v0.4** (conflicting GPL vs. "CHANGING IT IS NOT ALLOWED" / "non-commercial"), **Tarteel QUL** (per-resource license varies), and **reciter MP3 recording rights** (`everyayah.com`, `cdn.islamic.network`) remain explicitly flagged `to-verify` before bundling or public commercial launch.
   - **No AI-invented word data:** When consuming multi-dataset repositories like `STEPBible-Data`, exclude AI-generated description tables (`TIPNR`, `TBCWG`) and when consuming `macula-greek`, exclude non-CC-BY fields (`@ln`/`@domain` UBS MARBLE "Used with permission") unless separately licensed.

### Track 2 Candidate Sources — Detailed License Audit

| Source & Primary URL | Language / Role | Verified License | What It Permits | Attribution Required | Flags & Recommendation |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Lane's *Arabic-English Lexicon* (1863–1893)** — original print (E. W. Lane, d. 1876; supplement by S. Lane-Poole)<br>Digitized TEI XML: [`PerseusDL/lexica`](https://github.com/PerseusDL/lexica) ([`license.md`](https://github.com/PerseusDL/lexica/blob/master/license.md)) | Arabic — classical root lexicon | Original 1863–1893 print text: **Public Domain**.<br>Perseus TEI XML digitization: **CC BY-SA 4.0** (older Perseus PDFs cite CC BY-SA 3.0). | Print text: unrestricted (incl. commercial, no SA).<br>Perseus XML: copy, adapt, commercial use **only if adapted derivatives are shared under CC BY-SA 4.0**. Note: Lane's main text ends at *qāf*; *kāf–yāʾ* are shorter posthumous supplements. | For Perseus XML: credit **Perseus Digital Library** (Tufts Univ. / Univ. of Chicago) and **Edward William Lane**, link to CC BY-SA 4.0, and indicate changes. | **SHARE-ALIKE FLAG (Perseus XML).** Approved **only if** Perseus-derived Arabic chunks are kept in a segregated CC BY-SA 4.0 data directory (`public/data/lexicon/ar/` + `LICENSE`) — or extracted from PD 1863–1893 scans/texts without SA. |
| **Quranic Arabic Corpus v0.4** — Kais Dukes, Univ. of Leeds ([download](https://corpus.quran.com/download), [FAQ](https://corpus.quran.com/faq.jsp)) | Arabic — Quranic morphology & lemma mapping | **Conflicting / Ambiguous (`to-verify`)**: file header cites `GNU General Public License` PLUS custom clause *"CHANGING IT IS NOT ALLOWED"*; FAQ states *"freely for non-commercial use under the GNU public license."* | Verbatim, unmodified copies & non-commercial web/app reference with credit and link. **Modification, JSON restructuring, and commercial use are legally conflicted** between GPL and the custom no-modification / non-commercial clauses. | Clearly credit **Quranic Arabic Corpus**, link to `http://corpus.quran.com`, and retain full copyright notice (`© 2011 Kais Dukes`). | **`to-verify` — DO NOT TRANSFORM OR BUNDLE MODIFIED CHUNKS YET.** Clarify license with rights holder (or source a clean CC BY 4.0 / PD Arabic morphological map) before Track 2 Arabic import or any commercial stage. |
| **Brown-Driver-Briggs (BDB, 1906) & Strong's Hebrew (1890)** via Open Scriptures [`HebrewLexicon`](https://github.com/openscriptures/HebrewLexicon) (`BrownDriverBriggs.xml`, `HebrewStrong.xml`, `LexicalIndex.xml`) | Hebrew — classical root/lemma lexicon | Original 1906 BDB & 1890 Strong's text: **Public Domain**.<br>Open Scriptures XML & indices: **CC BY 4.0**. | Commercial and non-commercial use, adaptation, JSON chunking, and redistribution with **no ShareAlike**. *(Note: `BrownDriverBriggs.xml` is partially complete and bridged via `LexicalIndex.xml` + `HebrewStrong.xml`.)* | Credit **Open Scriptures Hebrew Bible Project** (`https://github.com/openscriptures/HebrewLexicon`), link to CC BY 4.0, indicate changes; cite Brown, Driver & Briggs (1906). | **APPROVED / RECOMMENDED** primary Hebrew lexicon. Pair with **STEPBible `TBESH`** (CC BY 4.0, abridged BDB) for concise glosses. |
| **Open Scriptures Hebrew Bible (OSHB)** ([`openscriptures/morphhb`](https://github.com/openscriptures/morphhb), `wlc/`) | Hebrew — Torah word lemmas & morphology | WLC text: **Public Domain**.<br>Lemma & morphology XML (`wlc/`): **CC BY 4.0**. | Commercial and non-commercial use, adaptation, JSON conversion, and redistribution with **no ShareAlike**. *(Technical note: README warns against Unicode NFC normalization on WLC/OSHB Hebrew strings.)* | Credit **Open Scriptures Hebrew Bible Project** (`https://github.com/openscriptures/morphhb`), link to CC BY 4.0, indicate changes. | **APPROVED / RECOMMENDED** primary Hebrew Torah lemma & morphology spine. |
| **Strong's Greek Dictionary (1890)** via [`morphgnt/strongs-dictionary-xml`](https://github.com/morphgnt/strongs-dictionary-xml) (v1.9, Dr. Ulrik Sandborg-Petersen) | Koine Greek — Strong's numbers & baseline glosses | Original 1890 text: **Public Domain**.<br>Unicode XML edition: **CC0 1.0 Universal (Public Domain Waiver)**. | Unrestricted commercial and non-commercial use, modification, JSON chunking, and redistribution; zero legal restrictions or ShareAlike. | None legally required (CC0); scholarly credit to James Strong (1890) and Dr. Ulrik Sandborg-Petersen recommended. | **APPROVED / RECOMMENDED** as Strong's cross-reference backbone (pair with Abbott-Smith for modern scholarly etymology/senses). |
| **Abbott-Smith *Manual Greek Lexicon of the NT* (1922)** via [`translatable-exegetical-tools/Abbott-Smith`](https://github.com/translatable-exegetical-tools/Abbott-Smith) (`abbott-smith.tei.xml`, 5,726 entries) | Koine Greek — scholarly lexicon, `<ety>` etymology, `<re>` synonyms | **Public Domain** — 1922 print edition is PD (author d. 1947 >70 yrs p.m.a.) AND repository README explicitly places `abbott-smith.tei.xml` in the **Public Domain**. *(Exclude `manualgreeklexic00abborich.pdf`, which carries Archive.org scan restrictions.)* | Unrestricted commercial and non-commercial use, adaptation, JSON chunking, and redistribution; no ShareAlike. | None legally required; credit G. Abbott-Smith (1922) and `translatable-exegetical-tools/Abbott-Smith` as scholarly provenance. | **APPROVED / RECOMMENDED** primary Koine Greek lexical, etymological, and semantic source. |
| **MorphGNT: SBLGNT Edition (v6.12)** — James K. Tauber ([`morphgnt/sblgnt`](https://github.com/morphgnt/sblgnt)) | Koine Greek — NT lemmatization & morphological parsing | **Dual license:** SBLGNT text under SBLGNT EULA (also CC BY 4.0 at `LogosBible/SBLGNT`); **morphology & lemmatization is CC BY-SA 3.0**. | Commercial/non-commercial use & adaptation **subject to ShareAlike**: any derived Greek morphology dataset must be released under **CC BY-SA 3.0** (or compatible BY-SA) with citation and change log. | `Tauber, J. K., ed. (2017) MorphGNT: SBLGNT Edition. Version 6.12. https://github.com/morphgnt/sblgnt` + SBLGNT credit + CC BY-SA 3.0 link + change notice. | **SHARE-ALIKE FLAG — PREFER CC BY 4.0 ALTERNATIVE BELOW.** Avoids viral SA obligations on DivineRightly's Greek data layer; only use MorphGNT if intentionally segregated as a standalone CC BY-SA 3.0 package. |
| **STEPBible-Data (`TAGNT`, `TAHOT`, `TBESH`, `TBESG`, `TFLSJ`)** — Tyndale House / STEPBible ([`STEPBible/STEPBible-Data`](https://github.com/STEPBible/STEPBible-Data)) | Hebrew & Koine Greek — TR/NA28/SBLGNT morphology & concise lexicons | **CC BY 4.0** (non-ShareAlike). *(Exclude AI-generated `TIPNR` & `TBCWG` datasets to preserve 100% scholarly provenance.)* | Commercial and non-commercial use, adaptation, JSON conversion, and redistribution with **no ShareAlike**. `TAGNT` directly aligns with **Textus Receptus (`TR`)** already used by DivineRightly's Gospels reader. | Credit **"STEP Bible"** linked to `https://www.STEPBible.org`, link to CC BY 4.0, and record changes. | **APPROVED / RECOMMENDED** clean non-SA replacement for MorphGNT (`TAGNT` matches DivineRightly's `TR` text) and concise BDB/Abbott-Smith gloss companion (`TBESH`/`TBESG`). |
| **MACULA Greek Linguistic Datasets** — Clear Bible / Biblica ([`Clear-Bible/macula-greek`](https://github.com/Clear-Bible/macula-greek), [`LICENSE.md`](https://github.com/Clear-Bible/macula-greek/blob/main/LICENSE.md)) | Koine Greek — Nestle 1904 & SBLGNT morphology, syntax, glosses | **CC BY 4.0** (Nestle 1904 text PD; Berean glosses PD as of 2023-04-30; Cherith glosses CC BY 4.0). *(Exclude UBS MARBLE `@ln`/`@domain` fields marked "Used with permission" unless separately cleared.)* | Commercial and non-commercial use, adaptation, and JSON conversion with **no ShareAlike** for the CC BY 4.0 / PD columns. | `"MACULA Greek Linguistic Datasets, available at https://github.com/Clear-Bible/macula-greek/"` + CC BY 4.0 link + upstream Nestle 1904 / SBLGNT credits. | **APPROVED / OPTIONAL SECONDARY** Greek morphology/gloss source (non-SA); `STEPBible TAGNT` remains better matched to DivineRightly's Textus Receptus (`TR`) text. |
| **Quran Word Timestamps — `cpfair/quran-align`** — Collin Fair ([`cpfair/quran-align`](https://github.com/cpfair/quran-align)) | Arabic — reciter per-word audio timestamps (`start_ms`/`end_ms`) | Code: **MIT**.<br>Pre-generated word-timing JSON files (Releases tab): **CC BY 4.0**. | Commercial and non-commercial use, per-surah JSON repackaging, and redistribution with **no ShareAlike**. Covers Alafasy, Husary, Minshawi, Abdul Basit, Sudais (`<73 ms` mean error; 98.5–99.9% word segmentation) aligned to EveryAyah ayah audio & Tanzil `quran-uthmani.txt`. | Credit **Collin Fair / `quran-align`** (`https://github.com/cpfair/quran-align`), link to CC BY 4.0, indicate changes. | **APPROVED / RECOMMENDED** for Quran word-level timing JSON. **Separate audio caveat (`to-verify`):** covers timestamp JSON *only* — underlying reciter MP3 audio rights (`everyayah.com`, `cdn.islamic.network`) remain `to-verify before public launch`. |
| **Quranic Universal Library (QUL) Audio Segments** — Tarteel ([`TarteelAI/quranic-universal-library`](https://github.com/TarteelAI/quranic-universal-library), [FAQ](https://qul.tarteel.ai/faq)) | Arabic — ayah/word audio segments & Quran data | CMS code: **MIT**.<br>Data packs: **Varies per resource (`to-verify` per reciter/dataset)**. | Commercial use allowed *only where the specific resource's licence tab permits it* (QUL FAQ explicitly requires checking each resource's individual licence). | Per-resource author/rights-holder credit + QUL attribution. | **`to-verify` per reciter pack.** Do not bulk-import QUL segments without logging the exact per-resource license tab in `DECISIONS.md`. |
| **Offline Forced Alignment Pipeline** — **Montreal Forced Aligner (MFA v3.4+)** ([GitHub](https://github.com/MontrealCorpusTools/Montreal-Forced-Aligner)) & **WhisperX** ([GitHub](https://github.com/m-bain/whisperX)) | All scripts (Arabic, Hebrew, Greek) — build-time timestamp generation | MFA: **MIT**.<br>WhisperX: **BSD-2-Clause**. *(Avoid `aeneas` and `whisper-timestamped`, which are `AGPL-3.0`.)* | Generate our own numeric word-timestamp JSONs offline from any Public Domain or verifiably licensed recitation audio; zero copyleft on output JSON timestamps. | Document pipeline tool in repo docs (verify model weights' license if ever redistributing models; not required for shipping numeric JSON outputs). | **APPROVED / RECOMMENDED** long-term alignment path for Hebrew Torah, Koine Greek Gospels, and any verified/PD Arabic reciter audio. |

## 2026-12-31 — Track 2 Approved Decisions (Owner Sign-Off)

1. **Cloudflare Pages (Option A approved):** Owner is connecting `yusef-emuna/yusef-brands` in the Cloudflare Dashboard (`main`, build `pnpm --filter @yusef-brands/divinerightly build`, publish `apps/divinerightly/dist`); live `*.pages.dev` verification follows once URL is shared.
2. **Greek morphology & lexicon (approved — zero ShareAlike):** **STEPBible `TAGNT` (`CC BY 4.0`)** + **Abbott-Smith 1922 TEI XML (`Public Domain`)** + **Strong's Greek 1890 XML (`CC0 1.0`)**. **MorphGNT (`CC BY-SA 3.0`) is explicitly REJECTED** due to ShareAlike obligations.
3. **Arabic Lane's Lexicon (approved — zero ShareAlike):** Restricted strictly to **Public Domain 1863–1893 print text only** (`lane-1863-pd`). **Perseus TEI XML (`CC BY-SA 4.0`) is explicitly REJECTED**; no segregated ShareAlike directory will be created.
4. **Quran word timestamps (approved):** **`cpfair/quran-align` (`CC BY 4.0`)** approved for per-surah word timing JSONs. Underlying reciter MP3 audio stream rights (`everyayah.com`, `cdn.islamic.network`) remain **`to-verify before public launch`**.
5. **Corpus build order (approved on `track2-fortify`):** **Phase 2A (Foundation: Zod schemas, provenance gate in `pnpm check`/`build`, Greek `'εν'` fix, lazy `MorphStore`) → Phase 2B (Hebrew & Greek parity) → Phase 2C (Top 500 + Quran timestamps) → Phase 2D (Full coverage + offline MFA).**

### Approved Track 2 `sourceId` Registry (Enforced by `pnpm check` & `pnpm build`)

Any corpus JSON file whose `sourceId` is not listed below fails both `pnpm check` and `pnpm build`:

- `lane-1863-pd` — Lane's Arabic-English Lexicon (1863–1893 print text only; **Public Domain**)
- `openscriptures-bdb` — Open Scriptures `HebrewLexicon` BDB 1906 & Strong's Hebrew (**CC BY 4.0**)
- `openscriptures-morphhb` — Open Scriptures Hebrew Bible OSHB (**CC BY 4.0** / WLC Public Domain)
- `stepbible-tagnt` — STEPBible `TAGNT` Greek NT (**CC BY 4.0**)
- `stepbible-tahot` — STEPBible `TAHOT` Hebrew OT (**CC BY 4.0**)
- `stepbible-tbesh` — STEPBible `TBESH` Brief Hebrew Lexicon (**CC BY 4.0**)
- `stepbible-tbesg` — STEPBible `TBESG` Brief Greek Lexicon (**CC BY 4.0**)
- `abbott-smith-1922-pd` — Abbott-Smith Manual Greek Lexicon 1922 TEI XML (**Public Domain**)
- `strongs-greek-1890-cc0` — Strong's Greek Dictionary 1890 XML v1.9 (**CC0 1.0**)
- `macula-greek-ccby4` — Clear-Bible MACULA Greek CC BY 4.0 / PD columns only (**CC BY 4.0**)
- `cpfair-quran-align` — `cpfair/quran-align` per-word Quran timing JSONs (**CC BY 4.0**)
- `offline-forced-align-mfa` — Offline Montreal Forced Aligner pipeline on verified/PD audio (**MIT**)
- `hadeethenc` — `HadeethEnc.com` Encyclopedia of Translated Prophetic Hadiths (**HadeethEnc Open Terms (Verbatim, Attribution, Non-Paywalled)**)
- `tanzil-uthmani-ccby3` — Tanzil Project Quran Uthmani Text v1.1 (**CC BY 3.0**)
- `yusufali-1934-pd` — Abdullah Yusuf Ali — The Holy Qur'an 1934–38 original Lahore edition (**Public Domain**)
- `pickthall-1930-pd` — Marmaduke Pickthall — The Meaning of the Glorious Koran 1930 first edition (**Public Domain**)
- `camel-maqam-ccby4` — CAMeL-Lab MAQAM Quranic Arabic Morphological Corpus, NYU Abu Dhabi 2026 (**CC BY 4.0**)
- `tafsirnet-en-mukhtasar-ccby4` — Tafsir Center for Quranic Studies (`tafsir.net`) *Al-Mukhtasar fi al-Tafsir* English via `tafsircenter/tafsir-mcp-data` (**CC BY 4.0**)
- `tafsirnet-ar-baghawi-ccby4` — Tafsir Center for Quranic Studies (`tafsir.net`) Arabic *Tafsir al-Baghawi* (*Ma'alim al-Tanzil*, d. 510H) via `tafsircenter/tafsir-mcp-data` (**CC BY 4.0**)

## 2027-01-01 — Fortification Pass & HadeethEnc Approved Hadith Import (`track2-fortify`)

1. **Audit of prototype Library Hadith cards (10 cards total):**
   - Checked all embedded Hadith cards in `apps/divinerightly/index.html` (`Sahih al-Bukhari` 1, 13, 6018; `Sahih Muslim` 2564, 2588; `40 Hadith Nawawi` #15, #16, #32; `Riyad as-Salihin` 46, 222).
   - **Finding:** All 10 prototype English strings were unattributed summaries/paraphrases (modern published editions are copyrighted). Furthermore, canonical verification caught **two misnumbered prototype references**:
     - The prototype labeled *"Do not belittle any good deed..."* (actually *Riyad as-Salihin* #121 / *Sahih Muslim* 2626) as `Riyad as-Salihin 46`. Canonical **Riyad as-Salihin 46** is Sulayman ibn Surad's hadith on seeking refuge with Allah from Shaytan when angry (*Sahih al-Bukhari* 3282 / *Sahih Muslim* 2610).
     - The prototype labeled *"The merciful are shown mercy..."* (actually *Sunan Abi Dawud* 4941 / *Jami' at-Tirmidhi* 1924) as `Riyad as-Salihin 222`. Canonical **Riyad as-Salihin 222** is Abu Musa al-Ash'ari's hadith *"The believer to another believer is like a building..."* (*Sahih al-Bukhari* 481 / *Sahih Muslim* 2585).
2. **Owner-Approved Attributed Source — `HadeethEnc.com` (`sourceId: "hadeethenc"`):**
   - **Source:** Encyclopedia of Translated Prophetic Hadiths ([`https://hadeethenc.com/en/api-docs`](https://hadeethenc.com/en/api-docs)).
   - **Exact Verified Terms of Use (checked 2027-01-01 on `/en/api-docs`):**
     - **Required:** (a) Preserve the integrity of the translated text **verbatim** without any modifications that alter its intended meaning; (b) clearly credit **`HadeethEnc.com`** as the source; (c) do not display inappropriate ads alongside the content.
     - **Allowed usage:** Download and store content for offline usage within applications or platforms; commercial use in paid apps is permitted provided the hadith translations remain **free to access and are not placed behind a paywall**.
     - **Recommended:** Display version/source metadata where applicable and report any translation notes to `HadeethEnc.com`.
   - **Import result (9/10 restored verbatim, 1/10 hidden & flagged):**
     - **Restored verbatim from HadeethEnc API v1 (`en` + `ar`):** `Sahih al-Bukhari 1` (ID `4560`), `Sahih al-Bukhari 13` (ID `4717`), `Sahih al-Bukhari 6018` (ID `5437`), `Sahih Muslim 2564` (ID `4555`), `Sahih Muslim 2588` (ID `5512`), `40 Hadith Nawawi #15` (ID `5437`), `40 Hadith Nawawi #16` (ID `4709`), `40 Hadith Nawawi #32` (ID `66531`), and canonical `Riyad as-Salihin 46` (ID `3578`, corrected from prototype misnumbering).
     - **Kept hidden & flagged:** Canonical `Riyad as-Salihin 222` (Abu Musa al-Ash'ari, *Bukhari* 481 / *Muslim* 2585) exists on HadeethEnc (`ID 66266`) in **Arabic only** with no English translation yet — stays hidden and flagged in the Attribution Gate rather than displaying unverified English text.

## 2027-01-01 — Phase 2D (`track2-fortify`): Arabic PD Lane Audit & MFA Feasibility Research

1. **Arabic Lane's *Arabic-English Lexicon* (1863–1893) PD Machine-Readable Sourcing Audit:**
   - **Rejected (Perseus `CC BY-SA 3.0/4.0` derivatives):** `PerseusDL/lexica`, `lanelexicon.com` (Naveed Ul Islam explicitly converted from Perseus XML), `laneslexicon/LexiconDatabase`, and `archive.org/details/LANESARABICENGLISHLEXICONDIGITIZEDTEXTVERSION` (built from `lanelexicon.com/updates/`). `R3GENESI5/Itqan` also yielded no verifiable clean non-SA Lane license.
   - **Inspected genuine Public Domain scans on Archive.org (empirically unusable OCR):**
     - `arabicenglishlex0001edwa` (1863, `djvu.txt` 7.1 MB): Latin-only OCR completely garbles Arabic script (`Sil Ch S/M`, `3pa`, `4)! 5,0`, `cS`, `Usiso`).
     - `in.ernet.dli.2015.76952` (1867 Hyderabad DLI scan, `djvu.txt` 3.9 MB): Latin-only OCR garbles Arabic (`J^b`, `Ojb`, `^ 1, ijb`).
     - `anarabicenglish00lanegoog` (1955 reprint, `NOT_IN_COPYRIGHT`, `djvu.txt` 1.9 MB): mixed OCR recovers scattered Arabic words (`قَرِيب`, `سحاب`, `قرب`) but severely corrupts adjacent tokens/citations (`S, 0, K`, `£4155`, `wi;81; )1`, `spol [or flank]`), unsafe for automated ingestion.
     - `india.history.resource.90882` (1863 Part I, `djvu.txt` 169 bytes): no usable OCR text layer.
     - `instonebrewer.com/tyndalearchive/TABS/Lane/`: scanned GIF images (pp. 1–3,064) + JS page headword index (`indexes.js`), no machine-readable entry definitions and no explicit open-data redistribution license.
   - **Decision:** Keep the **190** existing `Sanctuary.ARABIC_ROOTS` entries untouched and **Arabic Lane expansion honestly deferred** — zero unverified volume/page tags, zero corrupted OCR ingestion, zero ShareAlike XML. Future path: modern layout-aware bilingual OCR (e.g., Kraken / Transkribus / Surya) + human QA on the 1863–1893 scans, or a verified clean PD/CC-BY classical Arabic root dataset.
2. **Montreal Forced Aligner (MFA) Feasibility Research (Research Only — Not Built):**
   - **Koine Greek NT (`TR`):** `MontrealCorpusTools/mfa-models` ships **`Greek CV acoustic model v2.0.0` (`CC-0`, 13.0 hrs / 178 speakers, Common Voice Greek v7.0, XPF phoneset)** and **`Greek CV dictionary v2.0.0` (`CC BY 4.0`)**. Caveat: trained on **Modern Greek** monotonic orthography (not reconstructed Koine/Erasmian); aligns best to Modern/Byzantine-style narration after stripping polytonic accents/breathings, plus OOV handling for archaic Koine words. Candidate audio: Theo Karvounakis / Matthias Müller Scrivener 1894 TR recording (260 chapters, ~20 hrs, ~437 MB, Modern Greek pronunciation, reportedly dedicated PD — **dedication & hosting source must be directly verified before use**). **Verdict: Feasible (medium effort)** once PD audio is confirmed; store MP3s outside the static repo (e.g., Cloudflare R2 in a later stage).
   - **Hebrew Tanakh (`WLC`):** `MontrealCorpusTools/mfa-models` ships **no pretrained Hebrew acoustic model, dictionary, or G2P model**. Options require either training a dedicated model (`mfa train`) with a custom niqqud-aware G2P dictionary, or short verse-level alignment with `Wav2Vec2-Hebrew` (reported to drift on full chapters). No verified full-Tanakh PD/CC-BY audio recording was confirmed (`Mechon Mamre`, `Chabad.org`, `PocketTorah`, `Haktuvim` are not confirmed PD; Archive.org `Dan Be'eri` needs rights verification). **Verdict: Blocked (high effort)** until verified PD verse-segmented Hebrew audio exists.
   - **Note:** Both readers currently use browser `speechSynthesis` (`he-IL`, `el-GR`); MFA aligns *fixed recorded audio files*, not arbitrary client-side OS voices. Both stay honestly labeled **`Estimated sync`** until verified recordings + alignments ship.

## 2027-01-01 — Arabic Curated-Root Accuracy Audit & Exact-Match Hardening (`fix/arabic-root-accuracy`)

1. **Audit Scope & Verification Reference:** Audited all **`189`** entries in `Sanctuary.ARABIC_ROOTS`, all `303` entries in `Sanctuary.ARABIC_WORD_ROOT_OVERRIDES`, all `35` `Sanctuary.ARABIC_PARTICLES`, and the full Arabic word-to-root matching pipeline (`normalizeArabicMatch`, `matchCuratedRoot`, `analyzeArabicWord`, `buildArabicLiteralAssoc`) against classical Arabic triliteral morphology (reference-checked against E. W. Lane's 1863–1893 *Arabic-English Lexicon* [PD] and Ibn Manẓūr's *Lisān al-ʿArab* [PD]; zero third-party copyrighted text imported).
2. **Curated Data Corrections Made:**
   - **4 wrong root keys fixed:** `'أ ر د'` → `'ر و د'` (*irādah* / *yurīdu*, Form IV), `'أ ع د'` → `'ع د د'` (*ʿadad* / *aʿadda*), `'ك و ث ر'` → `'ك ث ر'` (*al-Kawthar*, pattern `فَوْعَل` of triliteral `ك ث ر`), `'م و ي'` → `'م و ه'` (*māʾ* / *miyāh*).
   - **Wrong override & related-word conflations fixed:** Remapped `'ملاك'`, `'ملائكه'`, `'الملائكه'` from `'م ل ك'` to `'أ ل ك'` (*alaka*, "message-bearer"); removed `مَلَائِكَة` from `'م ل ك'` `related`; fixed `'و ض ع'` `related` (`وَدْع` → `وَضْع`); deduplicated `'الجنه'` and `'ايه'` override keys.
   - **26 corrupted `wazn` templates fixed:** Corrected root-letter typos leaked into `ف-ع-ل` templates (e.g., `فَعُور`, `فُشُوع`, `فُخُول`, `فِعْمَة`, `فُعْر`, `فَعْت`, `فَعْن`, `فَعَاعَة`, `فِهَاد`, `فَعِير`, `فَاعِح`, `فَاعِع`).
   - **Removed unsourced single-letter symbolism (`Sanctuary.ARABIC_RADICAL_CUES`) & fabricated Tier 3 synthesis:** Words without a curated lexicon entry now render honestly as **`Curated Entry in Formation`** (showing verified root letters only when known via verified seed/override, never guessing roots or inventing letter-cue etymology).
3. **Matching Hardening & Automated Regression Gate:**
   - Eliminated consonant wildcard substitution and unverified 2-letter expansion (`matchCuratedRoot` now enforces exact 3-/4-letter root match only; 2-letter geminate expansion requires explicit Uthmani shadda `ّ` `U+0651` on radical 2).
   - Added diacritic-aware homograph/particle disambiguation (`أَلَا` vs `إِلَّا`, `أَمْ` vs `أُمّ`, `فَهُمْ` vs `فَهِمَ`, `بُكْمٌ` vs `بِكُمْ`, `الٓمٓ`, `لَهُ`, `وَمِن`, `وَلَمْ`, `وَلَوْ`, `وَلَٰكِن`, `أُو۟لَٰٓئِكَ`), tanwin-alif stripping, suffix-first stripping (protecting initial `ك`/`س` root letters), and normalized Uthmani hamza-alif (`ءَا` → `ا`) override lookup.
   - Added [`apps/divinerightly/scripts/verify-arabic-roots.mjs`](apps/divinerightly/scripts/verify-arabic-roots.mjs) (`63` Quranic regression cases + `29/29` Al-Fatiha seed checks + `189`-root structural/wazn validation) wired into both `pnpm check` and `pnpm build`.

## 2027-01-02 — Stage 2 Phase B License Verification, Root Corpus Audit & Audio/TTS Decisions (`stage2/quran-explorer-phase-b`)

1. **Tanzil Project Uthmani Quran Text v1.1 (`sourceId: "tanzil-uthmani-ccby3"` — APPROVED):**
   - **Verified source:** [`https://tanzil.net/download/`](https://tanzil.net/download/) (official release v1.1, Feb 2021; `quranType=uthmani&outType=txt-2`).
   - **License & terms verified directly on `tanzil.net/download/`:** **CC BY 3.0** — *"Permission is granted to copy and distribute verbatim copies of the Quran text provided here, but changing the text is not allowed. The text can be used in any website or application, provided that its source (Tanzil Project) is clearly indicated, and a link is made to tanzil.net to enable users to keep track of changes."*
   - **Compliance:** All 6,236 verses bundled verbatim across 114 lazy static surah JSON chunks (`public/data/quran/surah/<1..114>.json`), with visible attribution and link to `https://tanzil.net`. Zero ShareAlike.
2. **Abdullah Yusuf Ali (1934–38 original edition, `yusufali-1934-pd`) & Marmaduke Pickthall (1930 first edition, `pickthall-1930-pd`) — APPROVED:**
   - **Edition & PD verification:** Both original editions are **Public Domain** (Pickthall 1930 first edition, Knopf NY/London; Yusuf Ali 1934–38 original Lahore edition, empirically verified via archaic 1934 diction such as *"permitteth"*, *"knoweth"*, *"willeth"*, *"doth extend"*, *"Thee do we worship"* — not the copyrighted 1989 Amana revision).
   - **Tanzil `/trans/` non-commercial clause avoided:** Directly audited [`https://tanzil.net/trans/`](https://tanzil.net/trans/), which restricts its full translation *bundle* to non-commercial use because it mixes in copyrighted modern translations. DivineRightly does **not** redistribute Tanzil's translation list; it bundles only the verified Public Domain 1930 Pickthall and 1934 Yusuf Ali editions (`api.alquran.cloud/v1/quran/en.yusufali` & `en.pickthall`, matching the live verified texts).
   - **Transliteration:** Unverified third-party `en.transliteration` stays excluded from static offline bundles; offline surah chunks carry a deterministic algorithmic phonetic transliteration generated mechanically from Tanzil Uthmani Unicode (`CC BY 3.0`), with zero unverified third-party text bundled.
3. **MASAQ (`Sawalha et al., 2024/2025`) Audited & Deferred — Replaced for Root Concordance by CAMeL-Lab `MAQAM` (`CC BY 4.0`) — APPROVED:**
   - **MASAQ audit findings (Mendeley Data `doi:10.17632/9yvrzxktmr`):**
     1. Version 6 (Dec 2024) was relabeled **Non-Commercial**, while Version 5 (Nov 2024) carries `CC BY 4.0` (and its ACL 2025 parser paper cites `CC BY 3.0`).
     2. Mendeley Data gates automated downloads behind an interactive bot check, blocking deterministic CLI ETL reproduction.
     3. **Structural blocker for Root Concordance:** MASAQ's 20 columns provide morpheme segmentation and *iʿrāb* syntactic tags — **none is a root column**, so MASAQ cannot supply a Qur'anic root concordance.
     - **Decision:** Do **not** import MASAQ v6 (NC); defer MASAQ v5 unless syntactic *iʿrāb* parsing is needed in a later phase.
   - **Verified `CC BY 4.0` Root & Morphology Replacement — CAMeL-Lab `MAQAM` (`sourceId: "camel-maqam-ccby4"`):**
     - **Source:** [`https://github.com/CAMeL-Lab/MAQAM-Quranic-Corpus`](https://github.com/CAMeL-Lab/MAQAM-Quranic-Corpus) (`data/MAQAM Dataset.csv`; paper: Saeed et al., ACL ArabicNLP 2026, [`https://aclanthology.org/2026.arabicnlp-main.11/`](https://aclanthology.org/2026.arabicnlp-main.11/)).
     - **License verified directly on repo README & LICENSE:** Dataset and original annotations in `data/` are **CC BY 4.0** (New York University Abu Dhabi / CAMeL Lab), built on Tanzil Project (**CC BY 3.0**); code is **MIT**. Zero ShareAlike, zero Non-Commercial.
     - **Coverage:** Complete Qur'an (`114` surahs, `6,236` verses, `77,429` tokens, `50,841` root-tagged words across **`1,729` unique Arabic roots**), plus lemma (`lex`), POS, and English stem gloss (`stemgloss`).
     - **Attribution:** *"MAQAM © 2026 New York University Abu Dhabi / CAMeL Lab (CC BY 4.0, https://github.com/CAMeL-Lab/MAQAM-Quranic-Corpus), based on Tanzil Quran text (https://tanzil.net, CC BY 3.0)."*
   - **Quranic Arabic Corpus v0.4 (`corpus.quran.com`):** Remains **explicitly excluded** (conflicting GPL / NC / no-mod terms).
4. **Default Arabic Reciter & Browser `speechSynthesis` TTS Quality / Limits:**
   - **Default Arabic reciter:** Changed default for fresh sessions to **Sheikh Abdul Rahman As-Sudais (`ar.abdurrahmaanasudais`)**, displaying the honest **`Estimated sync`** badge (and **`Browser TTS (Estimated)`** for word-tap playback) because `cpfair/quran-align` does not ship Sudais timestamps. Returning users' saved reciter preference in `localStorage` is preserved, and timestamped reciters (`Alafasy`, `Abdul Basit`, `Al-Husary`, `Al-Minshawi`) remain one tap away in Settings with live `Word-synced` playback.
   - **Browser TTS voice selection & documented limits:** Upgraded `Sanctuary.AudioEngine` to rank installed `window.speechSynthesis` voices per language (`en`, `ar`, `he`, `el`) preferring natural/enhanced/neural/platform voices (Apple Enhanced/Premium/Samantha/Maged/Tarik/Carmit/Melina, Google Natural/Online, Microsoft Natural) over robotic eSpeak/compact fallbacks, with tuned contemplative rate/pitch per language. **Documented limits:** browser TTS quality depends entirely on voices installed by the user's OS/browser, Arabic/Hebrew/Greek voice availability varies by device (Linux/minimal browsers may lack Arabic or Hebrew voices), and speech synthesis cannot match classical Tajwid recitation. No paid third-party TTS API (e.g., ElevenLabs) is integrated in Stage 2 (`$0/mo` lean budget).

## 2027-01-02 — Stage 2 Phase C Tafsir License Verification & PWA Architecture (`stage2/quran-explorer-phase-c`)

1. **QuranEnc.com API Primary Verification (`https://quranenc.com/en/home/api`):**
   - **Verified Terms of Use (checked 2027-01-02 directly on `/en/home/api`):** *"Contents of the translations can be downloaded and re-published, with the following terms and conditions: No modification, addition, or deletion of the content. Clearly referring to the publisher and the source (QuranEnc.com). Mentioning the version number when re-publishing the translation. Notifying the source (QuranEnc.com) of any note on the translation. Updating the translation according to the latest version issued from the source (QuranEnc.com). Inappropriate advertisements must not be included when displaying translations of the meanings of the Noble Quran."*
   - **Live endpoint finding (`2027-01-02`):** `GET https://quranenc.com/api/v1/translations/list/en` currently serves only three English editions (`english_rwwad` v1.0.22, `english_saheeh` v1.1.2, `english_hilali_khan` v1.1.3), and `GET /api/v1/translation/sura/english_mokhtasar/1` returns HTTP `404` (`list` contains zero `mokh|mukh|tafsir` keys). Rather than scraping unverified mirrors, we sourced *Al-Mukhtasar fi al-Tafsir* directly from its original publisher (**Tafsir Center for Quranic Studies**, `tafsir.net`) under explicit **`CC BY 4.0`**.
2. **Tafsir Center for Quranic Studies (`https://tafsir.net`) Official Open Dataset — APPROVED (`CC BY 4.0`):**
   - **Verified primary sources (checked 2027-01-02):**
     - Official GitHub repository: [`https://github.com/tafsircenter/tafsir-mcp`](https://github.com/tafsircenter/tafsir-mcp) — `LICENSE-DATA` explicitly states: *"The Quranic content database accompanying this software (`quran.db`) is the intellectual property of Tafsir Center for Quranic Studies (مركز تفسير للدراسات القرآنية), licensed under Creative Commons Attribution 4.0 International (CC BY 4.0)."*
     - Official Hugging Face dataset: [`https://huggingface.co/datasets/tafsircenter/tafsir-mcp-data`](https://huggingface.co/datasets/tafsircenter/tafsir-mcp-data) (`cardData.license: "cc-by-4.0"`, pinned revision `dbbfa77518a724a10e72d8d7fd48d2d36a50fa9e`, file `quran.db`).
   - **Exact Terms (`CC BY 4.0`):** Free to share, adapt, and use commercially; **zero ShareAlike, zero Non-Commercial**. Mandatory attribution: **`"Tafsir Center for Quranic Studies (https://tafsir.net)"`**, link to [`https://creativecommons.org/licenses/by/4.0/`](https://creativecommons.org/licenses/by/4.0/), and indication if changes were made (we bundle verse commentary **verbatim** with zero textual alteration).
   - **Two Phase C Tafsir Editions Imported (all 114 surahs / 6,236 verses, lazy per-surah JSON chunks):**
     1. **`tafsirnet-en-mukhtasar-ccby4`** — *Al-Mukhtasar fi al-Tafsir* (English Concise Quran Commentary, `QuranTafseer.Mukhtasaren`, dataset rev `dbbfa775`, **CC BY 4.0**).
     2. **`tafsirnet-ar-baghawi-ccby4`** — *Tafsir al-Baghawi* (*Ma'alim al-Tanzil*, Arabic classical commentary by Imam al-Husayn ibn Mas'ud al-Baghawi, d. 510H; `tafsir_baghawy.tafsir`, dataset rev `dbbfa775`, **CC BY 4.0**).
3. **Explicitly Excluded Copyrighted English Tafsirs (Zero Import):**
   - **Darussalam English *Tafsir Ibn Kathir* (abridged 10-vol. English translation):** Copyrighted by Darussalam Publishers & Distributors — **EXCLUDED**.
   - **Fons Vitae / Royal Aal al-Bayt *Tafsir al-Jalalayn* (trans. Feras Hamza):** Copyrighted — **EXCLUDED**.
   - ***Ma'ariful Qur'an* (Mufti Muhammad Shafi, English trans. Prof. Muhammad Hasan Askari & Muhammad Shamim):** Copyrighted — **EXCLUDED**.
4. **Traceable Lexical Cross-References & MAQAM Inflectional Features:**
   - Objective verse-to-verse lexical cross-references are computed strictly from `camel-maqam-ccby4` (**CC BY 4.0**) root/lemma concordance data (displaying the exact shared Arabic root/lemma and provenance — zero invented thematic links).
   - Extended the 114 offline surah chunks with MAQAM's existing verified `CC BY 4.0` inflectional/clitic columns (`prc3`, `prc2`, `prc1`, `prc0`, `per`, `asp`, `vox`, `mod`, `gen`, `num`, `stt`, `cas`, `enc0`, `enc1`) — zero new license required.
5. **Installable Offline PWA (`$0/mo`):**
   - Static `manifest.webmanifest`, local SVG/PNG icons (`public/icons/`), and a zero-dependency `public/sw.js` precaching the app shell and caching static `/assets/*` and `/data/*` chunks on demand. Zero push tracking, zero analytics, zero third-party CDNs.

---

## Scripture, Translation, Tafsir & Audio License Log

> **Policy:** No scriptural text, translation, commentary/tafsir, or audio recitation may be bundled or served unless it is public-domain or verifiably licensed and recorded here.

| Item / Text | Tradition | Type | Source / Publisher | License | Verification Notes | Date Added |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Quran — Arabic (`tanzil-uthmani-ccby3`) | Islam | Original Text (Offline + Live) | Tanzil Project (`https://tanzil.net/download/`, Uthmani v1.1) | **CC BY 3.0 (APPROVED)** | Verbatim copies only, no modification, visible attribution & link to `tanzil.net`; bundled across 114 lazy surah JSON chunks | 2026-12-29 (verified 2027-01-02) |
| Quran — Pickthall (1930) (`pickthall-1930-pd`) | Islam | Translation (Offline + Live) | Marmaduke Pickthall (1930 first ed.) / `api.alquran.cloud` | **Public Domain (APPROVED)** | Pre-1931 PD in US; bundled verbatim across 114 lazy surah JSON chunks (Tanzil NC bundle avoided) | 2026-12-29 (verified 2027-01-02) |
| Quran — Yusuf Ali (1934) (`yusufali-1934-pd`) | Islam | Translation (Offline + Live) | Abdullah Yusuf Ali (1934–38 original Lahore ed.) / `api.alquran.cloud` | **Public Domain (APPROVED)** | Verified original 1934 PD diction (`permitteth`, `knoweth`, `Thee`); not the copyrighted 1989 Amana revision; bundled across 114 lazy surah JSON chunks | 2026-12-29 (verified 2027-01-02) |
| Quran — Sahih International (`en.sahih`) | Islam | Translation | Saheeh International / Abul-Qasim Publishing | **Copyrighted — REMOVED** | Excluded until a verified license is obtained | 2026-12-29 |
| Quran — Ibrahim Walk (`en.walk`) | Islam | Audio (English, Sahih Intl) | `cdn.islamic.network` | **Copyrighted text — REMOVED** | Removed alongside `en.sahih` (reads Sahih International) | 2026-12-29 |
| Quran — Transliteration (`en.transliteration`) | Islam | Transliteration | `api.alquran.cloud` | **To verify before public launch (excluded from offline bundle)** | Offline 114 surah chunks use deterministic algorithmic transliteration derived from Tanzil Uthmani (`CC BY 3.0`); external `en.transliteration` is not bundled | 2026-12-29 (updated 2027-01-02) |
| Quran — Word-by-word glosses & transliteration | Islam | Lexicon / Glosses | `api.quran.com/api/v4` | **To verify before public launch** | Optional best-effort live enrichment only; offline surah chunks use `camel-maqam-ccby4` (`CC BY 4.0`) word roots/lemmas/POS/glosses | 2026-12-29 (updated 2027-01-02) |
| Quran — Arabic Audio Streams (Sudais default, Alafasy, Husary, Minshawi, Abdul Basit) | Islam | Audio (Arabic) | `cdn.islamic.network`, `everyayah.com` | **To verify before public launch** | Allowed as streams during personal/early use only; verify reuse/redistribution terms before public launch | 2026-12-29 (updated 2027-01-02) |
| Tafsir — *Al-Mukhtasar fi al-Tafsir* English (`tafsirnet-en-mukhtasar-ccby4`) | Islam | Tafsir (English, 6,236 verses) | Tafsir Center for Quranic Studies (`https://tafsir.net`) via `tafsircenter/tafsir-mcp-data` (`rev dbbfa775`) | **CC BY 4.0 (APPROVED)** | Zero ShareAlike, zero NC; verbatim from official `QuranTafseer.Mukhtasaren` table; visible scholar/version/CC BY 4.0 attribution (`QuranEnc.com` API returned 404 for `english_mokhtasar` on 2027-01-02) | 2027-01-02 |
| Tafsir — *Tafsir al-Baghawi* (*Ma'alim al-Tanzil*, Arabic, `tafsirnet-ar-baghawi-ccby4`) | Islam | Tafsir (Arabic, 6,236 verses) | Imam al-Baghawi (d. 510H) / Tafsir Center for Quranic Studies (`https://tafsir.net`) via `tafsircenter/tafsir-mcp-data` (`rev dbbfa775`) | **CC BY 4.0 (APPROVED)** | Zero ShareAlike, zero NC; verbatim from official `tafsir_baghawy` table; visible scholar/version/CC BY 4.0 attribution | 2027-01-02 |
| Tafsir — QuranEnc.com API (`english_mokhtasar`) | Islam | Tafsir API Audit | `https://quranenc.com/en/home/api` | **Verified Open Terms (Verbatim/Attribution/Version) — ENDPOINT 404 / NOT USED** | Terms verified 2027-01-02, but `english_mokhtasar` is no longer present in `quranenc.com/api/v1/translations/list`; superseded by publisher's direct `CC BY 4.0` release above | 2027-01-02 |
| Tafsir — Darussalam English *Tafsir Ibn Kathir*, Fons Vitae *Tafsir al-Jalalayn*, *Ma'ariful Qur'an* | Islam | Tafsir (English) | Darussalam / Fons Vitae / Maktaba-e-Darul-Uloom | **Copyrighted — EXCLUDED** | Explicitly prohibited from import unless written publisher permission is held | 2027-01-02 |
| Hadith — Prototype Library cards (Bukhari 1, 13, 6018; Muslim 2564, 2588) | Islam | Hadith Summaries | Unattributed prototype paraphrases | **Unverified — FLAGGED & HIDDEN** | Source/translator unverifiable; hidden from UI on `track2-fortify` pending verified licensed translation | 2026-12-29 (hidden 2027-01-01) |
| Hadith — Prototype Library cards (`40 Hadith Nawawi` #15, #16, #32) | Islam | Hadith Summaries | Unattributed prototype paraphrases | **Unverified — FLAGGED & HIDDEN** | Source/translator unverifiable (modern published editions are copyrighted); hidden from UI on `track2-fortify` | 2026-12-30 (hidden 2027-01-01) |
| Hadith — Prototype Library cards (`Riyad as-Salihin` 46, 222) | Islam | Hadith Summaries | Unattributed prototype paraphrases | **Unverified — FLAGGED & HIDDEN** | Source/translator unverifiable (modern published editions are copyrighted); hidden from UI on `track2-fortify` | 2026-12-30 (hidden 2027-01-01) |
| Hadith — `HadeethEnc.com` Encyclopedia of Translated Prophetic Hadiths (`hadeethenc`) | Islam | Hadith Translations (EN/AR) | `https://hadeethenc.com/en/api-docs` | **HadeethEnc Open Terms (Verbatim, Attribution, Non-Paywalled) — APPROVED** | Free offline/commercial use if verbatim, credited to `HadeethEnc.com`, non-paywalled, no inappropriate ads; 9/10 canonical references imported verbatim (`collections.json`), `Riyad as-Salihin 222` (ID `66266`, AR-only) stays hidden & flagged | 2027-01-01 |
| Torah — Masoretic Text (WLC) | Judaism | Original Text | Westminster Leningrad Codex / Sefaria API | Public Domain (WLC text) | Verify Sefaria API attribution terms before public launch | 2026-12-29 |
| Torah — JPS 1917 (`en`) | Judaism | Translation | Jewish Publication Society (1917) / Sefaria API | Public Domain | Published 1917; PD in US | 2026-12-29 |
| Gospels — Textus Receptus (`TR`) | Christianity | Original Text | Bolls.life API (`TR`) | Public Domain | Historical Greek text (1516–1894); verify Bolls.life API terms | 2026-12-29 |
| Gospels — World English Bible (`WEB`) | Christianity | Translation | eBible.org / Bolls.life API (`WEB`) | Public Domain | Explicitly dedicated to the public domain | 2026-12-29 |
| Arabic — Lane's Lexicon (1863–1893 print text only, `lane-1863-pd`) | Islam | Root Lexicon | E. W. Lane (1863–1893) | **Public Domain (APPROVED)** | Approved PD print text only; **Perseus CC BY-SA 4.0 XML REJECTED** (no SA directory) | 2026-12-31 |
| Arabic — Quranic Arabic Corpus v0.4 | Islam | Morphology | Kais Dukes / `corpus.quran.com` | **EXCLUDED (conflicting GPL / no-mod / NC)** | Explicitly excluded from all imports | 2026-12-31 |
| Arabic — MASAQ Dataset (`Sawalha et al., 2024/2025`) | Islam | Morpheme & *Iʿrāb* Syntax | Mendeley Data (`doi:10.17632/9yvrzxktmr`) | **v6: Non-Commercial (REJECTED); v5: CC BY 4.0 (DEFERRED)** | Mendeley blocks CLI download; 20 columns contain no root column — not usable for Root Concordance; replaced by `camel-maqam-ccby4` | 2027-01-02 |
| Arabic — CAMeL-Lab MAQAM Quranic Corpus (`camel-maqam-ccby4`) | Islam | Root Concordance & Word Morphology | NYU Abu Dhabi CAMeL Lab / `github.com/CAMeL-Lab/MAQAM-Quranic-Corpus` (ACL ArabicNLP 2026) | **CC BY 4.0 (APPROVED)** / MIT (code) | Zero ShareAlike, zero NC; 77,429 tokens, 50,841 root-tagged words, 1,729 unique roots + full inflectional/clitic columns across all 114 surahs; requires NYU Abu Dhabi CC BY 4.0 + Tanzil CC BY 3.0 attribution | 2027-01-02 |
| Arabic — `cpfair/quran-align` Word Timestamps (`cpfair-quran-align`) | Islam | Audio Timestamps (JSON) | Collin Fair / `github.com/cpfair/quran-align` | **CC BY 4.0 (APPROVED)** / MIT (code) | Approved for per-surah timing JSONs; underlying reciter MP3 audio rights remain `to-verify before public launch` | 2026-12-31 |
| Arabic — Tarteel QUL Audio Segments | Islam | Audio Timestamps | Tarteel / `qul.tarteel.ai` | **To verify per resource** | Excluded unless individual reciter pack license is verified & logged | 2026-12-31 |
| Hebrew — BDB (1906) & Strong's (`openscriptures-bdb`) | Judaism | Root Lexicon | Brown-Driver-Briggs (1906) / `openscriptures/HebrewLexicon` | Print: PD; XML: **CC BY 4.0 (APPROVED)** | Approved primary Hebrew lexicon; no ShareAlike | 2026-12-31 |
| Hebrew — OSHB (`openscriptures-morphhb`) | Judaism | Lemma & Morphology | Open Scriptures Hebrew Bible Project | WLC: PD; Morph XML: **CC BY 4.0 (APPROVED)** | Approved Hebrew morphology spine; avoid Unicode NFC normalization | 2026-12-31 |
| Hebrew & Greek — STEPBible-Data (`stepbible-tagnt`, `stepbible-tahot`, `stepbible-tbesh`, `stepbible-tbesg`) | Judaism & Christianity | Morphology & Lexicons | Tyndale House / `STEPBible/STEPBible-Data` | **CC BY 4.0 (APPROVED)** | Approved non-SA Greek/Hebrew morphology & concise lexicons (exclude AI-generated `TIPNR`/`TBCWG`) | 2026-12-31 |
| Greek — Strong's Greek Dictionary (1890) XML v1.9 (`strongs-greek-1890-cc0`) | Christianity | Lexicon / Strong's Ref | James Strong / `morphgnt/strongs-dictionary-xml` | **CC0 1.0 Universal (APPROVED)** | Approved Strong's cross-reference backbone | 2026-12-31 |
| Greek — Abbott-Smith Manual Greek Lexicon (1922) TEI XML (`abbott-smith-1922-pd`) | Christianity | Scholarly Lexicon | G. Abbott-Smith / `translatable-exegetical-tools/Abbott-Smith` | **Public Domain (APPROVED)** | Approved primary Greek lexicon (`abbott-smith.tei.xml`); exclude Archive.org PDF scan | 2026-12-31 |
| Greek — MorphGNT: SBLGNT Edition v6.12 | Christianity | Lemma & Morphology | James K. Tauber / `morphgnt/sblgnt` | **CC BY-SA 3.0 — REJECTED** | Rejected due to ShareAlike; replaced by `stepbible-tagnt` (CC BY 4.0) | 2026-12-31 |
| Greek — MACULA Greek Linguistic Datasets (`macula-greek-ccby4`) | Christianity | Morphology & Glosses | Clear Bible / `Clear-Bible/macula-greek` | **CC BY 4.0 (APPROVED optional)** | Optional secondary non-SA Greek source; exclude UBS MARBLE `@ln`/`@domain` fields | 2026-12-31 |
| Multi-script — Offline Forced Alignment (`offline-forced-align-mfa`) | Islam, Judaism, Christianity | Build-Time Timestamps | Montreal Forced Aligner (MIT) / WhisperX (BSD-4-Clause) + `tarteel-ai/whisper-base-ar-quran` | **MIT / Open-Source Tooling (RESEARCH LOGGED; NOT YET GENERATED FOR SUDAIS)** | Build-time pipeline for verified/PD audio; Sudais alignment feasible (`$0` Colab T4 / `~$1` cloud GPU, ~95.5% ayah coverage per Tadabur arXiv `2604.18932v1`), gated on underlying MP3 stream rights verification before public launch; see `docs/stage2-cleanup-jan2-research.md` | 2026-12-31 (updated 2027-01-02) |
| Quran — LibriVox *The Meaning of the Glorious Koran* (Pickthall 1930, read by Julie Bynum) | Islam | Audio (Human English, 114 chapter MP3s) | LibriVox (`https://librivox.org/the-meaning-of-the-glorious-koran-translated-by-mohammed-marmaduke-pickthall/`) | **CC0 1.0 / Public Domain (CANDIDATE — NOT YET IMPORTED)** | Best license-clean human English candidate (Pickthall 1930 only); requires founder listening QA, direct file-list check, Cloudflare R2 (`$0` free tier) hosting + English forced alignment for ayah-level playback | 2027-01-02 |
| Quran — LibriVox *Three Translations of the Koran Side by Side* | Islam | Audio (Human English, comparative) | LibriVox | **Public Domain — NOT SUITABLE** | Interleaves Yusuf Ali, Pickthall, and Shakir sequentially; cannot cleanly drive standalone single-edition ayah playback | 2027-01-02 |
| Quran — Commercial / Unverified English Audiobooks (Way2Quran Pickthall, Audible, Abdel Haleem / OUP, Clear Quran) | Islam | Audio (Human English) | Various commercial / unattributed hosts | **Copyrighted / Unverified — EXCLUDED** | No verified open reuse license; excluded until written permission or verified PD/CC release exists | 2027-01-02 |
| Quran — Wikimedia Commons Arabic Recitations by Aaqib Azeez | Islam | Audio (Human Arabic, Murattal & Mujawwad) | Wikimedia Commons (`https://commons.wikimedia.org/wiki/Category:Recitations_of_the_Qur%27an_by_Aaqib_Azeez`) | **CC0 1.0 Universal (FUTURE CANDIDATE — NOT YET IMPORTED)** | Explicitly dedicated CC0 1.0 Public Domain (177 files, actively expanding toward full Qur'an, no ShareAlike, no YouTube Content ID); promising future license-clean Arabic reciter option | 2027-01-02 |




