# AGENTS.md — Repository Rules for `yusef-brands`

These rules apply to every AI coding agent and contributor working in this repository. They summarize the binding constraints from `BRIEF.md`, `PLAN.md`, and `DECISIONS.md`.

## 1. Critical Constraints (Override Defaults)
1. **Plan first, code second.** Do not scaffold, install, or make sweeping changes without explicit approval of the plan or step.
2. **Islamic values screen — no exceptions.** Never add alcohol, tobacco, gambling, or riba-based finance content, imagery, sponsors, affiliates, or integrations. When commerce is ever enabled in future stages, all riba-based BNPL / installment options (Klarna, Afterpay, Affirm, Sezzle, etc.) must remain permanently disabled.
3. **Honesty over hype.** These are early-stage brands. Never invent credentials, clients, testimonials, results, scholars, citations, or partnerships. Use "in formation" language where true. Mark every placeholder explicitly as `[PLACEHOLDER: ...]`.
4. **Lean budget ($0/month Stage 1).** Use free tiers and tools already owned. Flag any recurring cost with its dollar amount before recommending it. Buy nothing (no domains, no paid SaaS) in Stage 1.
5. **Low maintenance.** Everything must be able to sit untouched for months without breaking, expiring, or needing updates. Prefer boring, stable, static-first technology.
6. **Privacy-respecting.** No invasive tracking or cookies. Zero analytics in Stage 1. Self-host fonts instead of calling third-party font CDNs (note: Stage 1 `DivineRightly` Canvas prototype deploy carries Google Fonts / Tailwind Play CDN as documented debt).
7. **Small, reviewable steps.** Explain reasoning in plain language. Never make sweeping changes across multiple brands in a single commit without explicit approval.

## 2. Copy Tone & Brand Attribution
- **Tone:** intimate, direct, warm, scholarly where appropriate. No corporate filler, no hype, no exclamation marks.
  - Good: *"We study where revelation and reality meet, and we show our work."*
  - Bad: *"Leveraging synergistic solutions to disrupt the faith-tech space!"*
- **Founder name:** Use **Yusef Emuna** on all four sites.
- **Contact email:** Use `[PLACEHOLDER: contact email]` until domains exist.
- **Known social handles:**
  - Instagram: `@collective.remembering`, `@emuna.institute`, `@divine.rightly`, `@panafricaconnect`
  - TikTok: `/collectiveremembering`, `/emunainstitute`, `/divinerightly`

## 3. Scripture Content & AI Teacher Rules
- **Licensing (all stages, no exceptions):** Use public-domain or verifiably licensed translations, tafsir, and audio only. Log every text/source license in `DECISIONS.md` before bundling or serving it.
  - **Excluded:** `en.sahih` (Sahih International text) and `en.walk` (Ibrahim Walk Sahih International MP3 audio) are prohibited until a verified license is held.
  - **Approved PD/logged sources:** Pickthall (1930), Yusuf Ali (1934 ed.), JPS 1917, World English Bible (WEB), Textus Receptus (TR).
- **Ethiopian Orthodox / Ge'ez / Amharic:** Deliberate later stage, never framed as a permanent exclusion.
- **Future AI Teacher (Stage 3 only):** Must cite sources for every answer, state its limits clearly, and direct users to qualified scholars. It never issues fatwa or poses as a religious authority.

## 4. Assets, Domains & Hosting
- **Do not connect Google Drive.** Selected logos and photography are uploaded directly into the repository.
- **Archived prototype:** Never modify `prototypes/divinerightly-canvas/DivineRIghlyCanvasPrototype`. Keep it untouched as the historical reference.
- **Stage 1 hosting:** Free static hosting (`apps/divinerightly` deployed to Netlify from GitHub for Stage 1; Cloudflare Pages `*.pages.dev` planned for the other brands unless consolidated on Netlify — confirm before deploying). Leave the existing Netlify portfolio untouched.
- **Commerce in Stage 1:** Disabled placeholder component only (`<CommerceSlot enabled={false} />`). Do not create Stripe or Lemon Squeezy accounts or add payment SDKs in Stage 1.

## 5. Architecture & Coding Conventions
- **Monorepo:** `pnpm` workspaces with `apps/<brand>/` and shared `packages/` (`design-system`, `ui`, `content-schemas`, `commerce`).
- **Build order:** (1) Foundation (done) → (2) `DivineRightly` stabilization (capped: no new features, no backend, no accounts) → (3) `Collective.Remembering` → (4) `Emuna.Institute` → (5) `PanAfricaConnect`.
- **Conflict disclosure:** If any recommendation or request conflicts with the critical constraints, state the conflict explicitly instead of quietly complying or quietly refusing.
- **Separation of concerns:**
  - `src/content/` & `src/data/` hold editable words, metadata, and structured data (validated with Zod schemas from `@yusef-brands/content-schemas`).
  - `src/components/` holds pure reusable UI (`PascalCase.astro` / `PascalCase.tsx`).
  - `src/layouts/` holds page frames.
  - `src/pages/` wires routes.
- **RTL readiness:** Always use CSS **logical properties** (`margin-inline-start`, `padding-inline-end`, `text-align: start`, Tailwind `ms-*`/`me-*`/`ps-*`/`pe-*`/`text-start`/`text-end`) so Arabic and Hebrew RTL layouts work natively.
- **Accessibility & performance:** WCAG AA contrast (`>= 4.5:1` body, `>= 3:1` large text/UI), visible focus states, semantic HTML, explicit image dimensions. Editorial budget: `< 50 KB` initial JS gzipped, `< 500 KB` initial page weight, LCP `< 2.0 s`, CLS `< 0.05`.
- **Git commits:** Short-lived branches off `main`; conventional commits scoped to the app/package (e.g., `feat(collective-remembering): ...`, `chore(design-system): ...`).
- **Living docs:** Keep `PLAN.md` and `DECISIONS.md` updated whenever architectural choices, content licenses, or constraints change.

## 6. Verification Commands
```bash
pnpm check   # Typecheck all packages and apps
pnpm build   # Build all packages and apps
```
Before marking any site done, verify build, accessibility, RTL rendering, performance budget, values/honesty screen, and responsive screenshots (`390px`, `768px`, `1440px`).
