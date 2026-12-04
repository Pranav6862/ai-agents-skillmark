# Phase 2: Reference Research & Design Strategy

**Date:** 2026-11-30
**Project:** AI Agent Skillmark (Astro 5 + React 19 + Tailwind v4 + TypeScript)
**Status:** Research and planning only — no source files modified, no dependencies installed.

---

## 1. Repository-by-Repository Research

### 1.1 Astryx — `meta/astryx`

**URL:** https://github.com/meta/astryx
**License:** MIT (verified from `LICENSE` file: "Copyright (c) 2026 Meta Platforms, Inc.")
**Maintenance:** Very active. 9,132 commits. Latest commit Dec 3, 2026 (14 minutes before fetch). Beta status.
**Stack:** React 19+, StyleX, TypeScript. Published packages: `@astryxdesign/core`, `@astryxdesign/cli`, `@astryxdesign/build`, `@astryxdesign/theme-*`.

**What it actually provides:**
An open-source design system grown inside Meta over 8 years, powering 13,000+ apps. Ships 150+ accessible components, brand-level theming, dark mode, templates, and a CLI. Components are imported as typed React components with pre-built CSS. StyleX authors the styles internally but is invisible to consumers — you can override with `className` using Tailwind, CSS modules, or plain CSS.

**Strongest UI/UX and design-engineering ideas:**
- **Guidance over enforcement:** Components give capability, not guardrails. Design opinions live in docs and examples. "If you pass a value, the component renders it."
- **Strong, documented conventions:** Every component follows the same naming, prop, and composition rules. "Once you've learned a few, the rest feel familiar, and both people and AI can predict how an unfamiliar component behaves."
- **One system for humans and AI:** API, conventions, docs, and CLI designed together. "Every change that made Astryx easier for AI made it easier for people too."
- **Theme as CSS custom properties:** A designer can retheme without forking or wrapping component source.
- **Open internals:** Building blocks exported directly; swizzle ejects full source.
- **Earned by measurement:** "We test conventions rather than assert them, hold the results loosely, and revisit them when a new situation proves them wrong."

**Useful components, patterns or techniques:**
- Pattern library: table pages, detail page layouts, form wizards, navigation patterns, data entry flows.
- CLI: `astryx component <Name>` prints component docs (props, accessibility, anatomy, best practices).
- `astryx init` saves a guide to `AGENTS.md`/`CLAUDE.md` so agents build with the system.

**Dependencies and technical requirements:**
- React 19+ (peer dependency)
- `@stylexjs/stylex`
- `@astryxdesign/core`, `@astryxdesign/cli` (dev)
- No build plugin required

**License and attribution:**
- MIT — free to use, modify, distribute, sublicense. Must include copyright notice.

**Maintenance and compatibility:**
- Very active (commits multiple times per day). Beta. React 19 required — compatible with our React 19 stack.

