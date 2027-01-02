# Yusef Emuna Brands — Master Architecture & Action Plan

> **Status:** Active — Foundation complete (`99639fc`); `DivineRightly` Stage 2 cleanup, Track 1 UX overhaul, and **Track 2 (`track2-fortify`, Phases 2A–2D, Fortification, HadeethEnc) merged to `main` (`3609ad2`)**; production hosted on **Cloudflare Pages** (`https://divinerightly.pages.dev/`), Netlify paused fallback until Jan 16.
> **Last updated:** 2027-01-01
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
| Hosting (4 new sites) | Cloudflare Pages / Netlify (free tiers) | **$0/mo** | `DivineRightly` production is live on **Cloudflare Pages** (`https://divinerightly.pages.dev/`, connected to `main`); published **Netlify** site stays live untouched as paused fallback (credits exhausted until Jan 16). Remaining sites planned for Cloudflare Pages (`*.pages.dev`, unlimited bandwidth) unless consolidated. Existing portfolio stays untouched on Netlify ($0/mo). |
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

## 10. Track 2 — Word-Corpus & Audio Timestamp Build Plan (`DivineRightly`, Merged)

> **Status:** **Merged to `main` (`3609ad2`)** — Phases 2A–2D, Fortification Pass, and `HadeethEnc.com` import complete (zero ShareAlike policy: MorphGNT and Perseus CC BY-SA XML rejected; Lane restricted to 1863–1893 Public Domain text only; STEPBible `TAGNT`/`TBESG`/`TBESH` + Abbott-Smith PD + Strong's CC0 + Open Scriptures BDB/OSHB + `cpfair/quran-align` + `HadeethEnc.com` approved). Arabic Lane expansion stays honestly deferred pending clean machine-readable PD 1863–1893 text.

### Audited Coverage Progress (`main` after Phase 2D merge `3609ad2`)
| Language | Current Curated Depth | Entry Schema | Running Text Coverage |
| :--- | :--- | :--- | :--- |
| **Arabic (`ar`)** | **190 roots** (`Sanctuary.ARABIC_ROOTS`) + 28 letters + heuristic analyzer | 7-field rich structure (`literal`, `assoc[]`, `core`, `field`, `wazn`, `related`, `note`) | Unchanged (awaits clean machine-readable PD 1863–1893 Lane text/citations; never invent citations). |
| **Hebrew (`he`)** | **8,723 lemmas** (`8,640` attested + `83` unattested; `public/data/lexicon/he/<letter>.json`, `22` letter chunks `א..ת` + `index.json`, `1,315.6 KB` gz total, `44,655` surface forms) | Unified provenance-backed schema (`openscriptures-bdb`, `stepbible-tbesh`, `openscriptures-morphhb`, all CC BY 4.0) | **98.05%** full Tanakh (`300,808 / 306,785` tokens across 39 books); **97.82%** Torah (`78,305 / 80,052`). |
| **Koine Greek (`el`)** | **5,856 lemmas** (`5,629` Strong's + `227` standalone Abbott-Smith; `public/data/lexicon/el/<letter>.json`, `24` letter chunks `α..ω` + `index.json`, `876.9 KB` gz total, `20,435` breathing-aware surface forms) | Unified provenance-backed schema (`abbott-smith-1922-pd`, `strongs-greek-1890-cc0`, `stepbible-tbesg`, `stepbible-tagnt`) | **100.00%** full NT TR (`137,193 / 137,193` tokens across 27 books); **100.00%** Gospels TR (`64,680 / 64,680`). |
| **Word Audio Timestamps** | **456 Quran timing JSONs** (`4` clean reciters × `114` surahs, `1,960.8 KB` gz; `ar.abdurrahmaansudais` excluded) | `cpfair/quran-align` (`CC BY 4.0`) — flips badge to `"Word-synced"` when loaded; HE/EL/Sudais stay `"Estimated sync"` | MFA feasibility logged in `DECISIONS.md` (research only — not built). |

### Unified Provenance-Backed Entry Schema (Zero Invented Data)
All Track 2 entries across Arabic, Hebrew, and Greek share one Zod-validated JSON schema in `packages/content-schemas/src/corpus.ts` matching Arabic's rich study depth, plus mandatory source traceability:
```json
{
  "id": "he:H559",
  "script": "he",
  "key": "אמר",
  "lemma": "אָמַר",
  "transliteration": "ʼâmar",
  "pos": "Verb",
  "pattern": "Qal / Niphal / Hiphil / Hithpael",
  "literal": "Qal Say; Say in the heart (= think); Promise",
  "core": "to say",
  "assoc": ["say", "utter", "Say in the heart", "Promise"],
  "field": null,
  "related": [],
  "note": "Etymology: a primitive root",
  "rank": 8,
  "occurrences": 1373,
  "provenance": [
    {
      "sourceId": "openscriptures-bdb",
      "entryRef": "BDB a.ea.aa · Strong's H559",
      "license": "CC BY 4.0",
      "url": "https://github.com/openscriptures/HebrewLexicon"
    }
  ]
}
```
- **Hard provenance gate:** Every entry MUST include at least one `provenance` object whose `sourceId` matches the approved registry in `DECISIONS.md` and `packages/content-schemas/src/corpus.ts`. Both `pnpm check` and `pnpm build` fail hard on any unlogged or rejected source (`apps/divinerightly/scripts/verify-corpus.mjs`). Any optional field (`pattern`, `field`, `note`, `related`) not directly supported by the cited lexicon is left `null` / `[]` rather than invented.
- **Diacritic-aware key disambiguation:** Fixed Greek rough/smooth breathing collision (`Ἐν` `G1722` vs. `ἕν` `G1520`) in both `analyzeGreekWord` and `public/data/lexicon/el/index.json` (`"εν"` → `el:G1722`, `"h:εν"` → `el:G1520`).

### Lazy-Loaded Static Chunking Architecture (Preserving `< 500 KB` Initial Budget)
No corpus tables are inlined into `index.html`. All Track 2 datasets are built by deterministic offline ETL scripts (`apps/divinerightly/scripts/corpus/build-all.mjs`, `build-hebrew.mjs`, `build-greek.mjs`, `sources.mjs`) into static, byte-reproducible JSON chunks under `apps/divinerightly/public/data/`, indexed by `public/data/manifest.json` (zero 404 requests for unpopulated chunks) and fetched on demand by `Sanctuary.MorphStore`:
- **Lexicon chunks by tradition & initial letter (zero fetched on initial Quran load):**
  - `public/data/lexicon/he/index.json` (`211.0 KB` gz) + `he/<letter>.json` (`22` chunks `א..ת`, `2.4–132.0 KB` gz)
  - `public/data/lexicon/el/index.json` (`99.7 KB` gz) + `el/<letter>.json` (`24` chunks `α..ω`, `2.3–122.4 KB` gz)
  - `public/data/lexicon/ar/<letter>.json` (deferred — all clean digital Lane texts checked trace to Perseus `CC BY-SA 3.0/4.0`, and PD Archive.org scans have unusable 3-column mixed-script OCR; see `DECISIONS.md`)
- **Hadith collections (loaded when opening Library → Hadith):**
  - `public/data/hadith/collections.json` (`19.0 KB` raw; 9 verbatim `HadeethEnc.com` cards + 1 hidden/flagged `Riyad as-Salihin 222`)
- **Chapter morphology index chunks (future optional optimization):**
  - `public/data/morph/{ar,he,el}/<book-or-surah>.json`
- **Audio word-timestamp chunks (loaded only when recitation plays):**
  - `public/data/timestamps/ar/<reciter>/<surah>.json` (`456` chunks: 4 clean reciters × 114 surahs from `cpfair/quran-align`, CC BY 4.0; `ar.abdurrahmaansudais` excluded due to upstream crash trace). When loaded, `#audioSyncBadge` honestly switches from `"Estimated sync"` to `"Word-synced"`; if unavailable for a reciter/tradition, it stays `"Estimated sync"`.
- **Runtime behavior:** In-memory `Map` + in-flight deduplication in `Sanctuary.MorphStore`; `17/17` verified offline seed verses remain untouched and self-contained offline.

### Phased Build Order & Coverage Milestones
1. **Phase 2A — Pipeline, Schema & Bug Fix (Complete on `track2-fortify` @ `681a7db`):**
   - Zod corpus/provenance schemas (`packages/content-schemas/src/corpus.ts`), build/check provenance gate (`verify-corpus.mjs`), Greek `'εν'`/`'h:εν'` fix, lazy `Sanctuary.MorphStore`.
2. **Phase 2B — Hebrew & Greek Parity (Complete on `track2-fortify` @ `787546e`):**
   - Top-200 Hebrew Torah (`68.50%`) + Top-200 Greek Gospels TR (`78.62%`).
3. **Fortification Pass (Complete on `track2-fortify` @ `61c497d`):**
   - Library Hadith Attribution Gate, graceful API failure/retry states with zero silent fallback, slimmed duplicate in-panel controls, unified toolbar `Morph` toggle.
4. **HadeethEnc Import + Phase 2C — Top-500 & Quran Timestamps (Complete on `track2-fortify` @ `7259896`):**
   - `9/10` canonical Hadith cards restored verbatim from `HadeethEnc.com` (2 prototype misnumberings corrected; `Riyad 222` hidden/flagged as AR-only).
   - Hebrew & Greek expanded to Top-500 (`82.58%` Torah / `89.11%` Gospels TR); `456` `cpfair/quran-align` timestamp chunks wired with live `Word-synced` badge flip.
5. **Phase 2D — Full Scriptural Coverage, Arabic PD Audit & MFA Research (Complete & merged @ `3609ad2`):**
   - **Hebrew (`d54d646`):** **`8,723` lemmas** (`8,640` attested across all 39 Tanakh books + `83` unattested Strong's/TBESH entries) across all **22** letters (`44,655` surface forms) → **`98.05%` full-Tanakh token coverage** (`97.82%` Torah).
   - **Koine Greek (`119924b`):** **`5,856` lemmas** (`5,629` Strong's + `227` standalone Abbott-Smith headwords; `5,297` attested across all 27 NT TR books + `332` unattested) across all **24** letters (`20,435` surface forms) → **`100.00%` full-NT TR token coverage** (`100.00%` Gospels TR).
   - **Arabic PD Lane Audit (`4808611`):** Documented in `DECISIONS.md` — clean machine-readable PD Lane text not found (all clean digital texts are Perseus `CC BY-SA`; Archive.org PD scans have corrupted OCR); **190** existing roots remain untouched and Arabic expansion stays honestly deferred.
   - **MFA Feasibility (`4808611`, research only, not built):** Documented in `DECISIONS.md` — Greek is feasible (medium effort, Modern Greek CV v2.0.0 models) once Karvounakis TR PD audio dedication is confirmed; Hebrew is blocked on missing pretrained MFA models and verified PD full-Tanakh audio.

---

## Summary & Single Next Step

**Current state (2027-01-02):**
- **Monorepo foundation** complete (`99639fc`).
- **`DivineRightly` production (`main`, Stage 2 Phase C merged @ `687f311`):**
  - Stage 2 cleanup, Track 1 UX overhaul, Track 2 corpus (`14,579` verified HE/EL lexicon entries, `456` Quran word-timestamp chunks, `9` verified / `1` hidden `HadeethEnc.com` Hadith cards, `0` ShareAlike), UI wiring fixes (`b8c2b11`), Arabic curated-root accuracy audit (`0139275`, `189` roots audited, `63/63` regression cases), and **Stage 2 Phase A** (`8c6f4be`).
  - **Stage 2 Tool Refinement #1 — Phase B (`14578c1`, `0f68a37`, `d2f9986`, merged @ `f6cfb54`):**
    - Verified & logged in `DECISIONS.md` prior to import: **Tanzil Uthmani v1.1 (`CC BY 3.0`)**, **Yusuf Ali 1934 & Pickthall 1930 (Public Domain)**, and **CAMeL-Lab `MAQAM` (`CC BY 4.0`, NYU Abu Dhabi)** replacing MASAQ (which switched v6 to Non-Commercial and lacks a root column); `QAC v0.4` remains excluded; `0` ShareAlike.
    - Shipped `143` new lazy static chunks (`114` per-surah offline Qur'an JSONs covering `6,236` verses / `77,429` tokens, `1` offline multi-script `search-index.json`, `28` per-letter Arabic root concordance chunks covering `1,729` roots / `50,841` references), instant offline multi-script search, provenance-tagged **Root Concordance Drawer**, **Hafiz cross-surah mastery & spaced-review queue**, local-only **Khatmah reading plan**, **Sheikh Sudais (`ar.abdurrahmaansudais`)** default reciter, and ranked platform/language `speechSynthesis` voice selection.
  - **Stage 2 Cleanup Patch (`stage2/cleanup-jan2`, merged @ `dfaccc8`):** Guaranteed word-level transliteration across all Arabic/Hebrew/Greek taps, MAQAM-aware English gloss alignment + inline expand-to-original from English translation in `EN` mode, persistent `EN Sync` toggle across all viewports, subtle visible English in `Translit` mode, persistent reciter choice (Sudais default), Media Session API lock-screen controls + continuous playback (`7/7` audio/voice/Media Session tests), and documented research roadmaps in [`docs/stage2-cleanup-jan2-research.md`](./docs/stage2-cleanup-jan2-research.md) & `DECISIONS.md`.
  - **Stage 2 Tool Refinement #1 — Phase C (`f3e7634`, `2b1876f`, `7a235af`, merged @ `687f311`):**
    - Verified & logged in `DECISIONS.md` prior to import: **Tafsir Center for Quranic Studies (`tafsir.net`)** certified **`CC BY 4.0`** dataset (`tafsircenter/tafsir-mcp-data@dbbfa775`) for verbatim English ***Al-Mukhtasar fi al-Tafsir*** (`tafsirnet-en-mukhtasar-ccby4`) and verbatim Arabic ***Tafsir al-Baghawi* (*Ma'alim al-Tanzil*, d. 510H)** (`tafsirnet-ar-baghawi-ccby4`); `QuranEnc.com` API terms verified and live `404` on `english_mokhtasar` documented; Darussalam English Ibn Kathir, Fons Vitae Jalalayn, and Ma'ariful Qur'an explicitly excluded; `0` ShareAlike, `0` Non-Commercial.
    - Shipped `228` lazy per-surah Tafsir JSON chunks (`114` EN + `114` AR covering all `12,472` verse entries), per-verse **Tafsir & Traceable Lexical Cross-References Drawer (`#tafsirModal`)** with visible scholar/edition/version/`CC BY 4.0` attribution and objective multi-root `CAMeL-Lab MAQAM` cross-references, **MAQAM Inflection & Clitics (`prc3`/`prc2`/`prc1`/`prc0`/`per`/`asp`/`vox`/`mod`/`gen`/`num`/`stt`/`cas`/`enc0`)** chips in both Desktop Inspector and Mobile Live Morph Dock across all `114` surahs, and **Installable Offline-First PWA** (`manifest.webmanifest`, crisp SVG/PNG icons, static `sw.js`, quiet Settings install trigger, `$0/mo`, zero tracking).
- **Hosting:** **Cloudflare Pages** is the live production host at **`https://divinerightly.pages.dev/`** (GitHub `yusef-emuna/yusef-brands`, branch `main`, build `pnpm --filter @yusef-brands/divinerightly build`, publish `apps/divinerightly/dist`). **Netlify** stays live untouched as paused fallback (credits exhausted until Jan 16).
- **Integrity:** `17/17` verified offline seed verses (`SEED_DATA` SHA-256 `e4cb544420b3dbd3ee9776bb425d336d26ebb75a978c1bcfeda2e4e3fb2973fb`), `63/63` Arabic root checks, `7/7` audio loop / word-tap / voice-ranking / Media Session checks, provenance gate green (`19` logged sources, `0` ShareAlike, `0` NC, `876` validated chunks), `0` external CDNs, `$0/mo`.

**Exact next steps:**
1. **Stage 2 Tool Refinement #2 (next DivineRightly tool — audit + proposal first)** or **Quiet-presence editorial build (`Collective.Remembering`)** whenever ready (pending owner's selected repo-uploaded photos, one-line essence statement, and Stage 1 offerings/focus areas).
2. **Future media/Arabic tracks (when ready):** Verify Karvounakis TR PD audio dedication for Greek MFA alignment, verify `everyayah.com`/`cdn.islamic.network` MP3 reuse rights before public launch, evaluate Sudais forced alignment & LibriVox Pickthall CC0 English audio per [`docs/stage2-cleanup-jan2-research.md`](./docs/stage2-cleanup-jan2-research.md), and run layout-aware bilingual OCR + QA on 1863–1893 PD Lane scans for Arabic roots.



