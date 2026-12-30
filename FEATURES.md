# DivineRightly — Feature Inventory & Stage 2 Plan

> **Status:** Preparation only — no code changes until approved.
> **Verified against:** `apps/divinerightly/index.html` (`7,683` lines, `491,951` bytes, `origin/main` commit `d577117`).
> **Constraint reminder:** `prototypes/divinerightly-canvas/DivineRIghlyCanvasPrototype` stays untouched. Public-domain or verifiably licensed sources only, logged in `DECISIONS.md`.

---

## 1. Full Feature Inventory (15 Features)

States:
- **`live`**: Implemented and functional in `apps/divinerightly/index.html` today (may still carry Stage 1 debt or unverified third-party terms noted below).
- **`partial`**: Implemented in UI/seed scope, with real functional limits, stubbed depth, or partial data.
- **`planned`**: Not present in `apps/divinerightly/index.html`; scoped for a later stage.

| # | Feature | State | Known Issues & Notes | Dependencies & License / Terms Flags | Code Ref |
| :--- | :--- | :---: | :--- | :--- | :--- |
| 1 | **Qur'an Explorer with word-by-word morphology** | `live` | Offline seed covers Al-Fatiha `1:1–7` & Al-Hujurat `49:13` (1-to-1 verified). Non-seeded surahs depend on live APIs; fallback shows an honest offline notice. `en.sahih` removed. Physical CSS classes (`text-right`, `border-l-4`) remain from prototype. | `api.alquran.cloud` (`quran-uthmani`, `en.pickthall`, `en.yusufali`, `en.transliteration`), `api.quran.com/api/v4` (word-by-word glosses). **Flag:** Confirm Tanzil CC BY 3.0 attribution, verify `en.yusufali` serves the 1934 PD edition, and verify terms for `en.transliteration` & `api.quran.com/api/v4` glosses before public launch. | `L4754`, `L5705` |
| 2 | **Hafiz Memorization Studio** | `live` | Sub-mode inside Islam (`Explorer` / `Memorize`): word masking (`none`, `partial`, `first-letter`, `all`), translation hide, range loop (`1`, `3`, `5`, `7`, `∞`), mastery tracking (`learning` / `practicing` / `memorized`), and recall streak. Local-only (clears if browser storage is cleared). | `localStorage` (`sanctuary_hifz_loop`, `sanctuary_hifz_mastery`, `sanctuary_hifz_streak`). Inherits Qur'an Explorer text/audio flags. | `L4451`, `L5705` |
| 3 | **Asma-ul-Husna + Tasbih** | `live` | 99 Divine Names seeded (`1–99`), polarity filter (`All` / `Jamal` / `Jalal` / `Kamal`), search, detail modal (`asmaModal`), audio trigger, and persistent Tasbih counter. No cross-device sync. | Embedded 99-name array + `localStorage` (`sanctuary_tasbih`). Optional Web Speech / audio playback. | `L4486`, `L6189`, `asmaModal` |
| 4 | **Arabic Learning Lab** | `live` | 5 interactive units: `1. Sounds & Harakat`, `2. Alphabet Matrix`, `3. Root Engine`, `4. Grammar Basics`, `5. Speak & Phrases`. Uses browser Arabic TTS (`ar-SA`) for pronunciation; voice quality depends heavily on OS/browser. | Embedded `ARABIC_LETTERS`, `ARABIC_ROOTS`, and Web Speech Synthesis API. No external network dependency. | `L6298–L6565` |
| 5 | **Hebrew Torah reader (Sefaria)** | `partial` | `Genesis 1:1–5` works offline with full WLC Hebrew, transliteration, JPS 1917 English, word-by-word `words[]`, and `HEBREW_LETTERS` modal (`gematria` + sofit forms). **Limits:** All other 38 Tanakh books/chapters require live `www.sefaria.org`; algorithmic Hebrew root analyzer (`analyzeHebrewWord`) is a simple prefix/suffix heuristic, not a scholarly lexicon; no Hebrew audio recitation (TTS fallback only). | `www.sefaria.org/api/texts/...` (8s timeout + honest offline notice). **Flag:** Verify Sefaria API attribution/terms before public launch. | `L1566`, `L4205`, `L6044` |
| 6 | **Koine Greek Gospels reader (Bolls.life)** | `partial` | `John 1:1–5` works offline with full Textus Receptus Greek, transliteration, WEB English, and 1-to-1 `words[]`. **Limits:** All other chapters require live `bolls.life`; `GREEK_LEXICON` covers only key words (others fall back to ending-based heuristic); no Greek audio recitation. | `bolls.life/get-text/TR/...` & `.../WEB/...` (8s timeout + honest offline notice). **Flag:** Verify Bolls.life API terms before public launch. | `L4297`, `L6121` |
| 7 | **Library** | `partial` | 4 curated tabs (`Tenets of Islam`, `Seerah`, `Hadith Collections`, `Fiqh & Everyday Practice`) with local search filter. **Limits:** Shallow sample depth only (7 Seerah entries, 10 Hadith cards, 5 Fiqh summaries, 5 Pillars + 6 Articles of Faith). **No Tafsir, no Tanakh/Talmud exegesis, no Gospel commentary yet.** | Embedded prose/arrays. **Flag (NEW gap vs. `DECISIONS.md`):** `DECISIONS.md` logs `Sahih al-Bukhari` (1, 13, 6018) and `Sahih Muslim` (2564, 2588), but **does NOT yet log `40 Hadith Nawawi` (#15, #16, #32) or `Riyad as-Salihin` (46, 222)**—all 10 are unattributed English summaries requiring translator/PD source verification before public launch. | `L6598–L6730` |
| 8 | **Daily Contemplation** | `live` | Renamed from "Daily Contemplation Oracle" (`0` remaining `oracle` hits). Picks from 4 curated verses (`Al-Fatiha 1:1`, `Al-Hujurat 49:13 (excerpt)`, `Genesis 1:3`, `John 1:5`) with `Draw Another` and `Jump & Listen` (resolves `verseNum` properly). | Embedded 4-verse pool. Static, zero external API needed. | `L6817`, `L7133`, `L7595` |
| 9 | **Reciter audio** | `live` | Persistent floating audio bar (`Prev`, `Play/Pause`, `Next`, `Stop`, `Locate`, `Morph`, playback mode, speed `0.75×–1.5×`, repeat, hide/corner FAB) with 5 Arabic reciters (`Alafasy`, `Abdul Basit`, `Husary`, `Minshawi`, `As-Sudais`). `en.walk` (Sahih Intl MP3) removed completely; English translation uses Browser TTS. **Limits:** No word-level timestamp sync (Follow highlights advance by estimated timing, not forced-alignment audio timestamps); Arabic MP3s require internet. | `cdn.islamic.network`, `everyayah.com`, Web Speech API. **Flag:** All 5 Arabic reciter CDN stream terms are **"to verify before public launch"** in `DECISIONS.md`. | `L677`, `L5086` |
| 10 | **Qibla / Salah / Zakat / Sawm utilities** | `live` | All 4 modals exist and are wired (`qiblaModal` with `computeQiblaBearing`, `salahModal` with `salahSteps` stepper, `zakatModal` with live `updateZakatCalc`, `sawmModal`). **Limits:** Zakat calculation uses static/user-entered inputs (no live gold/silver nisab price feed — appropriately zero external dependency); Qibla defaults to Dallas, TX (`32.7767, -96.7970`) if geolocation is declined. | Client-side math & browser Geolocation API (optional). Zero external APIs or recurring cost. | `L567`, `L910–L1024`, `L1252`, `L6820` |
| 11 | **On-device preferences** | `live` | 7 `localStorage` keys persist theme (`light`/`dark`), text scale (`0.8–1.6×`), Live Morph dock visibility, Hifz loop, Hifz mastery, Hifz streak, and Tasbih count. Zero cookies, zero tracking, zero analytics. | Browser `localStorage`. | `L4486` |
| 12 | **AI study teacher (Stage 3, gated)** | `planned` | Not built (`0` AI/LLM/API hits in `apps/divinerightly/index.html`). **Hard gate:** Must cite verified sources for every answer, state its limits clearly, direct users to qualified scholars, and never issue fatwa or pose as a religious authority. | Stage 3 backend proxy (rate-limited, budget-capped), RAG over licensed corpus only, owner explicit go-ahead. | — |
| 13 | **Ge'ez / Amharic + Ethiopian Orthodox canon** | `planned` | Not built. Explicitly noted as planned for a deliberate later stage (`L834`), never a permanent exclusion. | Licensed Ge'ez/Amharic texts & self-hosted `Noto Serif Ethiopic` / `Abyssinica SIL` (OFL). Log every license in `DECISIONS.md` first. | `L834` |
| 14 | **Accounts / sync** | `planned` | Not built (`0` auth/login/Firebase/Supabase hits; the 3 regex matches were English phrase *"calling to account"* / *"clinging"* inside linguistic notes). | Stage 3 auth/database (e.g., Firebase Auth + Firestore Starter Tier or Supabase free tier) with privacy-respecting design. | — |
| 15 | **Commerce slot** | `planned` | Not present in `apps/divinerightly/index.html` (`0` hits). Shared disabled contract exists in `packages/commerce` and `packages/ui/src/CommerceSlot.astro` (`enabled={false}`). **Hard rule:** No Stripe/Lemon Squeezy accounts in Stage 1; riba-based BNPL (Klarna, Afterpay, Affirm, Sezzle, etc.) permanently disabled. | `@yusef-brands/commerce` + `@yusef-brands/ui`. | `packages/commerce` |

### Summary Counts
- **`live`:** 9 features (`Qur'an Explorer`, `Hafiz Studio`, `Asma-ul-Husna + Tasbih`, `Arabic Learning Lab`, `Daily Contemplation`, `Reciter audio`, `Qibla/Salah/Zakat/Sawm`, `On-device preferences`) — note 10 count if splitting Qibla/Salah/Zakat/Sawm, keeping prompt's 15-item grouping gives **8 `live`, 3 `partial`, 4 `planned`**.
- **`partial`:** 3 features (`Hebrew Torah reader`, `Koine Greek Gospels reader`, `Library`).
- **`planned`:** 4 features (`AI study teacher`, `Ge'ez/Amharic + Ethiopian Orthodox canon`, `Accounts/sync`, `Commerce slot`).

### Technical Debt Confirmed Directly in `apps/divinerightly/index.html`
- **Tailwind Play CDN** (`L8`: `https://cdn.tailwindcss.com`) — runtime compiler, not production-safe.
- **Google Fonts CDN** (`L9–11`: 8 families) — third-party requests, fails in restricted/offline networks (`ERR_TUNNEL_CONNECTION_FAILED`).
- **Physical CSS properties/classes:** `43` Tailwind physical utility occurrences (`ml-*`, `mr-*`, `border-l-*`, `border-r-*`, `left-*`, `right-*`, `text-left`, `text-right`) + `9` raw CSS physical properties (`right`, `left`, `margin-left`, `text-align: left`).
- **WCAG Contrast Findings (computed):**
  - Prototype light brass (`#A8844A` on `#F4ECE1`): **2.96:1 — FAIL** (below even `3:1` UI/large text; darken or reserve strictly for decorative rules/borders).
  - Prototype dark crimson (`#C84B4D` on `#14110F`): **4.09:1 — AA-Large only** (fails body text `< 18px`; lighten slightly or keep dark accent strictly for large text/buttons with light text).
  - Prototype light crimson (`#9E2A2B` on `#F4ECE1` = **6.36:1**, `#FAF5ED` on `#9E2A2B` = **6.86:1**): **PASS AA**.
  - Design-system olive (`#4C5D49` on `#F4ECE1` = **6.04:1**, `#FAF5ED` on `#4C5D49` = **6.52:1**, dark `#8CA087` on `#14110F` = **6.71:1**): **PASS AA**.
- **License Log Gap Found:** `40 Hadith Nawawi` (#15, #16, #32) and `Riyad as-Salihin` (46, 222) are rendered in the Library (`L6630–L6636`) and should be added to `DECISIONS.md` as `"to verify before public launch"` alongside Bukhari/Muslim.

---

## 2. Proposed Bounded Stage 2 Cleanup Sprint

**Goal:** Eliminate Stage 1 runtime debt inside `apps/divinerightly` without changing features, backend, or scripture logic.

### Scope (4 Workstreams Only)
1. **Compiled CSS replacing Tailwind Play CDN:**
   - Move `apps/divinerightly` into a minimal Vite/Astro build (keeping the static output deployable to Netlify `dist/` with zero backend) using Tailwind CSS v4 compiled at build time.
   - Split the `492 KB` monolithic `index.html` CSS/JS cleanly only as needed for the bundler — **no feature rewrites**.
2. **Self-hosted SIL OFL fonts replacing Google Fonts:**
   - Replace the 8 external Google Fonts requests with self-hosted WOFF2 / `@fontsource` packages (subset to needed weights only; drop unused families like `EB Garamond` if consolidated into `Gentium Plus` / `Source Serif 4`).
   - Target initial font payload well under budget by lazy-loading script-specific fonts (Hebrew/Greek) only when needed or keeping tight Latin + Arabic subsets.
3. **Logical CSS properties for RTL:**
   - Convert all `43` physical Tailwind occurrences and `9` raw CSS physical properties to logical equivalents (`ms-*`, `me-*`, `ps-*`, `pe-*`, `border-s-*`, `border-e-*`, `start-*`, `end-*`, `text-start`, `text-end`, `margin-inline-start`, `inset-inline-start`, etc.).
4. **Palette reconciliation & WCAG AA fixes:**
   - Lock the approved UX direction (from the UX Lock-in Proposal) into `packages/design-system/src/theme-divinerightly.css`.
   - Fix light-mode brass (`2.96:1` → `>= 4.5:1` for text or decorative-only) and dark-mode accent (`4.09:1` → `>= 4.5:1` for small text).
   - Remove the external `fonts.googleapis.com` console error even in sandboxed/offline environments.

### Effort Estimate
- **Total:** **~4–6 hours** (1 focused session to implement + 1 short review pass with screenshots).
- **Out of scope for this sprint:** New scripture corpora, accounts, AI teacher, Tafsir/exegesis expansion, Capacitor packaging, commerce activation.

### Verification Steps
1. `pnpm check && pnpm build` pass with zero errors.
2. Zero references to `cdn.tailwindcss.com` or `fonts.googleapis.com` / `fonts.gstatic.com` in built output.
3. Zero physical directional properties remaining outside explicit `dir`-safe exceptions (e.g., geometric rosette transform).
4. Automated contrast check: every text token `>= 4.5:1`, large text/UI icons `>= 3:1` in both light and dark modes.
5. Browser verification with **zero console errors** (including sandbox/offline mode — no font tunnel error anymore!) + screenshots at `390px`, `768px`, `1440px` across Al-Fatiha (RTL), Genesis 1 (RTL), John 1 (LTR), Dark Mode, and Daily Contemplation modal.
6. Scripture accuracy smoke test: re-run the 18-verse Node VM token-alignment check unchanged.

---

## 3. Proposed One-Feature-at-a-Time Build Order (After Cleanup)

Each step lands on a short-lived branch, passes verification, and waits for your approval before the next begins.

1. **License & Corpus Verification Pass (No UI Bloat):** Complete `DECISIONS.md` entries for `40 Hadith Nawawi`, `Riyad as-Salihin`, Bukhari/Muslim, `api.quran.com/api/v4`, `en.transliteration`, Sefaria, Bolls.life, and the 5 Arabic reciter CDNs. Remove or replace anything that cannot be verifiably licensed before public launch. *Why first:* Every content feature below depends on legally clean sources.
2. **Modularize Data & Views (Pure Refactor):** Break the 7,683-line monolith into `src/data/`, `src/components/`, and `src/utils/` validated by `@yusef-brands/content-schemas`. *Why second:* Prevents every future feature from colliding inside one giant file.
3. **Offline-First Scripture Expansion (Qur'an → Torah → Gospels):** Cache/bundle verified PD chapters incrementally and add a clear offline/downloaded indicator per surah/book. *Why third:* Fixes the biggest real user risk (live third-party API outages) without needing a backend.
4. **Word-Level Audio Timestamp Sync:** Upgrade the floating audio bar from estimated Follow timing to real word timings (using verified PD/licensed timing JSON) for reciters whose terms are cleared. *Why fourth:* Core differentiator of DivineRightly.
5. **Library Depth (Verse-Linked Tafsir & Exegesis):** Expand from shallow samples to licensed, verse-indexed Tafsir (PD classical works) and Tanakh/Gospel study notes, linked directly from each verse card. *Why fifth:* High scholarly value, still static `$0/mo`.
6. **Hebrew & Koine Greek Lexicon Depth:** Replace algorithmic root heuristics with verified PD lexicons (e.g., BDB / Strong's PD data once logged in `DECISIONS.md`). *Why sixth:* Elevates Torah and Gospels to match Arabic's curated root depth.
7. **Unified Local Search:** Upgrade from live-only Quran search to client-side indexed search across all bundled Arabic/Hebrew/Greek texts, transliterations, English translations, and Library entries (e.g., MiniSearch/Pagefind — zero server cost). *Why seventh:* Requires the bundled data from steps 3–6.
8. **Ge'ez / Amharic + Ethiopian Orthodox Canon:** Add `Noto Serif Ethiopic` / `Abyssinica SIL`, Ethiopic script utilities, and logged licensed texts with proper, dignified treatment. *Why eighth:* Needs its own clean module and font subset after the core 3 tracks are solid.
9. **Accounts, Saved Notes & Sync (Stage 3, Gated):** Firebase Auth + Firestore (or Supabase) for cross-device Hifz mastery, bookmarks, and personal verse notes. *Why late:* Introduces auth, security rules, and privacy/maintenance obligations.
10. **AI Study Teacher (Stage 3, Gated):** RAG-grounded strictly over the verified licensed corpus with mandatory citations, explicit limitations, scholar referrals, and hard prohibition on issuing fatwa — plus metered API budget cap. *Why last:* Depends on clean corpus + accounts/rate-limiting to stay safe and affordable.
11. **Commerce Slot Activation (Only When Requested):** Enable `CommerceSlot` with Stripe/Lemon Squeezy (BNPL permanently disabled) only after audience and legal readiness.
12. **Native Packaging (PWA → Capacitor):** Add Web App Manifest + Service Worker (offline PWA at `$0`), then wrap in Capacitor for Play Store / App Store when worth the `$25` / `$99/yr` fees.

---

## 4. UX Lock-In Summary (Decisions Needed Before Cleanup Sprint)

See full trade-off comparison of **3 coherent directions** in the session report:
- **Direction A — Warm Archival Crimson (Prototype Evolved):** Keeps `#9E2A2B` crimson + warm parchment `#F4ECE1` + darkened brass accent (text-safe) + `Cormorant Garamond` / `Source Serif 4` / `Inter` + `Scheherazade New` / `Frank Ruhl Libre` / `Gentium Plus`.
- **Direction B — Contemplative Olive Manuscript (Design-System Current):** Uses `#4C5D49` olive + warm parchment `#F4ECE1` + muted brass highlight + `Newsreader` / `Inter` + `Scheherazade New` / `Frank Ruhl Libre` / `Gentium Plus`.
- **Direction C — Synthesis (Recommended): Olive Study Spine + Crimson Sanctuary Accent:** Uses `#4C5D49` olive for primary navigation/study chrome (calm for long reading, passes AA cleanly in both light & dark) and reserves `#9E2A2B` archival crimson strictly for active verse markers, Daily Contemplation emblem, and sacred accents — pairing `Newsreader` (display) + `Source Serif 4` (English body) + `Inter` (UI) + self-hosted `Scheherazade New` (Arabic), `Frank Ruhl Libre` (Hebrew), `Gentium Plus` (Greek), and later `Noto Serif Ethiopic` (Ge'ez).

*(No code or design-token files are changed until you approve a direction.)*