**Relevant to AI Agent Skillmark:**
- The "guidance over enforcement" principle aligns with our Workbench approach (give capability, don't lock down).
- The "one system for humans and AI" principle is directly relevant — our site is a resource library for agents, and the same clarity should serve human readers and AI consumers.
- The detail page layout patterns (metadata grid, source linking, related items) are relevant to our `ResourceDetail.astro`.
- The CLI pattern (structured docs that agents can read) is relevant to how we document resources.

**What should NOT be adopted and why:**
- **Don't adopt StyleX or Astryx components.** Our project uses Tailwind v4 + CSS custom properties. Adopting StyleX would mean a framework migration, new build plugin, and replacing our entire styling approach. The principles are valuable; the implementation is not.
- **Don't adopt the 150-component library.** AI Agent Skillmark has ~16 focused components. A 150-component library would be massive overkill for a resource discovery platform.
- **Don't adopt the CLI/docs infrastructure.** Astryx's CLI serves a design system's internal tooling. Our site doesn't need a component documentation CLI.

---

### 1.2 Hallmark — `Nutlope/hallmark`

**URL:** https://github.com/Nutlope/hallmark
**License:** MIT (verified: "Copyright (c) 2026 Hallmark contributors")
**Maintenance:** Active. 349 commits. Latest commit Nov 11, 2026 (3 weeks ago). v2.0.0 released Oct 21, 2026.
**Stack:** Pure skill (SKILL.md + reference files + Node scripts). No framework dependency. Installed via `npx skills add nutlope/hallmark -g`.

**What it actually provides:**
An anti-AI-slop design skill for Claude Code, Cursor, Codex, and OpenCode. It refuses to produce AI-looking UI. Ships 50 themes (each a material: paper, type, colour, surfaces, components). Includes a `sloplint.mjs` linter that checks rendered output at 8 widths. Has redesign and audit modes.

**Strongest UI/UX and design-engineering ideas:**
- **The Floor (16 hard rules):** Non-negotiable rules every output must follow. These are the most directly actionable design rules I've found:
  1. Every colour and font goes through a token at `:root`. No literal colours or `font-family` past the token block.
  2. Never `transition: all`. Never animate `width`, `height`, `top`, or `left`.
  3. Never one italic word inside a roman heading.
  4. `overflow-x: clip` on `html` and `body`. Never `hidden`, never `100vw`.
  5. Image-bearing grid tracks use `minmax(0, 1fr)`; display heads carry `overflow-wrap: break-word; min-width: 0`.
  6. Every interactive element has `:focus-visible`, appearing instantly.
  7. Every animation has a `prefers-reduced-motion: reduce` fallback; content visible with scripting off.
  8. Never an invented metric, testimonial, logo wall, or case-study count.
  9. Never an eyebrow, and never a label in tracked capitals or small caps.
  10. Never middle-dot-joined meta strings, arrows glued to link text, or decorative status dots.
  11. Never a purple-to-blue gradient, a card inside a card, an emoji as an icon, or a hand-drawn browser/OS window.
  12. Hero's headline, one sentence, and primary action visible at 1280×800 without scrolling.
  13. About 80 words on any one screen.
  14. Container capped and centred; at 1920 the gutters grow, the measure and grids do not.
  15. First non-empty line of CSS is a stamp (decisions log).
  16. Run `sloplint.mjs --render` before handing back.
- **Three-tier gate system:** Floor (never ships) → Reflex (defaults, waivable with reason) → Finish (craft detail, never blocks).
- **Theme as material:** 50 themes, each one file ≤8KB. A build reads exactly one. Themes are materials, not plans — two prompts in one theme make two different pages.
- **Hero-first build:** The hero is built alone, rendered, and reviewed cold before the rest of the page exists.
- **`sloplint` as verification:** A real linter that checks rendered output, not just source.

**Useful components, patterns or techniques:**
- The Floor rules are directly adoptable as engineering standards.
- `sloplint --render` concept: verify rendered output, not just source. We can adopt a similar approach for our Phase 8 visual quality checks.
- The "no card inside a card" rule is relevant to our ResourceCard and detail page layout.
- The "80 words per screen" rule is relevant to our landing sections.

**Dependencies and technical requirements:**
- Node 18+ (for the scripts)
- `puppeteer-core` + Chrome (for `--render` checks; optional)
- No framework dependency — it's a skill, not a library

**License and attribution:**
- MIT — free to use, modify, distribute. Must include copyright notice.

**Maintenance and compatibility:**
- Active. v2.0.0 released recently. No framework coupling — works with any stack.

**Relevant to AI Agent Skillmark:**
- The Floor rules are directly applicable as Phase 3 design rules. Our Phase 1 fixes already addressed several (transition:all, reduced-motion, focus-visible, no dead `dark:` classes, no emoji icons).
- The "no card inside a card" rule is relevant — our ResourceCard appears inside section containers on index pages, and the detail page has a card-like Workbench inside the page container.
- The "80 words per screen" rule can guide our hero and section copy density.
- The `sloplint` concept aligns with our Phase 8 browser-based visual verification.
- The "no invented metrics" rule aligns with our standing constraint: "Do not fabricate metrics."

**What should NOT be adopted and why:**
- **Don't adopt the 50-theme catalog.** Our site uses a single two-theme system (ink/paper). A 50-theme catalog would be unnecessary complexity for a resource library.
- **Don't adopt the skill structure.** Hallmark is a Claude Code skill (SKILL.md). AI Agent Skillmark is a website, not an agent skill. The Floor rules are the valuable part, not the delivery mechanism.
- **Don't adopt the `sloplint` script directly.** It's designed for Hallmark's specific rules and output format. We should adopt the concept (verify rendered output) but implement our own checks.

---

### 1.3 21st.dev Magic MCP — `21st-dev/magic-mcp`

**URL:** https://github.com/21st-dev/magic-mcp
**License:** ISC (verified: "Copyright (c) 2026 21st.dev")
**Maintenance:** Stagnant as a standalone. 86 commits. Latest commit Sep 9, 2026 (3 months ago). **Deprecated** — "Magic MCP is now the 21st MCP." The package is now a thin compatibility proxy. The real product is the 21st MCP server at 21st.dev/mcp, installed via `@21st-dev/cli`.
**Stack:** TypeScript, MCP server (HTTP), Docker. Also packaged as agent plugin for Cursor/Claude/Grok/Codex.

**What it actually provides:**
An MCP server that lets AI agents search 10,000+ React/Tailwind components, generate new UI with AI, and publish components. The magic-mcp repo is now a compatibility proxy forwarding to the unified 21st MCP server. Provides `search`, `get_component`, `generate`, `iterate_generation`, `search_logo` tools.

**Strongest UI/UX and design-engineering ideas:**
- **Component catalog search pattern:** Search → preview → get code → install. This is a proven pattern for component marketplaces.
- **Plugin distribution across agents:** Ships as Cursor, Claude, Grok, and Codex plugins from a single repo.
- **Self-hosted marketplace:** The repo IS a marketplace — `claude plugin marketplace add 21st-dev/magic-mcp`.

**Useful components, patterns or techniques:**
- The search → get → install workflow is relevant to our resource discovery flow.
- The plugin manifest structure (`.claude-plugin/marketplace.json`, `.cursor-plugin/plugin.json`) is relevant if we ever want to distribute Skillmark as an agent plugin.

**Dependencies and technical requirements:**
- Requires 21st.dev API key for hosted AI generation
- Docker for containerised deployment
- MCP protocol (HTTP)

**License and attribution:**
- ISC — very permissive. Free to use, copy, modify, distribute.

**Maintenance and compatibility:**
- The repo is a **compatibility proxy**, not the primary product. Last commit 3 months ago. The primary 21st MCP is hosted at 21st.dev/mcp and maintained separately.

**Relevant to AI Agent Skillmark:**
- The search → discover → install workflow pattern is conceptually similar to our resource discovery flow.
- The plugin/marketplace distribution approach is interesting but not a current need.

**What should NOT be adopted and why:**
- **Don't adopt the MCP server.** AI Agent Skillmark is a static website, not an MCP server. Adopting an MCP server would require a backend, API keys, and hosting — a major architectural change for no user-facing benefit.
- **Don't adopt the component generation tools.** 21st's `generate` tool uses hosted AI to generate UI components. Our site is a resource library, not a code generator.
- **Don't adopt the Docker deployment.** Our site is a static Astro build deployed to GitHub Pages. No server infrastructure needed.
- **Don't adopt the proxy architecture.** The repo is a deprecated compatibility layer.

---

### 1.4 Hairline (Hubertformin) — `Hubertformin/hairline`

**URL:** https://github.com/Hubertformin/hairline
**License:** **No license file.** README states: "None yet — all rights reserved by default. A `LICENSE` file will land before the registry is published." **⚠️ Cannot legally use or adapt code until a license is published.**
**Maintenance:** Early stage. 13 commits. Latest commit Sep 10, 2026 (3 months ago). Status: "in progress." 15 registry items live.
**Stack:** Turborepo, Next.js 15, TypeScript, Tailwind v4, shadcn CLI. Packages: `@hairline/tokens`, `@hairline/ds`.

**What it actually provides:**
A finance-specialised component library — bank and fintech dashboards, expense tracking, invoicing, ledgers. Installable with the shadcn CLI. Designed to be consumed by coding agents as much as by people. Named for its own rule: "structure by hairline, not by box."

**Strongest UI/UX and design-engineering ideas:**
- **Three rules that do most of the work:**
  1. **Colour is data.** Chrome is monochrome. An accent means a category, a series, or a status — never decoration, never a border-only accent. Semantic colours travel as an ink and a wash together.
  2. **Figures are tabular.** Every number is mono, tabular, and slashed-zero, so columns align and figures never jitter.
  3. **Structure by hairline.** One-pixel rules, no vertical rules, no zebra striping, no cell borders. Cards take a fill, not a border.
- **Single source of truth for tokens:** All CSS custom properties, Tailwind v4 `@theme`, dark palette, and JS object generated from one TypeScript source. "Never hand-edit a `*.generated.css`."
- **Machine-readable component notes:** Each component ships notes on what it's for, when not to use it, and what to use instead — so an agent can pick correctly without reading prose.
- **Expressive tier concept:** An opt-in tier of components that may use gloss and motion, kept separate from the calm core. "BalanceCard lives outside the rule deliberately, under two conditions that stop it leaking back in: it is never placed behind dense data, and it still reads its colours from the token layer."
- **Verified, not asserted:** Six automated checks on every commit (token reproduction, theme compilation, Tailwind utilities, visual pixel-diff, port diff, native unit conversions).

**Useful components, patterns or techniques:**
- The three-rule discipline (colour is data, tabular figures, hairline structure) is directly adoptable as design principles.
- The token generation pipeline (single source → CSS + Tailwind theme + dark palette + JS) is a strong DX pattern.
- The "expressive tier" concept is a disciplined way to allow motion/gloss where appropriate without leaking into the calm core.
- The machine-readable component notes pattern is relevant to how we document resources for AI consumers.

**Dependencies and technical requirements:**
- Turborepo, Next.js 15, TypeScript 5.7, Tailwind v4, shadcn CLI
- Radix UI primitives (via shadcn)
- `class-variance-authority`, `clsx`, `tailwind-merge` (shadcn dependencies)

**License and attribution:**
- **⚠️ NO LICENSE.** All rights reserved by default. **Cannot legally use, adapt, or reference code until a LICENSE file is published.** Principles and design philosophy can be discussed, but code cannot be used.

**Maintenance and compatibility:**
- Early stage. 15 registry items. Roadmap includes finance catalogue, agent-first docs, expressive tier, 3D category lens.

**Relevant to AI Agent Skillmark:**
- The "colour is data" rule is directly relevant — our accent should mean something (verification status, category, type) not decoration.
- The "structure by hairline" rule aligns with our existing `border-line` approach. We already use hairline borders (`border-line`) rather than heavy box shadows.
- The token generation pipeline concept is relevant to Phase 6 (DX). Our CSS variables are already the single source of truth, but we could formalise the generation.
- The "expressive tier" concept is useful for Phase 5 (Motion) — allow purposeful motion in specific areas without leaking into the calm core.

**What should NOT be adopted and why:**
- **Don't adopt the code — no license.** Cannot legally use until a LICENSE file is published.
- **Don't adopt the finance-specific components.** DataRow, StatBlock, Tile, MeterBar are for financial dashboards. Irrelevant to a resource library.
- **Don't adopt the shadcn CLI workflow.** Our project uses Astro + Tailwind v4 directly, not shadcn. The shadcn registry pattern would require a different component architecture.
- **Don't adopt the Turborepo monorepo.** Our project is a single Astro app. A monorepo would be unnecessary complexity.

---

### 1.5 Hairline CSS (nsimona) — `nsimona/Hairline`

**URL:** https://github.com/nsimona/Hairline
**License:** MIT (verified from README: "MIT — simonanasteva.com")
**Maintenance:** Minimal. 7 commits. Latest commit May 29, 2026 (7 months ago).
**Stack:** Single CSS file. No dependencies. No framework.

**What it actually provides:**
A one-file CSS reset for editorial layouts. "A surgical reset for type-first, reading-first interfaces." Not a framework, component library, or design system. A single `hairline.css` file (~10KB unminified, ~5KB gzipped) with design tokens, box model reset, type scale, heading styles, body copy, lists, links, media, tables, forms, code, horizontal rules, utilities, and print styles.

**Strongest UI/UX and design-engineering ideas:**
- **Surgical reset, not a framework:** "It isn't a framework, a component library, or an opinionated design system. It's a single `.css` file that gives your editorial HTML honest, beautiful defaults — and gets out of the way."
- **Type scale:** Minor-third (×1.200) scale from `--text-xs` to `--text-5xl`.
- **Weight-400 headings:** "Bold headings fight the text. Light headings create hierarchy through size alone — a more considered, magazine-like hierarchy."
- **`text-wrap: pretty`:** "Prevents single-word orphans on the last line of a paragraph — a subtle but meaningful typographic improvement."
- **65ch measure:** "Research consistently puts comfortable reading width between 45–75 characters. `65ch` is the sweet spot."
- **`min-width: 0`:** "Without it, flex and grid children can overflow their containers when content is wide. This is the silent cause of a hundred layout bugs."
- **External link indicator:** `↗` added automatically via CSS to any `<a target="_blank">`.
- **Print styles:** Clean black output, expanded link URLs, orphan/widow control.
- **Scope discipline:** "Contributions that add components will be declined."

**Useful components, patterns or techniques:**
- `text-wrap: pretty` and `text-wrap: balance` for typographic quality.
- `min-width: 0` on flex/grid children to prevent overflow.
- External link indicator via CSS (`↗` on `target="_blank"`).
- Print stylesheet for clean output.
- Eyebrow/kicker label pattern (`data-kicker`).
- Dropcap, lede, pullquote, smallcaps utilities.

**Dependencies and technical requirements:**
- None. Single CSS file. No JS, no framework, no build step.

**License and attribution:**
- MIT — free to use, modify, distribute.

**Maintenance and compatibility:**
- Minimal maintenance. 7 commits total. Last update 7 months ago. Single file, no breaking changes expected.

**Relevant to AI Agent Skillmark:**
- `text-wrap: pretty` on body copy would improve readability on our article/blog/detail pages.
- `text-wrap: balance` on headings would improve typographic quality.
- `min-width: 0` on flex/grid children is a good defensive pattern (our cards use `break-words` and `min-w-0` already, but not universally).
- The external link `↗` indicator is a nice touch for our detail pages (we manually add `↗` in some places).
- The print stylesheet concept is relevant if users want to print resource pages.
- The "surgical reset" philosophy aligns with our approach of minimal, focused CSS.

**What should NOT be adopted and why:**
- **Don't adopt the full hairline.css file.** Our project already has a comprehensive `global.css` (900+ lines) with its own design system. Adopting another reset would conflict and create duplication. Adapt specific techniques (text-wrap, min-width: 0, external link indicator) rather than importing the file.
- **Don't adopt the serif body font.** Hairline CSS uses a serif body stack (Iowan Old Style → Palatino → Georgia). Our project uses a system sans-serif body font with a serif display font for headings — this is a deliberate brand choice.
- **Don't adopt the weight-400 heading rule universally.** Our display headings use the serif display font at large sizes; weight-400 may be too light for hero-scale headings.

---

### 1.6 Unslop — `heydamir/unslop`

**URL:** https://github.com/heydamir/unslop
**License:** CC BY 4.0 (verified from LICENSE file: "Creative Commons Attribution 4.0 International")
**Maintenance:** Active. 40 commits. Latest commit Nov 15, 2026 (3 weeks ago).
**Stack:** Skill (SKILL.md + reference files). No framework dependency. Optional Playwright for story videos.

**What it actually provides:**
A skill for Claude Code, Codex, and Google Antigravity that turns vibecoded, AI-looking UI into a designed interface. It audits for slop first (purple gradients, glows, emoji labels, shouty copy, uneven spacing), sets a direction from the product, then fixes the screen pass by pass like a designer doing a redline review.

**Strongest UI/UX and design-engineering ideas:**
- **Audit first, then direction, then passes:** "It finds the slop first, then sets a direction from your product and fixes the screen pass by pass."
- **Nine-pass fix sequence:** Spacing → color → icons → copy → type → layout → details → visuals → motion. This is a disciplined, ordered approach to UI improvement.
- **Direction from product:** "Character, world, the one or two moments that carry the color, and a signature detail, all taken from your product."
- **If the screen is already good, say so:** "It audits the screen and proposes a direction before it edits anything. If the screen is already good, it tells you so and suggests a few small refinements instead of redesigning it."
- **RTL/Arabic support:** Added via PR #36 — shows commitment to internationalisation.
- **Story video:** A square video under 10 seconds of the screen unslopping itself, ready to post.

**Useful components, patterns or techniques:**
- The nine-pass sequence is a useful mental model for our Phase 8 visual quality checks.
- The "audit first" approach aligns with our Phase 1 methodology.
- The "direction from product" concept is relevant to our design direction — the direction should come from what Skillmark actually is (a resource library), not from generic AI aesthetics.

**Dependencies and technical requirements:**
- No framework dependency. Optional: Playwright + ffmpeg for story videos.

**License and attribution:**
- **CC BY 4.0** — free to use, change, and share commercially, **as long as you credit Damir Sokolovsky (@heydamir) and link back to the repository.** Attribution required for any adapted material.

**Maintenance and compatibility:**
- Active. 40 commits. Latest Nov 15, 2026. Works with any UI stack (Next.js, React, Vue, Svelte, Tailwind, plain HTML/CSS).

**Relevant to AI Agent Skillmark:**
- The nine-pass sequence is a useful framework for Phase 8 (visual quality) and Phase 3 (design rules).
- The "direction from product" concept reinforces that our design direction should come from Skillmark's identity as a curated resource library.
- The "if it's already good, say so" approach aligns with our Phase 1 verification methodology.

**What should NOT be adopted and why:**
- **Don't adopt the skill structure.** Unslop is a Claude Code skill. AI Agent Skillmark is a website. The nine-pass sequence and audit-first methodology are the valuable parts.
- **Don't adopt the story video feature.** Requires Playwright + ffmpeg. Not relevant to a static resource library.
- **Don't adopt the visual generation approach.** Unslop can generate images via fal/Replicate/OpenAI. Our site doesn't generate visuals.
- **Don't copy code without attribution.** CC BY 4.0 requires attribution. If we adapt any specific wording or structure, we must credit Damir Sokolovsky.

---

## 2. License & Dependency Assessment

| Repository | License | Attribution Required? | Dependencies | Adoptable? |
|-----------|---------|:---:|-------------|:---:|
| **Astryx** | MIT | Copyright notice only | React 19, StyleX, CLI | ✅ Principles only — not code (StyleX incompatible) |
| **Hallmark** | MIT | Copyright notice only | Node 18+, optional puppeteer | ✅ Floor rules — not skill structure |
| **21st.dev Magic MCP** | ISC | Copyright notice only | MCP server, API key, Docker | ❌ Not relevant (MCP server, deprecated proxy) |
| **Hairline (Hubertformin)** | **None** | **All rights reserved** | Turborepo, Next.js, shadcn | ❌ **Cannot use code — no license** |
| **Hairline CSS (nsimona)** | MIT | Copyright notice only | None (single CSS file) | ✅ Specific techniques only — not the full file |
| **Unslop** | CC BY 4.0 | **Yes — credit Damir Sokolovsky + link** | Optional Playwright/ffmpeg | ✅ Nine-pass sequence — not skill structure |

**Key dependency conclusion:** No new dependencies should be installed. All valuable patterns can be implemented with the existing stack (Astro 5 + React 19 + Tailwind v4 + CSS custom properties + FlexSearch + marked).

**Current project dependencies (from `package.json`):**
- `@astrojs/react`, `@astrojs/rss` — Astro integrations
- `@tailwindcss/vite`, `tailwindcss` — Tailwind v4
- `astro` — Framework
- `flexsearch` — Client-side search index
- `marked` — Markdown rendering in Workbench
- `react`, `react-dom` — React 19
- `three`, `@react-three/fiber` — 3D particle intro (homepage only, `client:only`)

---

## 3. Design Direction

### 3.1 Visual Hierarchy & Typography

**Current:** Display serif for headings, system sans for body, mono for labels/code. Two-theme system (ink/paper).

**Direction (adapting Hairline CSS + Hallmark Floor):**
- **Display serif for headings, system sans for body, mono for labels/metadata.** Preserve. This is a strong, distinctive hierarchy.
- **`text-wrap: balance` on display headings** (Hairline CSS technique). Reduces ragged heading edges.
- **`text-wrap: pretty` on body copy** (Hairline CSS technique). Prevents single-word orphans.
- **Weight-400 for display headings at large sizes** (Hairline CSS principle). "Bold headings fight the text." Use weight-400 for hero/section headings; reserve weight-600 for labels and small UI text.
- **Minor-third type scale** (Hairline CSS). Our current Tailwind scale is close; formalise with a `--text-*` token set if needed.
- **Mono labels for all metadata, badges, and tags.** Already implemented. Preserve.
- **No eyebrow/kicker above every heading** (Hallmark Floor rule 9). Our `mono-label` eyebrows are used appropriately (once per section, not above every heading). Keep current usage.

### 3.2 Spacing & Layout

**Current:** 4px base unit, Tailwind spacing scale, max-width containers (3xl, 4xl, 5xl, 6xl, 7xl).

**Direction:**
- **Preserve 4px base unit.** Aligns with Hallmark Floor and Hairline principles.
- **`min-width: 0` on all flex/grid children** (Hairline CSS technique). Prevents overflow bugs. Currently applied in some places (`min-w-0`) but should be universal for cards and grid items.
- **Container capped and centred** (Hallmark Floor rule 14). Already implemented via `mx-auto max-w-*`. Preserve.
- **`overflow-x: clip` on `html` and `body`** (Hallmark Floor rule 4). Currently `overflow-x: hidden` on body — should switch to `clip` to avoid scrollbar issues.

### 3.3 Colour & Theme Consistency

**Current:** Two themes (ink/paper) via `data-theme` attribute. CSS custom properties `--c-*`. Single accent (copper/amber).

**Direction (adapting Hairline "colour is data" principle):**
- **Accent means meaning, not decoration.** Our `--c-accent` is already used for: CTA buttons, active states, verification badges, link hovers, external link indicators. This is correct — accent carries meaning (action, status, emphasis).
- **Never use accent as a border-only decoration.** Our `border-accent/60` on card hovers is an emphasis state, not pure decoration. Acceptable.
- **Semantic colours as ink + wash together.** If we add semantic status colours (e.g., "official" vs "community"), each should have an ink (text) and wash (background) variant. Currently we use `bg-accent/15` for badges — this is a wash. Acceptable.
- **Preserve two-theme system.** No need for 50 themes. Two well-designed themes are better than 50 mediocre ones.
- **Remove all dead `dark:` classes** (Phase 1 fix). Preserve.

### 3.4 Borders & Subtle Surfaces

**Current:** `border-line` (hairline borders), `bg-surface` / `bg-surface2` (subtle surfaces).

**Direction (adapting Hairline "structure by hairline" principle):**
- **Hairline borders, not heavy boxes.** Preserve. Our `border-line` is 1px — exactly the Hairline approach.
- **No vertical rules.** Currently not used. Preserve.
- **No zebra striping.** Currently not used. Preserve.
- **Cards take a fill, not just a border.** Our cards use `bg-surface` with `border-line`. This matches.
- **No card inside a card** (Hallmark Floor rule 11). Audit: ResourceCard inside section divs is fine (section is not a card). Workbench inside a `rounded-2xl border` container is a single card. The sticky copy bar is a separate sticky region, not a nested card. **Pass.**
- **Consider `overflow-x: clip` instead of `hidden`** (Hallmark Floor rule 4).

### 3.5 Cards, Badges & Metadata

**Current:** ResourceCard (type label, title, description, compatibility chips, stars), detail page metadata grid (`dl/dt/dd`).

**Direction:**
- **Cards:** Preserve current structure. Add `min-w-0` universally to flex/grid children.
- **Badges:** Mono labels for type, verification, stars. Preserve.
- **Metadata grid:** `dl/dt/dd` semantic structure. Preserve. Could add `text-wrap: pretty` to descriptions.
- **No decorative status dots** (Hallmark Floor rule 10). We don't use them. Preserve.
- **No middle-dot-joined meta strings** (Hallmark Floor rule 10). Our detail pages use separate `dt`/`dd` pairs, not joined strings. Preserve.

### 3.6 Navigation & Interaction Patterns

**Current:** Sticky header with desktop dropdowns, mobile expandable nav, bookmarks link, theme toggle, search bar.

**Direction:**
- **Preserve current nav.** It's functional, accessible (aria-expanded, keyboard, Escape), and responsive.
- **External link indicator:** Consider adding `↗` via CSS to all `target="_blank"` links (Hairline CSS technique). Currently added manually in some places (ResourceDetail "Open original source"). CSS-based would be more consistent.
- **Focus-visible:** Already implemented. Preserve. "Appearing instantly" (Hallmark Floor rule 6) — our `:focus-visible` uses outline, which is instant. Pass.

### 3.7 Micro-Animations & Transitions

**Current:** Reveal animations (opacity/transform only), staggered grid reveals, heading sweep, 404 canvas, BackToTop.

**Direction (adapting Hallmark Floor + Hairline expressive tier):**
- **Never `transition: all`** (Hallmark Floor rule 2). Already fixed in Phase 1. Preserve.
- **Never animate `width`, `height`, `top`, `left`** (Hallmark Floor rule 2). Currently not done. Preserve.
- **Transform/opacity only** for transitions. Already the standard. Preserve.
- **Consistent easing:** `cubic-bezier(0.2, 0.7, 0.2, 1)` across all animations. Already implemented. Preserve.
- **`prefers-reduced-motion: reduce` fallback** (Hallmark Floor rule 7). Already implemented and expanded in Phase 1. Preserve.
- **Expressive tier concept (Hairline):** Allow purposeful motion in specific areas (hero intro, 404 canvas) while keeping the core calm. Already the current approach — ParticleIntro and 404 canvas are the "expressive tier"; everything else is calm. Preserve.
- **No continuous decorative animation** on core content. The marquee (if present) should be limited. ParticleIntro is `client:only` on homepage only — acceptable as the expressive tier.

### 3.8 Responsive Layouts

**Current:** Tailwind responsive breakpoints (sm, md, lg, xl). Mobile nav, responsive grids, responsive font sizes.

**Direction:**
- **Preserve current responsive system.** It's well-implemented.
- **`minmax(0, 1fr)` for image/content grid tracks** (Hallmark Floor rule 5). Our grids use `sm:grid-cols-2 lg:grid-cols-4` etc. — these are fine. For any `1fr` tracks, use `minmax(0, 1fr)`.
- **Hero visible at 1280×800** (Hallmark Floor rule 12). Our hero is compact (headline + subtitle + search + chips). Should pass.
- **80 words per screen** (Hallmark Floor rule 13). Audit hero and section copy for density.

### 3.9 Accessibility & Reduced-Motion

**Current:** Focus-visible, aria-labels, keyboard nav, reduced-motion overrides, semantic HTML.

**Direction:**
- **Preserve all current a11y implementations.** Phase 1 verification confirmed they're solid.
- **Content visible with scripting off** (Hallmark Floor rule 7). Our reveal animations have a no-JS fallback (`.reveal` without `.js` class is fully visible). LibraryBrowser and Workbench are `client:visible` — content is in SSR HTML, hydration enhances. **Pass.**
- **`overflow-x: clip` instead of `hidden`** (Hallmark Floor rule 4). `clip` doesn't create a scroll container, avoiding scroll chaining issues.

---

## 4. Current-Project Gaps

Based on the reference research and our Phase 1 audit, here are the specific gaps in AI Agent Skillmark:

| Gap | Severity | Reference | Evidence |
|-----|----------|-----------|----------|
| `overflow-x: hidden` on body — should be `clip` | Medium | Hallmark Floor rule 4 | `body { overflow-x: hidden; }` in global.css. `hidden` creates a scroll container; `clip` doesn't. |
| No `text-wrap: pretty` on body copy | Low | Hairline CSS | Body paragraphs don't use `text-wrap: pretty`. Long descriptions on detail pages could have orphans. |
| No `text-wrap: balance` on display headings | Low | Hairline CSS | Headings may have ragged edges on narrow screens. |
| No universal `min-width: 0` on flex/grid children | Medium | Hairline CSS | Some cards/grid items may lack `min-w-0`, risking overflow with long content. |
| No CSS-based external link indicator (`↗`) | Low | Hairline CSS | `↗` is manually added in some places (ResourceDetail). Should be CSS-driven for consistency. |
| No print stylesheet | Low | Hairline CSS | Resource/blog pages don't have print styles. |
| Workbench read view uses `dangerouslySetInnerHTML` | Medium | General a11y/security | `marked.parse()` output is rendered via `dangerouslySetInnerHTML`. While `marked` escapes by default, this is a pattern to be aware of. |
| No machine-readable resource notes for AI consumers | Medium | Astryx, Hairline | Each component/resource could ship machine-readable notes (what it's for, when not to use, what to use instead). Relevant for our resource catalogue. |
| Search results don't show preview snippets | Medium | 21st.dev pattern | SearchBar shows title + description (1-line clamp). Could show more context. |
| No `--text-*` type scale tokens | Low | Hairline CSS | We use Tailwind's default scale. A formal type scale token set could improve consistency. |

---

## 5. Prioritized Implementation Roadmap

### Critical Usability Problems

| Priority | Area | Current Problem | Proposed Improvement | Reference | Expected Benefit | Risk |
|:---:|-------|---------------|---------------------|-----------|:---:|:---:|
| 1 | Overflow | `overflow-x: hidden` creates scroll container | Switch to `overflow-x: clip` on `html` and `body` | Hallmark Floor #4 | Prevents scroll chaining, fixes potential overflow issues | Low |
| 2 | Grid overflow | Flex/grid children may lack `min-width: 0` | Add `min-width: 0` universally to card/grid children | Hairline CSS | Prevents content overflow with long titles/URLs | Low |

### High-Value UI/UX Improvements

| Priority | Area | Current Problem | Proposed Improvement | Reference | Expected Benefit | Risk |
|:---:|-------|---------------|---------------------|-----------|:---:|:---:|
| 3 | Typography | No `text-wrap: pretty`/`balance` | Add `text-wrap: pretty` to body, `balance` to display headings | Hairline CSS | Better readability, no orphans, cleaner headings | Low |
| 4 | External links | `↗` added manually inconsistently | CSS-driven `↗` on all `target="_blank"` links | Hairline CSS | Consistent external link indication | Low |
| 5 | Search results | Limited preview (1-line description) | Show more context in search results (tags, category) | 21st.dev pattern | Better search result scannability | Low |
| 6 | Machine-readable notes | No structured "what/when/what instead" notes | Add `data-*` attributes or a JSON-LD block with resource notes for AI consumers | Astryx, Hairline | Resources become more useful to AI agents | Medium |

### Design-System Improvements

| Priority | Area | Current Problem | Proposed Improvement | Reference | Expected Benefit | Risk |
|:---:|-------|---------------|---------------------|-----------|:---:|:---:|
| 7 | Type scale | Ad-hoc Tailwind sizes | Formalise a `--text-*` type scale token set (minor-third) | Hairline CSS | Consistent typographic rhythm | Low |
| 8 | Print | No print stylesheet | Add print styles for resource/blog pages | Hairline CSS | Clean printed output | Low |
| 9 | Colour discipline | Accent used for decoration in some places | Audit and ensure accent always means meaning (action, status, emphasis) | Hairline "colour is data" | More disciplined, trustworthy colour usage | Low |

### Motion & Interaction Improvements

| Priority | Area | Current Problem | Proposed Improvement | Reference | Expected Benefit | Risk |
|:---:|-------|---------------|---------------------|-----------|:---:|:---:|
| 10 | Motion verification | No automated rendered-output check | Adopt a `sloplint`-style rendered output check in Phase 8 | Hallmark | Verifies actual rendered output, not just source | Medium |
| 11 | Motion discipline | Already strong (Phase 1 fixed `transition:all`) | Preserve and document the rules as engineering standards | Hallmark Floor #2 | Maintains motion discipline | Low |

### Developer Experience Improvements

| Priority | Area | Current Problem | Proposed Improvement | Reference | Expected Benefit | Risk |
|:---:|-------|---------------|---------------------|-----------|:---:|:---:|
| 12 | Token pipeline | CSS vars are manual | Formalise token generation (single source → CSS + Tailwind theme) | Hairline token pipeline | Reduces drift between themes | Medium |
| 13 | Component consistency | Some duplicated route logic | Extract shared route/resource helpers | Astryx "strong conventions" | Reduces duplication, improves maintainability | Low |
| 14 | Hardcoded paths | `/ai-agents-skillmark/` hardcoded in 20+ places | Replace with `import.meta.env.BASE_URL` | General DX | Removes brittleness | Low |

### Optional Enhancements

| Priority | Area | Current Problem | Proposed Improvement | Reference | Expected Benefit | Risk |
|:---:|-------|---------------|---------------------|-----------|:---:|:---:|
| 15 | Expressive tier | Motion is mixed across the site | Formalise an "expressive tier" (ParticleIntro, 404 canvas) separate from the calm core | Hairline expressive tier | Clear separation between calm core and expressive elements | Low |
| 16 | Story/visual | No visual storytelling | Not applicable — skip for a resource library | Unslop story video | N/A | N/A |

---

## 6. Recommended Implementation Sequence

**Phase 3 (Design Rules):** Items 1, 2, 3, 4, 9 — quick CSS fixes that establish the design discipline.

**Phase 4 (Per-Page Redesign):** Items 5, 6 — content/presentation improvements across pages.

**Phase 5 (Motion):** Item 10, 11 — motion verification and documentation.

**Phase 6 (DX):** Items 7, 8, 12, 13, 14 — developer experience and system improvements.

**Phase 7 (Responsive + A11y):** Verify items 1-4 at desktop/tablet/mobile.

**Phase 8 (Visual Quality):** Item 10 — browser screenshots at representative widths.

**Phase 15 (Optional):** Item 15 — expressive tier formalisation.

**Explicitly deferred/not adopted:**
- Item 16 (story video) — not relevant to a static resource library.
- All Astryx component/CLI adoption — StyleX incompatible, overkill.
- All 21st.dev MCP adoption — architectural mismatch.
- All Hairline (Hubertformin) code adoption — no license.
- All Hallmark 50-theme catalog — unnecessary complexity.

---

## 7. Features and Patterns Deliberately Rejected

| Rejected | Reason |
|----------|--------|
| **Astryx component library** | Requires StyleX + React 19 migration. Our Tailwind v4 + CSS custom properties approach is lighter and already works. 150 components is massive overkill for ~16 focused components. |
| **Astryx CLI/docs infrastructure** | Serves a design system's internal tooling. Our site doesn't need a component documentation CLI. |
| **Hallmark 50-theme catalog** | Our two-theme system (ink/paper) is sufficient and well-designed. 50 themes would add complexity with no user benefit. |
| **Hallmark sloplint script** | Designed for Hallmark's specific rules and output. We'll adopt the concept (verify rendered output) but implement our own checks in Phase 8. |
| **21st.dev MCP server** | Requires backend, API keys, hosting. Our site is a static Astro build. Architectural mismatch. |
| **21st.dev Docker deployment** | Our site deploys to GitHub Pages as static HTML. No server infrastructure needed. |
| **Hairline (Hubertformin) code** | **No license published.** Cannot legally use until a LICENSE file appears. |
| **Hairline (Hubertformin) shadcn CLI workflow** | Our project uses Astro + Tailwind v4 directly. shadcn registry pattern would require a different component architecture. |
| **Hairline (Hubertformin) Turborepo monorepo** | Our project is a single Astro app. Monorepo is unnecessary complexity. |
| **Hairline CSS full file import** | Our `global.css` already provides a comprehensive design system. Importing another reset would conflict. Adapt specific techniques instead. |
| **Hairline CSS serif body font** | Our system sans body + serif display is a deliberate brand choice. |
| **Unslop skill structure** | Unslop is a Claude Code skill. Skillmark is a website. The nine-pass sequence is the valuable part. |
| **Unslop story video** | Requires Playwright + ffmpeg. Not relevant to a static resource library. |
| **Unslop visual generation** | Requires image generation services. Our site doesn't generate visuals. |
| **New dependencies** | All valuable patterns can be implemented with the existing stack. No new libraries needed. |

---

## 8. Summary of Strongest Opportunities

1. **Hallmark's Floor rules** are the single most valuable find — 16 concrete, testable design rules that directly map to our Phase 3 implementation. Several are already satisfied (transition:all, reduced-motion, focus-visible, no emoji icons). The remainder (overflow-x: clip, min-width: 0, text-wrap, 80 words/screen) are quick, high-impact fixes.

2. **Hairline CSS techniques** are lightweight and directly adoptable: `text-wrap: pretty/balance`, `min-width: 0`, CSS-driven external link indicator, print styles. Each is a small CSS addition with measurable quality improvement.

3. **Hairline (Hubertformin) principles** — "colour is data," "structure by hairline," "expressive tier" — provide a disciplined framework for colour and structure decisions. The principles are adoptable; the code is not (no license).

4. **Astryx's "one system for humans and AI"** principle reinforces that our resource catalogue should serve both human readers and AI consumers. Machine-readable resource notes (item 6) are a direct application.

5. **Unslop's nine-pass sequence** (spacing → color → icons → copy → type → layout → details → visuals → motion) is a useful framework for Phase 8 visual quality verification.

6. **No new dependencies needed.** Every opportunity can be implemented with the existing Astro 5 + React 19 + Tailwind v4 + CSS custom properties stack.

**Waiting for approval before Phase 3 implementation.**
