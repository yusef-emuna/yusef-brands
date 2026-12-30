# Decisions Log

Recorded architectural, brand, licensing, and workflow decisions for `yusef-brands`.

## 2026-12-29 — Approved Plan Adjustments

1. **Order of work:**
   1. Monorepo foundation only (structure, `AGENTS.md`, design tokens, Zod schemas, disabled `CommerceSlot` placeholder). Show file tree, `AGENTS.md`, and verified build before any brand pages.
   2. `Collective.Remembering` — first quiet-presence site to prove the system.
   3. `DivineRightly` — audit, stabilize, and deploy existing Gemini Canvas prototype only.
   4. `Emuna.Institute` — quiet presence.
   5. `PanAfricaConnect` — quiet presence (English Stage 1, i18n-ready).

2. **DivineRightly Stage 1 cap:**
   - Strictly limited to auditing, stabilizing, and deploying the existing Gemini Canvas prototype (archived untouched at `prototypes/divinerightly-canvas/DivineRIghlyCanvasPrototype`).
   - No new features, no backend, no accounts in Stage 1.
   - If stabilization exceeds a small effort, stop and report back instead of expanding scope.

3. **Asset workflow (no Google Drive):**
   - Selected logos and photography will be uploaded directly into the repository.
   - Do **not** connect Google Drive.

4. **Domains deferred (buy nothing in Stage 1):**
   - Stage 1 launches on free `*.pages.dev` subdomains (Cloudflare Pages).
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

## 2026-12-29 — DivineRightly Prototype Audit Decisions

1. **Sahih International (`en.sahih`) removed** from Stage 1 until a verified license is obtained. Keep Pickthall (1930), Yusuf Ali (1934), JPS 1917, WEB, and Textus Receptus.
2. **Audio CDNs (`cdn.islamic.network`, `everyayah.com`)** stay as streams for the Stage 1 prototype; terms are flagged **"to verify before public launch"**.
3. **Rename "Daily Contemplation Oracle" → "Daily Contemplation"** everywhere, including code identifiers where safe.
4. **Known technical debt accepted for Stage 1 prototype deploy:** Tailwind Play CDN (`cdn.tailwindcss.com`) and Google Fonts stay for the Stage 1 prototype deploy; replace with self-hosted OFL fonts and compiled CSS during foundation cleanup.
5. **Ge'ez / Amharic (Ethiopian Orthodox tradition):** Recorded as a deliberate later stage, not a permanent exclusion.
6. **Footer attribution:** Add **Yusef Emuna** and `[PLACEHOLDER: contact email]` during stabilization.
7. **Security check:** Spot-check `innerHTML` uses fed by API data during stabilization and report any unescaped fields.

---

## Scripture, Translation, Tafsir & Audio License Log

> **Policy:** No scriptural text, translation, commentary/tafsir, or audio recitation may be bundled or served unless it is public-domain or verifiably licensed and recorded here.

| Item / Text | Tradition | Type | Source / Publisher | License | Verification Notes | Date Added |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Quran — Arabic (`quran-uthmani`) | Islam | Original Text | Tanzil / `api.alquran.cloud` | CC BY 3.0 (Tanzil text terms) / to verify API mirror attribution | Confirm Tanzil attribution notice before public launch | 2026-12-29 |
| Quran — Pickthall (1930) (`en.pickthall`) | Islam | Translation | Marmaduke Pickthall / `api.alquran.cloud` | Public Domain | First published 1930; pre-1931 PD in US | 2026-12-29 |
| Quran — Yusuf Ali (1934) (`en.yusufali`) | Islam | Translation | Abdullah Yusuf Ali / `api.alquran.cloud` | Public Domain (1934 ed.) | Verify API serves original 1934 PD edition, not later copyrighted revisions | 2026-12-29 |
| Quran — Sahih International (`en.sahih`) | Islam | Translation | Saheeh International / Abul-Qasim Publishing | **Copyrighted — REMOVED** | Excluded until a verified license is obtained | 2026-12-29 |
| Torah — Masoretic Text (WLC) | Judaism | Original Text | Westminster Leningrad Codex / Sefaria API | Public Domain (WLC text) | Verify Sefaria API attribution terms before public launch | 2026-12-29 |
| Torah — JPS 1917 (`en`) | Judaism | Translation | Jewish Publication Society (1917) / Sefaria API | Public Domain | Published 1917; PD in US | 2026-12-29 |
| Gospels — Textus Receptus (`TR`) | Christianity | Original Text | Bolls.life API (`TR`) | Public Domain | Historical Greek text (1516–1894); verify Bolls.life API terms | 2026-12-29 |
| Gospels — World English Bible (`WEB`) | Christianity | Translation | eBible.org / Bolls.life API (`WEB`) | Public Domain | Explicitly dedicated to the public domain | 2026-12-29 |
| Quran Audio Streams (Alafasy, Husary, Minshawi, Abdul Basit, Sudais, Ibrahim Walk) | Islam | Audio | `cdn.islamic.network`, `everyayah.com` | **To verify before public launch** | Allowed as streams during Stage 1 prototype only; verify reuse/redistribution terms before public launch | 2026-12-29 |
