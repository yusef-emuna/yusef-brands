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

---

## Scripture, Translation, Tafsir & Audio License Log

> **Policy:** No scriptural text, translation, commentary/tafsir, or audio recitation may be bundled or served unless it is public-domain or verifiably licensed and recorded here.

| Item / Text | Tradition | Type | Source / Publisher | License | Verification Notes | Date Added |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Quran — Arabic (`quran-uthmani`) | Islam | Original Text | Tanzil / `api.alquran.cloud` & `api.quran.com/api/v4` | CC BY 3.0 (Tanzil text terms) | Confirm Tanzil attribution notice before public launch | 2026-12-29 |
| Quran — Pickthall (1930) (`en.pickthall`) | Islam | Translation | Marmaduke Pickthall / `api.alquran.cloud` | Public Domain | First published 1930; pre-1931 PD in US | 2026-12-29 |
| Quran — Yusuf Ali (1934) (`en.yusufali`) | Islam | Translation | Abdullah Yusuf Ali / `api.alquran.cloud` | Public Domain (1934 ed.) | Verify API serves original 1934 PD edition, not later copyrighted revisions | 2026-12-29 |
| Quran — Sahih International (`en.sahih`) | Islam | Translation | Saheeh International / Abul-Qasim Publishing | **Copyrighted — REMOVED** | Excluded until a verified license is obtained | 2026-12-29 |
| Quran — Ibrahim Walk (`en.walk`) | Islam | Audio (English, Sahih Intl) | `cdn.islamic.network` | **Copyrighted text — REMOVED** | Removed alongside `en.sahih` (reads Sahih International) | 2026-12-29 |
| Quran — Transliteration (`en.transliteration`) | Islam | Transliteration | `api.alquran.cloud` | **To verify before public launch** | Fetched live for non-seeded surahs and search results; verify edition attribution/license | 2026-12-29 |
| Quran — Word-by-word glosses & transliteration | Islam | Lexicon / Glosses | `api.quran.com/api/v4` | **To verify before public launch** | Best-effort live enrichment for non-seeded surahs; confirm Quran.com API terms before public launch | 2026-12-29 |
| Quran — Arabic Audio Streams (Alafasy, Husary, Minshawi, Abdul Basit, Sudais) | Islam | Audio (Arabic) | `cdn.islamic.network`, `everyayah.com` | **To verify before public launch** | Allowed as streams during Stage 1 personal use only; verify reuse/redistribution terms before public launch | 2026-12-29 |
| Hadith — Library excerpts (Bukhari 1, 13, 6018; Muslim 2564, 2588) | Islam | Hadith Summaries | Embedded in prototype Library view | **To verify before public launch** | Short unattributed English summaries; verify translator/PD source before public launch | 2026-12-29 |
| Hadith — Library excerpts (`40 Hadith Nawawi` #15, #16, #32) | Islam | Hadith Summaries | Embedded in prototype Library view (`L6630–L6632`) | **To verify before public launch** | Unattributed English summaries; verify translator/PD source before public launch | 2026-12-30 |
| Hadith — Library excerpts (`Riyad as-Salihin` 46, 222) | Islam | Hadith Summaries | Embedded in prototype Library view (`L6635–L6636`) | **To verify before public launch** | Unattributed English summaries; verify translator/PD source before public launch | 2026-12-30 |
| Torah — Masoretic Text (WLC) | Judaism | Original Text | Westminster Leningrad Codex / Sefaria API | Public Domain (WLC text) | Verify Sefaria API attribution terms before public launch | 2026-12-29 |
| Torah — JPS 1917 (`en`) | Judaism | Translation | Jewish Publication Society (1917) / Sefaria API | Public Domain | Published 1917; PD in US | 2026-12-29 |
| Gospels — Textus Receptus (`TR`) | Christianity | Original Text | Bolls.life API (`TR`) | Public Domain | Historical Greek text (1516–1894); verify Bolls.life API terms | 2026-12-29 |
| Gospels — World English Bible (`WEB`) | Christianity | Translation | eBible.org / Bolls.life API (`WEB`) | Public Domain | Explicitly dedicated to the public domain | 2026-12-29 |
