# Yusef Emuna Brands — Master Architecture & Action Plan

> **Status:** Active — Foundation complete (`99639fc`); `DivineRightly` Stage 2 cleanup + Track 1 UX overhaul (Direction C — Modern Codex Workbench) merged to `main` and deploying to production via Netlify.
> **Last updated:** 2026-12-31
> **Scope:** Four brands in one staged monorepo: `DivineRightly`, `Collective.Remembering`, `Emuna.Institute`, and `PanAfricaConnect`.

---

## Constraint Alignment Notes

1. **DivineRightly Stage 1 cap:** Stage 1 is strictly capped to **audit, stabilize, and deploy the existing Gemini Canvas prototype only** (archived untouched in `prototypes/divinerightly-canvas/DivineRIghlyCanvasPrototype`). No new features, no backend, and no accounts. Stabilization checklist recorded 2026-12-29:
   - Remove `en.sahih` (Sahih International) until a verified license is held; keep Pickthall (1930), Yusuf Ali (1934), JPS 1917, WEB, and Textus Receptus.
   - Rename "Daily Contemplation Oracle" to "Daily Contemplation" everywhere, including code identifiers where safe.
   - Keep Tailwind Play CDN and Google Fonts for the Stage 1 prototype deploy (logged as known debt to replace with self-hosted fonts and compiled CSS during cleanup).
   - Keep audio as streams from existing CDNs (`cdn.islamic.network`, `everyayah.com`) for Stage 1; verify terms before public launch.
   - Record Ge'ez/Amharic (Ethiopian Orthodox tradition) as a deliberate later stage, not a permanent exclusion.
   - Add **Yusef Emuna** attribution and `[PLACEHOLDER: contact email]` to the footer.
   - Spot-check `innerHTML` uses fed by API data and report any unescaped fields.
2. **Domains deferred:** `.remembering` and `.rightly` are **not valid ICANN top-level domains**. All Stage 1 sites launch on free `*.pages.dev` subdomains; buy nothing in Stage 1. Later candidates: `emuna.institute` and `.com` alternatives (`collectiveremembering.com`, `divinerightly.com`, `panafricaconnect.com`).
3. **Commerce disabled in Stage 1:** Placeholder `<CommerceSlot enabled={false} />` component only. No Stripe or Lemon Squeezy accounts in Stage 1, and when payments are ever turned on, all riba-based financing/BNPL options (Klarna, Afterpay, Affirm, Sezzle, etc.) remain permanently disabled.
4. **Scripture licensing (all stages):** Public-domain or verifiably licensed translations, tafsir, and audio only. Every text/source license must be logged in `DECISIONS.md` with no exceptions.
5. **Future AI teacher (Stage 3 only):** Must cite sources for every answer, state its limits, and direct users to qualified scholars. It never issues fatwa or poses as an authority.
6. **Assets & founder attribution:** Selected logos and photos will be uploaded directly into the repo—do **not** connect Google Drive. Use the name **Yusef Emuna** on all four sites; contact email is `[PLACEHOLDER: contact email]` until domains exist.

---

## 1. Architecture

### Monorepo vs. Separate Repos
**Decision: Single monorepo (`yusef-brands`) using `pnpm` workspaces.**

- One repo, one `AGENTS.md`, one design-token package, one content-schema package, and one git history to maintain.
- Each brand lives in its own isolated `apps/<brand>/` folder with its own build command and deployment target, so changing one brand never rebuilds or breaks the other three.
- Shared primitives live in `packages/` so improvements happen once.

### Stack Recommendation & Scorecard

Scores are out of 5 (`5` = strongest fit for your constraints):

| Criterion | **Astro + React Islands** | **Next.js (App Router)** | **Vite + React SPA** |
| :--- | :---: | :---: | :---: |
| **Speed (slow connections)** | **5** (zero JS by default) | 3 (hydration overhead) | 3 (larger initial bundle) |
| **Low maintenance (months untouched)** | **5** (static HTML output) | 3 (frequent major churn) | 4 (minimal moving parts) |
| **Easy content editing (MD/MDX)** | **5** (built-in Content Collections + Zod) | 3 (extra libraries needed) | 2 (no native MD pipeline) |
| **Free / cheap hosting** | **5** (static on Cloudflare Pages / Netlify) | 3 (SSR hits free-tier caps) | **5** (static SPA anywhere) |
| **DivineRightly's future tool** | 4 (React islands for study UI) | **5** (full-stack SSR/API) | **5** (direct Canvas port + Capacitor mobile) |

