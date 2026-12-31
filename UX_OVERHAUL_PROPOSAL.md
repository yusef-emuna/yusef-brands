# DivineRightly — UX Overhaul Proposal

> **Status:** Proposal only — **no code changes until a direction is approved.**
> **Branch:** `ux-overhaul` (branched from `main` at `c724dab`; `main` untouched).
> **Guardrails:** `SEED_DATA` (18 verses) untouched and re-verified 1-to-1 after every implementation phase. Full feature parity against `FEATURES.md`. No new unlicensed content. Zero recurring cost (`$0/mo`).

---

## Revised Palette Direction (Crimson Primary + Olive Quiet Support)

Reverses the Stage 2 cleanup accent hierarchy while preserving WCAG AA (`>= 4.5:1`) in both light and dark modes, parchment grounds, and all 6 self-hosted SIL OFL fonts (`Newsreader`, `Source Serif 4`, `Inter`, `Scheherazade New`, `Frank Ruhl Libre`, `Gentium Plus`):

| Token Role | Light Mode | Contrast on `#F4ECE1` | Dark Mode | Contrast on `#14110F` | Usage |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Primary Spine (Archival Crimson)** | `#9E2A2B` (`#FAF5ED` text) | `6.36:1` / `6.86:1` | `#DF6B6D` (`#14110F` text) | `5.79:1` / `5.79:1` | Active nav, Play button, chapter pills, active verse bar, active word highlight |
| **Quiet Support (Muted Olive)** | `#4C5D49` (`#FAF5ED` text) | `6.04:1` / `6.52:1` | `#8CA087` (`#14110F` text) | `6.71:1` / `6.71:1` | Root/lexicon badges, mastery/status tags, quiet secondary metadata |
| **Highlight (Text-Safe Brass)** | `#7D5E29` (`#A8844A` rule-only) | `5.12:1` | `#C29C5F` | `7.36:1` | Subtle rules, citation markers, scholarly callouts |
| **Parchment Grounds** | `#F4ECE1` / `#FAF5ED` / `#EAE0D0` | — | `#14110F` / `#1C1815` / `#251F1B` | — | Canvas, verse cards, recessed panels |
| **Ink** | `#241C17` / `#615145` | `14.31:1` / `6.47:1` | `#ECE3D6` / `#B0A293` | `14.80:1` / `7.55:1` | Primary prose & secondary captions |

---

## (a) UX Friction Audit of Current Live Build (`apps/divinerightly/index.html`)

Verified directly against `apps/divinerightly/index.html` (and Stage 2 browser screenshots):

1. **No persistent reading navigation while scrolling:**
   - The Surah/Book/Chapter dropdowns, Search bar, and Display Mode toggles (`Both` / `Orig` / `Translit` / `EN`) live inside `#mainViewport` *above* the verses. Scrolling past Verse 2 forces a full scroll back to the top.
   - **No Previous / Next Surah or Chapter buttons** exist anywhere.
2. **Floating chrome permanently overlaps verse content:**
   - `#floatingAudioBar` (`L677`) and `#liveMorphDock` (`L708`) are both `position: fixed` and stack vertically (~35% of the `390px` mobile viewport, and cover Verses 2–3 on `768px` tablet and the bottom of the right sidebar on `1440px` desktop).
   - There is no 3-state dock (`minimized` / `expanded summary` / `full-context scrollable`).
3. **Duplicated legacy CSS rules:**
   - `.live-morph-dock` is declared **three separate times** (`L308`, `L330`, `L366`), creating fragile specificity overrides that complicate layout fixes.
4. **Dead dual-script audio highlight wiring:**
   - `.en-token` and `.en-token.active-en` CSS rules exist (`L231–240`) and are cleared in `clearHighlights()` (`L4979`), **but English translation words are never wrapped in `.en-token` spans**.
5. **Audio sync is estimated, not timestamped:**
   - `startAudioSyncLoop` (`L5003–5045`) divides `audioEl.currentTime / audioEl.duration` proportionally by grapheme count per word. It drifts visibly on elongated Quranic madd, pauses, and waqf marks.
6. **Stale dock context across tabs:**
   - Switching from Gospels (`ἦν`) back to Islam leaves the Live Morphology dock showing the previous tradition's word until a new word is clicked.
7. **Mobile toolbar density (`390px`):**
   - Header controls + floating audio bar (`Hide` wraps onto a 3rd row) + search placeholder truncation reduce one-thumb comfort and reading space.

### Word-Context Completeness Audit (Verified via Node VM)

| Script | Letters | Curated Roots / Lexicon | Seeded Manual Words | Remaining Gap Against Full Corpus |
| :--- | :---: | :---: | :---: | :--- |
| **Arabic (Qur'an)** | `34` | `189` roots, `35` particles, `29` radical cues, `303` overrides | `49` words (`1:1–7` + `49:13`) | ~`1,500–1,600` distinct triliteral roots remain uncurated (~10–12% root coverage today). Live `api.quran.com/api/v4` supplies gloss/transliteration, not full etymology/symbolic context. |
| **Hebrew (Torah / Tanakh)** | `27` (22 + 5 sofit) | **`0`** curated roots/lexicon entries | `45` words (`Genesis 1:1–5`) | **100%** of non-seeded Hebrew chapters rely on a simple prefix/suffix heuristic (`analyzeHebrewWord`). |
| **Koine Greek (Gospels / NT)** | `25` | **`30`** lexicon entries | `61` words (`John 1:1–5`) | Majority of NT vocabulary relies on an ending-based heuristic (`analyzeGreekWord`). |

### Audio Playback & Timestamp Audit (Honest Baseline)
- **What exists today:** 5 streamed Arabic reciters (`cdn.islamic.network`, `everyayah.com`; terms still flagged `"to verify before public launch"` in `DECISIONS.md`), Browser TTS fallback for English/Hebrew/Greek, play/pause/prev/next/stop/repeat/speed (`0.75×–1.5×`), and proportional grapheme-based word highlighting.
- **What does NOT exist yet:**
  - Zero real word-level forced-alignment timestamp data (`SEED_DATA` has no `timing`/`segments` fields).
  - Zero translation-word timestamp sync (English TTS does not emit reliable cross-browser word boundary events aligned to Arabic tokens).
  - Zero Hebrew/Greek recorded human recitation audio.

---

## (b) Three Proposed Overhaul Directions

> **Note on visual mockups:** The 3 generated UI mockups illustrate layout, hierarchy, and crimson/olive palette balance only. Any sample English phrasing rendered by the image generator (e.g., *"Entirely Merciful"*) is **not** app copy — the actual app uses **Pickthall (1930)** / **Yusuf Ali (1934)** exclusively.

### Direction A — Archival Scholarly Shell *(Best for Focused Reading Across All Sizes)*
- **Concept:** Single slim sticky study toolbar at top (traditions + chapter dropdown + `‹`/`›` prev/next chapter + compact search + `Both`/`Orig`/`Translit`/`EN` toggle). Centered generous verse stream with **zero overlapping cards**. Single ultra-slim bottom audio + collapsed Live Morphology pill (`Expand` opens summary or full-context internal-scroll sheet).
- **Pros:** Maximum reading calm (closest to Deen app polish with museum-grade academic warmth); eliminates overlap cleanly; low CSS complexity; works seamlessly across `390px`, `768px`, and `1440px`.
- **Trade-offs:** Full morphology context requires one tap to expand on desktop (vs. always-open sidebar).

### Direction B — Quiet Sanctuary Mobile-First *(Best for `390px` One-Thumb Ergonomics)*
- **Concept:** Strips mobile chrome down to a crisp sticky top rail (`‹`/`›`, chapter title dropdown, Search icon, `Aa` display drawer) and a bottom thumb nav (`Read`, `Audio`, `Morph`, `More`). Above the thumb nav sits a sleek peekable Live Morphology bar with drag handle (`minimized` pill → `expanded` half-sheet → `full-context` scrollable sheet). Desktop expands cleanly to a centered reading column + toggleable drawer.
- **Pros:** Best-in-class mobile ergonomics and one-thumb reachability; cleanest vertical reading space on phones; naturally prepares future PWA/Capacitor mobile packaging.
- **Trade-offs:** Search and display mode toggles sit one tap behind icons on mobile; desktop users who like an always-visible right panel have to open the Morph drawer.

### Direction C — Modern Codex Workbench *(Recommended Hybrid: C on Desktop + B on Mobile)*
- **Concept:** On **desktop (`>= 1280px`)**: sleek 3-zone academic codex — slim collapsible chapter/tradition/filter rail on start side, clean centered verse stream with unobtrusive top-center `Both`/`Orig`/`Translit`/`EN` pill, dockable right scrollable Morphology Inspector (`Collapse` button), and a dedicated bottom audio bar *below* the grid (zero overlap). On **mobile/tablet (`< 1280px`)**: automatically collapses into **Direction B**'s one-thumb top rail + bottom nav + 3-state Morphology sheet!
- **Pros:** Unmistakably studious, academic, and unique to DivineRightly; zero overlapping chrome at **any** viewport; desktop gets instant chapter switching + deep scrollable morphology, mobile gets true one-thumb Deen-level polish.
- **Trade-offs:** Highest shell layout complexity (~1–2 extra hours vs. Direction A); requires clean CSS Grid responsive breakpoints and careful `dir="rtl"` testing across the 3 zones.

**Recommendation:** **Direction C** (desktop codex + mobile sanctuary sheet) — best matches both *"polish of the Deen app"* on mobile and *"studious, academic, contemplative"* identity on desktop.

---

## (c) Phased Implementation Plan (UX Shell Separated from Corpus Depth)

### Track 1 — UX Shell Overhaul (Zero New Unlicensed Content, `SEED_DATA` Untouched)
1. **Phase 1 — Palette & CSS Cleanup:** Restore archival crimson `#9E2A2B` / `#DF6B6D` as primary spine and olive `#4C5D49` / `#8CA087` as quiet support in `packages/design-system/src/theme-divinerightly.css`. Consolidate the 3 duplicate `.live-morph-dock` CSS blocks into one clean state-driven component.
2. **Phase 2 — Persistent Reading Navigation:** Add sticky top study toolbar (tradition switch, book/surah/chapter selector, `Prev` / `Next` chapter buttons, always-reachable Search drawer/input, `Both`/`Orig`/`Translit`/`EN` segmented toggle) + mobile `390px` bottom thumb bar (`Read`, `Audio`, `Morph`, `More`).
3. **Phase 3 — 3-State Live Morphology Dock:** Implement explicit `hidden` / `minimized` (slim pill) / `expanded` (summary card) / `full` (internally scrollable drawer/panel) states persisted in `localStorage`. Reset dock context cleanly when switching traditions. Place desktop audio bar *in layout flow* (never overlapping verses or sidebar).
4. **Phase 4 — Audio Controls & Dual-Script Highlight Plumbing:** Add clickable progress scrubber bar, verse/word skip, and wrap aligned translation tokens in `.en-token` spans for `SEED_DATA` verses first — honestly labeling non-timestamped playback as *"Estimated sync"* until verified alignment data is loaded.

*Estimated UX Shell effort:* **~8–12 hours** across 4 small reviewable commits on `ux-overhaul`.

### Track 2 — Word-Context Corpus & Audio Timestamp Depth (All PD / Verifiably Licensed, Logged in `DECISIONS.md`)
1. **Phase 5 — License Verification & Schema Prep:** Verify and log licenses in `DECISIONS.md` for candidate PD/open lexicons before bundling a single entry:
   - **Arabic:** Quranic Arabic Corpus (check license terms), classical PD root lexicons (e.g., Lane's Lexicon 1863–1893, PD).
   - **Hebrew:** Brown-Driver-Briggs (BDB, 1906, PD) + Open Scriptures Hebrew Bible (OSHB, CC BY 4.0) morphology.
   - **Koine Greek:** Strong's Concordance (1890, PD) + Abbott-Smith (1922, PD) + MorphGNT (CC BY-SA 3.0).
   - **Audio timestamps:** Audit `api.quran.com/api/v4` reciter `segments` terms (or compute offline forced alignment from cleared PD/licensed audio into static JSON).
2. **Phase 6 — Incremental Corpus Loading (Zero Bloat):** Store lexicons as lazy-loaded JSON chunks by tradition/letter (`public/data/lexicon-ar-*.json`, etc.) — never inside `index.html`. Prioritize top-frequency roots/words first (e.g., top 300 Arabic roots cover >75% of Qur'anic tokens; top 500 Hebrew/Greek lemmas cover ~70%+ of prose). **Never invent word etymologies.**
3. **Phase 7 — Real Timestamp Sync:** Replace estimated grapheme-length timing in `startAudioSyncLoop` with exact `[wordIndex, startMs, endMs]` lookup when timestamp data is present, plus curated word-to-gloss mapping indices for dual original + English highlighting.

---

## (d) Risks and Verification Steps

### Risks
1. **Layout regression in monolithic `index.html`:** Mitigated by consolidating `.live-morph-dock` CSS first, using CSS Grid for desktop shell flow (no stacked `position: fixed` overlays), and keeping JS modules narrowly scoped.
2. **Misleading dual-script word highlighting:** Word order differs drastically between Arabic/Hebrew/Greek and English. Automatic index-matching would highlight the *wrong* English word (violating scripture accuracy). Dual highlighting must only activate where explicit word-to-gloss alignment exists (e.g., `words[i].g` or curated token map) — never guessed by position.
3. **Font/lexicon payload bloat:** Loading full Arabic/Hebrew/Greek lexicons upfront would blow the performance budget. Lazy-loading per-letter/per-tradition JSON keeps initial load lean.
4. **Unverified licenses:** No lexicon, translation, or timestamp file enters the repo until its exact license is logged and verified in `DECISIONS.md`.

### Verification Steps (Before Merging `ux-overhaul`)
- `pnpm check && pnpm build` pass with zero errors and zero CDN references in `dist/`.
- Re-run the **18-verse Node VM token-alignment check** (`SEED_DATA` byte-for-byte unchanged, `0` failures).
- Verify feature parity against all 15 entries in `FEATURES.md` (zero features removed).
- Browser walkthrough + screenshots at **`390px` (mobile)**, **`768px` (tablet)**, and **`1440px` (desktop)** in **both light and dark mode**, confirming:
  - Zero overlap between verses, Live Morphology dock (all 3 states), and audio bar.
  - Persistent prev/next chapter, chapter selector, search, and display toggles reachable mid-scroll.
  - Crimson `#9E2A2B` / `#DF6B6D` primary spine & olive `#4C5D49` / `#8CA087` supporting tone pass WCAG AA (`>= 4.5:1`).
  - Native RTL (`dir="rtl"`) for Arabic and Hebrew and LTR for Greek/English.