**Decision:**
- **Editorial brands (`collective-remembering`, `emuna-institute`, `panafricaconnect`):** **Astro 5** with TypeScript, Tailwind CSS v4, and built-in Content Collections (Markdown/MDX).
- **`DivineRightly`:** Keep the existing Gemini Canvas prototype stabilized with minimal changes (React/TypeScript/Vite or Astro shell + React core — confirmed during Canvas audit). Later stages can wrap it into iOS/Android via **Capacitor** without a rebuild.

### Hosting Strategy
- **Existing portfolio stays on Netlify** (untouched, free tier stays clean).
- **Four new brand sites on Cloudflare Pages** (free tier): unlimited static bandwidth, 500 builds/month with path-filtered triggers, free automatic SSL, preview URLs per branch/PR, and free `*.pages.dev` subdomains for Stage 1. Future Stage 2/3 path includes Cloudflare R2 for zero-egress audio hosting.

---

## 2. Design System

### Shared Family, Distinct Voices
All four sites consume `packages/design-system/` (`tokens.css` + Tailwind theme presets):
- **Shared rhythm:** 8-point spacing scale (`4px` base), fluid `clamp()` modular type scale, `62–68ch` reading measure, WCAG AA contrast (`>= 4.5:1` body, `>= 3:1` headings/UI), focus-visible outlines, reduced-motion respect, and **logical CSS properties** (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`) for native RTL readiness.
- **Per-brand theme files (`theme-<brand>.css`):**

| Brand | Visual Character | Palette Direction *(placeholders until assets reviewed)* | Primary Fonts (Free / SIL OFL) |
| :--- | :--- | :--- | :--- |
| **Collective.Remembering** | Cinematic, archival, soulful | Deep charcoal or warm bone ground, rich earth/sepia neutrals, muted terracotta/ochre accent | `Cormorant Garamond` (display), `DM Sans` (body) |
| **DivineRightly** | Quiet, precise, contemplative | Warm parchment/alabaster ground, deep ink slate, muted olive/sage accent, antique brass highlight | `Newsreader` (serif), `Inter` (UI) + script fonts below |
| **Emuna.Institute** | Reverent, rigorous, wonder-filled | Crisp ivory paper, midnight navy/ink, calm cerulean or slate-teal accent, subtle gold rule | `Fraunces` or `Newsreader` (display), `Inter` (body), `IBM Plex Mono` (citations) |
| **PanAfricaConnect** | Dignified, practical, bridge-building | Warm sand/linen ground, deep espresso/obsidian ink, forest green & warm ochre/indigo accents | `Plus Jakarta Sans` (headings & UI), `Source Serif 4` (long reads) |

### Script-Specific Fonts (Free, Self-Hosted, OFL)
Self-hosted via WOFF2 / `@fontsource`:
- **Arabic (RTL, Quranic tashkeel):** `Scheherazade New` or `Amiri`; `IBM Plex Sans Arabic` for UI.
- **Hebrew (RTL, niqqud/cantillation):** `Frank Ruhl Libre` or `SBL Hebrew` / `Ezra SIL`.
- **Koine Greek (LTR, polytonic):** `Gentium Plus` or `Cardo`.
- **Amharic / Ge'ez (LTR, Ethiopic):** `Noto Serif Ethiopic` or `Abyssinica SIL`.

### Imagery & Assets
- You will upload selected logo and photo files directly into the repository. **Do not connect Google Drive.**
- Use existing logos for `Emuna.Institute`, `DivineRightly`, and `PanAfricaConnect`; pair your photo icon with a clean wordmark for `Collective.Remembering`.
- Optimize uploaded photos into AVIF/WebP with responsive `srcset` and explicit `width`/`height`.
- Screen every image manually against alcohol, tobacco, gambling, and riba imagery.

---

## 3. Content Model

All editable prose lives in Markdown/MDX inside each app's `src/content/`, validated at build time with **Zod schemas** (`packages/content-schemas/`). Stage 2 content units are defined now so adding them later requires zero migration.

### Editing Workflow
- **Stage 1:** Edit `.md`/`.mdx` directly in GitHub's web editor or Antigravity ($0, zero extra services, full version history).
- **Stage 2 (optional):** Add Pages CMS or Keystatic (free, Git-backed visual editors) with identical content files and no migration.

### Shared Base Schema (all posts/notes/essays)
```yaml
title: string
slug: string
summary: string
status: "draft" | "coming-soon" | "published"
publishedAt: YYYY-MM-DD (optional)
updatedAt: YYYY-MM-DD (optional)
tags: string[]
lang: "en" | "ar" | "he" | "el" | "am" | "fr" # defaults to "en"
dir: "ltr" | "rtl" # defaults to "ltr"
```

### Brand-Specific Future Content Units

1. **Collective.Remembering — Project / Story (`projects/*.mdx`)**
   ```yaml
   title, slug, status, publishedAt
   location: string
   year: number
   medium: ("photography" | "film" | "reels" | "commercial-art" | "archive")[]
   clientOrSubject: string (optional)
   coverImage: { src, alt, credit }
   gallery: [{ src, alt, caption }]
   storyRole: string
   featured: boolean
   ```

2. **DivineRightly — Scripture & Study Data (`src/data/` JSON/SQLite later; MDX for lessons)**
   - **Rule:** Every translation, tafsir, and audio item must be public-domain or verifiably licensed, with its license source logged in `DECISIONS.md`.
   - **Verse record schema:**
     ```yaml
     id: "quran:2:255"
     tradition: "quran" | "torah" | "gospel"
     language: "ar" | "he" | "el" | "gez"
     originalText: string
     transliteration: string
     translations: [{ source, license, licenseUrl, text }]
     words: [{ index, token, lemma, root, morphology, gloss, symbolNote }]
     audio: { recitationUrl, translationUrl, license, wordTimingsMs[] }
     crossRefs: string[]
     exegesisIds: string[]
     ```
   - **Lesson / Guide (`lessons/*.mdx`):** `title, slug, status, track ("arabic" | "hebrew" | "greek" | "geez"), level, estimatedMinutes, prerequisites[]`.

3. **Emuna.Institute — Proof (`proofs/*.mdx`)**
   ```yaml
   title, slug, status, publishedAt
   scriptureConcept: string
   traditionSource: string
   scientificDomain: ("cosmology" | "biology" | "physics" | "history" | "psychology" | "other")
   claimSummary: string
   evidenceLevel: "established" | "emerging" | "philosophical"
   sources: [{ title, author, year, url, type: "scripture" | "peer-reviewed" | "commentary" }]
   reflection: string
   ```

4. **PanAfricaConnect — Nation / People Profile (`profiles/*.mdx`)**
   ```yaml
   title, slug, status, publishedAt
   region: "north" | "west" | "east" | "central" | "southern" | "diaspora"
   countryOrPeople: string
   languages: string[]
   culturalEtiquette: string[]
   economicOpportunities: string[] # screened for Islamic values
   travelAndRelocation: string[]
   sources: [{ title, url }]
   translationStatus: { en: "complete", fr: "planned", ar: "planned" }
   ```

---

## 4. Coding Logic

### Folder Structure
```text
yusef-brands/
├── AGENTS.md                  # Repo-wide rules, constraints, and AI/scripture guardrails
├── BRIEF.md                   # Original project brief
├── PLAN.md                    # This approved plan (living doc)
├── DECISIONS.md               # Decisions + scripture/media license log
├── package.json               # pnpm workspace scripts
├── pnpm-workspace.yaml
├── packages/
│   ├── design-system/         # Shared tokens, RTL utilities, typography, per-brand themes
│   ├── ui/                    # Shared primitives + disabled CommerceSlot placeholder
│   ├── content-schemas/       # Shared Zod frontmatter & scripture data schemas
│   └── commerce/              # Placeholder types/flags only (disabled; no provider SDKs in Stage 1)
└── apps/
    ├── collective-remembering/# Build order 1 (first quiet-presence site to prove the system)
    ├── divinerightly/         # Build order 2 (audit, stabilize, deploy existing Canvas prototype only)
    ├── emuna-institute/       # Build order 3 (quiet presence + proof schema)
    └── panafricaconnect/      # Build order 4 (English Stage 1, i18n-ready)
```

### Conventions
- **Component naming:** `PascalCase.astro` / `PascalCase.tsx`, one responsibility per component.
- **Separation of concerns:** `src/content/` & `src/data/` hold copy and structured data; `src/components/` holds pure UI; `src/layouts/` holds page frames; `src/pages/` wires routes.
- **Styling:** Tailwind CSS v4 consuming CSS custom properties from `packages/design-system/` with logical CSS properties throughout (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`).
- **Attribution & Contact:** Founder name **Yusef Emuna** appears on all four sites. Contact email renders as `[PLACEHOLDER: contact email]` until domains exist.
- **Commerce slot:** Placeholder component only (`<CommerceSlot enabled={false} />`). No payment SDKs, API keys, or Stripe/Lemon Squeezy accounts in Stage 1.
- **Git workflow & commits:** Short-lived branches off `main`; conventional scoped commits (`feat(collective-remembering): ...`, `chore(design-system): ...`). No sweeping edits across multiple brands without approval.
- **Build & verify commands:** `pnpm dev --filter <app>`, `pnpm build --filter <app>`, `pnpm check`.

### Planned `AGENTS.md` Rules File (repo root)
Will capture verbatim:
- The 7 critical constraints from `BRIEF.md` (plan first, Islamic values screen including no riba/BNPL, honesty over hype & `[PLACEHOLDER: ...]`, lean $0-first budget, low maintenance, privacy-first/cookieless, small reviewable steps).
- Copy tone rules (warm, intimate, direct; no corporate filler, no hype, no exclamation marks).
- Founder name (`Yusef Emuna`) and placeholder contact email rule.
- Scripture content rule: public-domain or verifiably licensed translations, tafsir, and audio only; log every license in `DECISIONS.md`; no exceptions.
- Future AI teacher rule: must cite sources for every answer, state its limits, direct users to qualified scholars, and never issue fatwa or pose as an authority.
- Commerce rule: disabled placeholder only in Stage 1; no Stripe/Lemon Squeezy accounts; zero riba/BNPL ever.
- Do not connect Google Drive; assets come from repo uploads.
- Logical CSS properties requirement for RTL readiness.

---

## 5. Staged Roadmap

| Stage | Scope & Deliverables | Rough Effort (Your Review/Input Hours) | Trigger to Advance |
| :--- | :--- | :---: | :--- |
| **Stage 1: Foundation + Quiet Presence + DivineRightly Cap** | **1.** Monorepo foundation only (structure, `AGENTS.md`, design tokens, Zod schemas, disabled `CommerceSlot` placeholder) — verified before any brand pages.<br>**2.** `Collective.Remembering` quiet-presence site (proves the system).<br>**3.** `DivineRightly` capped stabilization: audit, stabilize, and deploy existing Gemini Canvas prototype only (no new features, no backend, no accounts; report back if stabilization exceeds a small effort).<br>**4.** `Emuna.Institute` and `PanAfricaConnect` quiet-presence sites on `*.pages.dev`. | **8–14 hrs total** | All 4 sites live on `*.pages.dev`, accessible, fast, mobile-verified, and low-maintenance. |
| **Stage 2: Depth, Content & First Income** | First verified Proofs, documentary Project stories, Nation profiles, founding Journal posts. Optional Git-backed visual editor (Pages CMS / Keystatic). Privacy-first newsletter (Buttondown free tier). PanAfricaConnect i18n routing. Purchase domains (`emuna.institute` + `.com` alternatives). Create payment account (Stripe or Lemon Squeezy, BNPL disabled) only when ready to sell/accept donations. Cloudflare R2 audio storage with licensed texts logged in `DECISIONS.md`. | **20–40 hrs** (ongoing, brand by brand) | Real audience engagement, verified content licenses logged, and spare capacity. |
| **Stage 3: Full Platform (Only When You Say So)** | `DivineRightly`: expanded licensed Quran/Torah/Gospel coverage, live word-by-word audio sync & morphology, Hadith/Tafsir/Tanakh/Talmud exegesis, language courses, user accounts + saved notes + moderated comments, semantic search, source-citing AI teacher (never issues fatwa, directs to qualified scholars), Capacitor mobile builds. | **100+ hrs** (phased releases) | Validated demand, funded/budgeted API & moderation costs, and license review complete. |

---

## 6. Order of Work

1. **Monorepo foundation (completed `99639fc`):** workspace config, `AGENTS.md`, `packages/design-system`, `packages/content-schemas`, disabled `CommerceSlot` placeholder in `packages/ui` & `packages/commerce`.
2. **`DivineRightly` (capped Stage 1 stabilization — moved first on 2026-12-29 evening):** audit, stabilize, verify scripture accuracy, and deploy existing Gemini Canvas prototype only (static deploy from `apps/divinerightly` via Netlify).
3. **`Collective.Remembering`:** first editorial quiet-presence site to prove the Astro + design-system + Content Collections flow.
4. **`Emuna.Institute`:** quiet presence with uploaded logo and scaffolded `proofs/` schema.
5. **`PanAfricaConnect`:** quiet presence in English with uploaded logo, i18n-ready URL structure, and scaffolded `profiles/` schema.

**Where parallel agent work is safe:** Independent content/media work inside separate `apps/<brand>/` folders once shared `packages/` are locked.
**Where parallel work is NOT safe:** Concurrent edits to `packages/*` or `pnpm-lock.yaml`, or modifying `DivineRightly` seed/data modules concurrently.

---

## 7. Costs

### Stage 1 Target: **$0 / month** (nothing purchased in Stage 1)

| Item | Provider | Cost | Free Alternative / Notes |
| :--- | :--- | :--- | :--- |
| Hosting (4 new sites) | Netlify / Cloudflare Pages (free tiers) | **$0/mo** | `DivineRightly` Stage 1 deploys from GitHub to Netlify (static `apps/divinerightly`); Cloudflare Pages (`*.pages.dev`, unlimited bandwidth) planned for the remaining sites unless consolidated. Existing portfolio stays untouched on Netlify ($0/mo). |
| Code hosting & CI | GitHub (free) | **$0/mo** | Already connected. |
| Fonts (Latin + AR/HE/EL/Ge'ez) | SIL OFL self-hosted | **$0** | Zero licensing fees (Google Fonts retained as temporary debt on `DivineRightly` Stage 1 prototype). |
| Analytics (Stage 1) | None | **$0/mo** | Optional Cloudflare Web Analytics later (cookieless, free). |
| Payments (Stage 1) | None (placeholder only) | **$0/mo** | No Stripe or Lemon Squeezy accounts in Stage 1. |
| Domains (Stage 2, deferred) | Cloudflare Registrar (at-cost) | **~$10–$30/yr per domain** | Deferred. Later candidates: `emuna.institute` (~$20–$30/yr) + `.com` alternatives (~$10–$12/yr each). Buy nothing now. |
| Email list / R2 / Auth (Stage 2–3) | Buttondown / R2 / Firebase | **$0/mo** within free tiers | Activated only in Stage 2/3 when explicitly requested. |
| Native app stores (Stage 3) | Apple / Google | Apple **$99/yr**, Google **$25 one-time** | Only when ready; PWA is **$0**. |

---

## 8. Risks and Open Questions

### Key Risks
1. **DivineRightly external API & audio dependency:** Non-seeded chapters rely on third-party APIs (`alquran.cloud`, `quran.com`, `sefaria.org`, `bolls.life`) and reciter MP3 CDNs (`cdn.islamic.network`, `everyayah.com`). Stage 1 mitigates outages with 8-second timeouts and graceful offline notices/seeds; public launch requires verifying third-party terms logged in `DECISIONS.md`.
2. **Scripture, tafsir & audio licensing:** Enforced by strict policy—public-domain or verifiably licensed only, logged in `DECISIONS.md` before bundling.
3. **AI teacher authority/hallucination risk (Stage 3):** Mitigated by mandatory source citations, explicit limitation statements, referral to qualified scholars, and a hard prohibition on issuing fatwa.
4. **Asset readiness:** Logo/photo quality and dimensions depend on the files you upload to the repo.

### Open Decisions
- **Hosting consolidation:** Keep remaining brands (`Collective.Remembering`, `Emuna.Institute`, `PanAfricaConnect`) on Cloudflare Pages (`*.pages.dev`) or consolidate all four on Netlify alongside `DivineRightly`.
- **`DivineRightly` palette reconciliation (Resolved 2026-12-31):** Direction C — Modern Codex Workbench locked in (`DECISIONS.md`): archival crimson primary (`#9E2A2B` light / `#DF6B6D` dark), muted olive quiet support (`#4C5D49` light / `#8CA087` dark), parchment canvas, self-hosted SIL OFL fonts.
- **Domains (deferred):** Buy nothing in Stage 1; decide later between `emuna.institute` and `.com` alternatives (`collectiveremembering.com`, `divinerightly.com`, `panafricaconnect.com`).
- **Pending inputs for `Collective.Remembering`:** Selected repository-uploaded photos (no Google Drive), one-line essence statement, and Stage 1 offerings/focus areas list.

---

## 9. Verification

Before any site (or foundation) is marked "done":
1. **Build & Schema Check:** `pnpm check` and `pnpm build` pass with zero TypeScript, Astro, or Zod errors.
2. **Performance Budget:** Editorial sites: initial JS `< 50 KB` gzipped, initial page weight `< 500 KB` (excluding lazy gallery plates), LCP `< 2.0 s` on simulated 4G, CLS `< 0.05`. `DivineRightly` shell: compiled Tailwind v4 (`~8.6 KB` gzipped CSS) + self-hosted SIL OFL WOFF2 fonts (`0` external CDN dependencies).
3. **Accessibility & RTL Check:** WCAG AA contrast, keyboard navigation, visible focus states, semantic landmarks, `alt` text, and verified `dir="rtl"` / diacritic glyph rendering.
4. **Automated Audits:** Lighthouse `>= 95` (Performance, Accessibility, Best Practices, SEO) on mobile and desktop.
5. **Browser-Agent Screenshot Walkthroughs:** Mobile (`390px`), tablet (`768px`), and desktop (`1440px`) visually inspected.
6. **Values, Honesty & Licensing Gate:** Confirm zero riba/alcohol/tobacco/gambling content, no unverified claims, `[PLACEHOLDER: ...]` clearly marked, founder attributed as **Yusef Emuna**, every displayed seed verse verified word-for-word, and every scripture/tafsir/audio license logged in `DECISIONS.md`.

---

## 10. Track 2 — Word-Corpus & Audio Timestamp Build Plan (`DivineRightly`, Approved)

> **Status:** **Approved** on branch `track2-fortify` (zero ShareAlike policy: MorphGNT and Perseus CC BY-SA XML rejected; Lane restricted to 1863–1893 Public Domain text only; STEPBible `TAGNT` + Abbott-Smith PD + Strong's CC0 + Open Scriptures BDB/OSHB + `cpfair/quran-align` approved). **Phase 2A foundation complete** (schemas, provenance gate, Greek `'εν'` fix, lazy `MorphStore`); **zero corpus data imported yet**.

### Audited Baseline (as of `main` @ `076ea6c`)
| Language | Current Curated Depth | Entry Schema | Gaps Identified |
| :--- | :--- | :--- | :--- |
| **Arabic (`ar`)** | **190 roots** (`Sanctuary.ARABIC_ROOTS`) + 28 letters + heuristic analyzer | 7-field rich structure (`literal`, `assoc[]`, `core`, `field`, `wazn`, `related`, `note`) | Entries lack machine-readable `provenance` citations; covers ~190 high-value roots (~12% of ~1,642 Quranic roots). |
| **Hebrew (`he`)** | **0 curated lexicon entries** (`analyzeHebrewWord` heuristic prefix/suffix stripper + 22 letters + Genesis `1:1–5` seed glosses) | Shallow fallback (`t`, `tr`, `g`, `root`, `pos`, `etym`) | Complete parity gap vs. Arabic — no BDB/OSHB root meanings, semantic fields, binyan/stem parsing, or cognates. |
| **Koine Greek (`el`)** | **31 keys** (`Sanctuary.GREEK_LEXICON`, John `1:1–5`; duplicate `'εν'` / `'h:εν'` collision fixed in Phase 2A) + 25 letters | Shallow 5-field (`tr`, `g`, `root`, `pos`, `etym`) | Covers only 5 verses; lacks `literal`, `assoc[]`, `core`, `field`, `related`, `note`, and provenance. |
| **Word Audio Timestamps** | **0 real timing files** | Proportional heuristic (`"Estimated sync"` badge) | No real per-word `start_ms`/`end_ms` timestamps yet for Arabic, Hebrew, or Greek. |

### Unified Provenance-Backed Entry Schema (Zero Invented Data)
All Track 2 entries across Arabic, Hebrew, and Greek share one Zod-validated JSON schema in `packages/content-schemas/src/corpus.ts` matching Arabic's rich study depth, plus mandatory source traceability:
```json
{
  "id": "he:H1254",
  "script": "he",
  "key": "ברא",
  "lemma": "בָּרָא",
  "transliteration": "bārāʾ",
  "pos": "Verb · Qal",
  "pattern": "Qal (binyan) / wazn / tense-voice-mood",
  "literal": "Shape, fashion, create out of nothing (exclusively divine activity in Qal)",
  "core": "Create, bring into being",
  "assoc": ["creation", "shaping", "divine origin"],
  "field": "Creation & Origin",
  "related": ["בְּרִיאָה (created thing)"],
  "note": "Optional contextual/symbolic note strictly grounded in cited lexical source, or null.",
  "provenance": [
    {
      "sourceId": "openscriptures-bdb",
      "entryRef": "BDB H1254",
      "license": "CC BY 4.0",
      "url": "https://github.com/openscriptures/HebrewLexicon"
    }
  ]
}
```
- **Hard provenance gate:** Every entry MUST include at least one `provenance` object whose `sourceId` matches the approved registry in `DECISIONS.md` and `packages/content-schemas/src/corpus.ts`. Both `pnpm check` and `pnpm build` fail hard on any unlogged or rejected source (`apps/divinerightly/scripts/verify-corpus.mjs`). Any optional `note` not directly supported by the cited lexicon is left `null` rather than invented.
- **Diacritic-aware key disambiguation:** Fixed Greek rough/smooth breathing collision (`Ἐν` `G1722` vs. `ἕν` `G1520`) in `analyzeGreekWord` via breathing-aware lookup (`'h:' + key`) before stripping diacritics; Phase 2B+ chunks key entries by lemmatized IDs.

### Lazy-Loaded Static Chunking Architecture (Preserving `< 500 KB` Initial Budget)
No corpus tables are inlined into `index.html`. All Track 2 datasets are built by deterministic offline ETL scripts (`apps/divinerightly/scripts/corpus/`) into static, immutable JSON chunks under `apps/divinerightly/public/data/`, indexed by `public/data/manifest.json` (zero 404 requests for unpopulated chunks) and fetched on demand by `Sanctuary.MorphStore`:
- **Lexicon chunks by tradition & initial letter:**
  - `public/data/lexicon/ar/<letter>.json` (28 chunks, Public Domain 1863–1893 Lane text only — **zero ShareAlike**)
  - `public/data/lexicon/he/<letter>.json` (22 chunks from Open Scriptures BDB + STEPBible `TBESH`, CC BY 4.0)
  - `public/data/lexicon/el/<letter>.json` (24 chunks from Abbott-Smith PD + Strong's CC0 + STEPBible `TBESG` CC BY 4.0)
- **Chapter morphology index chunks (loaded when opening a chapter):**
  - `public/data/morph/{ar,he,el}/<book-or-surah>.json` — compact token-to-lemma + grammatical parsing maps (`OSHB` for Torah, `STEPBible TAGNT` for TR Gospels, verified source for Quran).
- **Audio word-timestamp chunks (loaded only when recitation plays):**
  - `public/data/timestamps/ar/<reciter>/<surah>.json` (~2–12 KB gzipped per surah from `cpfair/quran-align`, CC BY 4.0). When loaded, the audio bar honestly switches from `"Estimated sync"` to `"Word-synced"`; if unavailable for a reciter/tradition, it stays `"Estimated sync"`.
- **Runtime behavior:** In-memory `Map` + in-flight deduplication in `Sanctuary.MorphStore`; `17/17` verified offline seed verses remain untouched and self-contained offline.

### Phased Build Order & Coverage Milestones
1. **Phase 2A — Pipeline, Schema & Bug Fix (Complete on `track2-fortify`):**
   - Added Zod corpus/provenance schemas in `packages/content-schemas/src/corpus.ts` and wired `apps/divinerightly/scripts/verify-corpus.mjs` into `pnpm check` & `pnpm build` (fails hard on unlogged/rejected sources).
   - Fixed the duplicate Greek `'εν'` collision (`Ἐν` `G1722` vs. `ἕν` `G1520`) and added the lazy `Sanctuary.MorphStore` loader backed by `public/data/manifest.json`.
2. **Phase 2B — Milestone 1: Cross-Tradition Parity (`~200` high-frequency roots/lemmas per language):**
   - **Hebrew (`0 → 200` highest-frequency Torah roots/lemmas):** Extracted from Open Scriptures `HebrewLexicon` (BDB, CC BY 4.0) + `morphhb` (OSHB, CC BY 4.0) + STEPBible `TBESH` (CC BY 4.0) → covers **~70%+ of running Torah words** and matches Arabic's 190-root depth.
   - **Koine Greek (`31 → 200` highest-frequency Gospel lemmas):** Extracted from `translatable-exegetical-tools/Abbott-Smith` (`abbott-smith.tei.xml`, PD) + `strongs-dictionary-xml` (CC0) + STEPBible `TAGNT` (CC BY 4.0, matched to Textus Receptus) → covers **~75%+ of running Gospel words** and matches Arabic's 190-root depth.
   - **Arabic (`190` existing roots audited & provenance-tagged):** Map each existing root to verified **Public Domain 1863–1893 Lane's Lexicon** references (`lane-1863-pd`, zero Perseus XML). Keep Quranic Arabic Corpus v0.4 out of ETL until `to-verify` is resolved.
3. **Phase 2C — Milestone 2: High-Frequency Depth (`500` roots/lemmas per language) + Quran Word Timestamps:**
   - Expand Arabic, Hebrew, and Koine Greek to the top **500** frequency-ranked roots/lemmas (~85–90% running scriptural token coverage) across lazy per-letter chunks.
   - Ship `cpfair/quran-align` (CC BY 4.0) per-surah word timing JSONs for supported reciters (switching `"Estimated sync"` → `"Word-synced"`), keeping reciter MP3 licensing explicitly tracked in `DECISIONS.md`.
4. **Phase 2D — Milestone 3: Full Scriptural Coverage & Multi-Tradition Forced Alignment:**
   - Full lemma coverage via letter chunks: ~1,642 Quranic roots (Arabic), ~5,500–8,600 BDB/OSHB Hebrew lemmas, ~5,726 Abbott-Smith Greek NT lemmas (`0 KB` added to initial page load).
   - Build-time **Montreal Forced Aligner (`MIT`)** pipeline for verified/PD Hebrew, Greek, and additional Arabic reciter audio.

---

## Summary & Single Next Step

**Current state (2026-12-31):**
- **Monorepo foundation** complete (`99639fc`).
- **`DivineRightly` production (`origin/main` @ `076ea6c`):** Stage 2 cleanup, Track 1 UX overhaul, layering fix, Yusuf Ali default & contact email, Daily Contemplation label, `17/17` seed verification + `49:13` Easter egg with hidden founder-intention slot.
- **Hosting transition:** Netlify production deploys remain paused (credits exhausted until Jan 16; published Netlify site stays live untouched as fallback). Owner is connecting **Cloudflare Pages** (Option A, GitHub `yusef-emuna/yusef-brands`, branch `main`, build `pnpm --filter @yusef-brands/divinerightly build`, publish `apps/divinerightly/dist`); live `*.pages.dev` verification pending URL.
- **Branch `track2-fortify`:** Approved Track 2 license policy (zero ShareAlike) logged in `DECISIONS.md`; **Phase 2A foundation complete** (Zod provenance schemas, `pnpm check`/`build` provenance gate, Greek `'εν'` fix, lazy `MorphStore` loader) with **zero corpus data imported yet**.
- **Integrity:** `17/17` verified offline seed verses (`SEED_DATA` SHA-256 `e4cb544420b3dbd3ee9776bb425d336d26ebb75a978c1bcfeda2e4e3fb2973fb`), `0` external CDNs, `$0/mo`.

**Exact next steps:**
1. **Verify live Cloudflare `*.pages.dev` URL** once owner finishes Dashboard Option A setup.
2. **Phase 2B (Cross-Tradition Parity on `track2-fortify`):** Write deterministic ETL scripts to import top-200 Hebrew Torah roots/lemmas (OSHB + BDB + STEPBible `TBESH`) and top-200 Koine Greek Gospel lemmas (Abbott-Smith PD + Strong's CC0 + STEPBible `TAGNT`) into lazy-loaded `public/data/` chunks, and provenance-tag Arabic roots against PD 1863–1893 Lane's Lexicon.
3. **Quiet-presence editorial build (`Collective.Remembering`)** whenever ready, pending owner's selected repo-uploaded photos, one-line essence statement, and Stage 1 offerings/focus areas.


