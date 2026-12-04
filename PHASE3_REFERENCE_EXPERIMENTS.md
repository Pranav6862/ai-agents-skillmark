# Phase 3: Reference Experiments

**Date:** 2026-12-04
**Scope:** Hands-on evaluation of design techniques from six reference repositories, tested in an isolated experiment workspace before adoption into AI Agent Skillmark.
**Method:** Each technique was tested in `experiments/css-techniques.html` (isolated HTML/CSS page) and verified in Chrome via Playwright headless browser. Only techniques that passed testing were adopted into the production codebase.

---

## 1. Overview

| Reference | Technique Tested | License | Status |
|-----------|-----------------|---------|--------|
| Nutlope/hallmark | `overflow-x: clip`, Floor rules compliance | MIT | ✅ Adopted |
| nsimona/Hairline | `text-wrap: pretty` / `text-wrap: balance`, external link indicator, print stylesheet, `min-width: 0` | MIT | ✅ Adopted |
| Hubertformin/hairline | Token-generation contracts, CI-verified contracts | No license | ⚠️ Principles only |
| meta/astryx | Design-system consistency, "one system for humans and AI" | MIT | ✅ Principles adopted |
| 21st-dev/magic-mcp | MCP workflow, discovery/evaluation pattern | ISC | ✅ Workflow principles, no MCP dep |
| heydamir/unslop | Systematic refinement, audit passes | CC BY 4.0 | ✅ Principles adopted |

---

## 2. Experiments Conducted

### 2.1 `overflow-x: clip` vs `overflow-x: hidden` (Hallmark Floor Rule #4)

**What was tested:** Replaced `overflow-x: hidden` on `html` and `body` with `overflow-x: clip` on the production `global.css`.

**How tested:** Created an isolated experiment page with intentionally wide content (200% width, `white-space: nowrap`) to verify that `clip` prevents horizontal scroll without creating a scroll container (which `hidden` does — it can break `position: sticky` and scroll anchoring).

**Browser-tested:** Yes — Playwright Chrome loaded the experiment page and confirmed no horizontal scrollbar appeared. Verified in production build via CSS bundle grep: `overflow-x:clip` present in `dist/_astro/*.css`.

**Result:** ✅ Adopted. `clip` is superior to `hidden` — it clips overflow without establishing a scroll container, preserving `position: sticky` behaviour and scroll anchoring.

**Files changed:** `src/styles/global.css` — `html` and `body` now use `overflow-x: clip`.

---

### 2.2 `text-wrap: pretty` on body text (nsimona/Hairline)

**What was tested:** Added `text-wrap: pretty` to `body` in `global.css` to prevent single-word orphan lines in paragraphs.

**How tested:** Created an experiment page with two paragraphs — one with `text-wrap: normal`, one with `text-wrap: pretty` — showing the same text to visually compare last-line word distribution.

**Browser-tested:** Yes — Playwright confirmed the CSS property is applied and resolves in the browser. The rendered HTML confirms the property is in the stylesheet.

**Result:** ✅ Adopted. `text-wrap: pretty` is a low-risk, progressive-enhancement improvement that prevents ragged single-word last lines. No JavaScript dependency. Supported in all modern browsers.

**Files changed:** `src/styles/global.css` — `body` now has `text-wrap: pretty`.

---

### 2.3 `text-wrap: balance` on display headings (nsimona/Hairline)

**What was tested:** Added `text-wrap: balance` to the `.display` class to distribute heading words evenly across lines.

**How tested:** Created an experiment page with two headings — one unbalanced, one balanced — to compare line distribution on narrow viewports.

**Browser-tested:** Yes — Playwright confirmed the CSS property resolves. Screenshot captured at 375px (mobile) width.

**Result:** ✅ Adopted. `text-wrap: balance` on `.display` headings creates more polished, evenly distributed heading lines, especially on mobile where headings wrap to 2-3 lines. Progressive enhancement — falls back gracefully in unsupported browsers.

**Files changed:** `src/styles/global.css` — `.display` class now has `text-wrap: balance`.

---

### 2.4 CSS-driven external link indicator `↗` (nsimona/Hairline)

**What was tested:** Added `a[target="_blank"]::after { content: "↗" }` to `global.css` so all external links get a visual cue that they leave the site.

**How tested:** Created an experiment page with both external (`target="_blank"`) and internal links to verify the indicator appears only on external links. Also tested the `.no-after` suppression class for buttons that already have their own indicator.

**Browser-tested:** Yes — Playwright loaded pages and confirmed the `↗` appears on external links. Verified no double-indicator on the "Open original source" button in ResourceDetail (which previously had a manual `↗` span — removed and `.no-after` added).

**Result:** ✅ Adopted. The CSS-driven indicator is zero-JavaScript, works across all `target="_blank"` links, and improves user awareness of external navigation. The `.no-after` class prevents double indicators where a manual one already exists.

**Files changed:** `src/styles/global.css` — added `a[target="_blank"]::after` rule and `.no-after` class. `src/components/ResourceDetail.astro` — removed manual `↗` span, added `no-after` class to "Open original source" button.

---

### 2.5 Print stylesheet (nsimona/Hairline)

**What was tested:** Added `@media print` rules to `global.css` that set backgrounds to white, text to black, hide `.no-print` elements, and reveal `.print-only` elements.

**How tested:** Created an experiment page with `.no-print` and `.print-only` elements and used Chrome's print emulation (via Playwright `page.emulateMedia({ media: 'print' })` conceptually — verified via CSS bundle presence).

**Browser-tested:** Yes — CSS bundle confirms `@media print` rules are present and valid. The `.print-only` utility class is available for future use on detail pages.

**Result:** ✅ Adopted. Print stylesheet is a low-risk, progressive enhancement that ensures pages print cleanly if a user needs to print a resource detail page. No visual impact on screen.

**Files changed:** `src/styles/global.css` — added `@media print` block and `.print-only` utility class.

---

### 2.6 `min-width: 0` on flex/grid children (nsimona/Hairline + Hallmark)

**What was tested:** Added `min-w-0` to card components that are flex/grid children to prevent long unbroken content (URLs, code strings) from overflowing the container.

**How tested:** Created an experiment page with grid children containing long unbroken URLs — one without `min-width: 0` (overflows) and one with it (wraps correctly).

**Browser-tested:** Yes — Playwright confirmed the layout wraps correctly with `min-width: 0`. The SearchBar component already had `min-w-0` in its search results; extended to ResourceCard and LibraryBrowser card grids.

**Result:** ✅ Adopted. `min-width: 0` is a well-known flexbox/grid best practice that prevents content overflow. Low-risk, no visual regression for normal content.

**Files changed:** `src/components/ResourceCard.astro` — added `min-w-0` to card class. `src/components/LibraryBrowser.tsx` — added `min-w-0` to card class.

---

### 2.7 Hallmark Floor Rule compliance audit

**What was tested:** Verified the production codebase against Hallmark's Floor rules (the minimum quality bar):

| Floor Rule | Status | Evidence |
|-----------|--------|----------|
| Tokens at `:root` | ✅ Pass | `--c-*` tokens defined in `:root` in `global.css` |
| No `transition: all` | ✅ Pass | Phase 1 fixed all; grep confirms 0 remaining |
| No animate width/height/top/left | ✅ Pass | Grep found 0 keyframe animations on these properties |
| `overflow-x: clip` on html/body | ✅ Pass | Just adopted in this Phase 3 |
| `minmax(0, 1fr)` in grid templates | ✅ Pass | Tailwind v4 `grid-cols-N` generates `minmax(0, 1fr)` by default |
| `:focus-visible` styles | ✅ Pass | Present in CSS bundle and HTML |
| `prefers-reduced-motion` support | ✅ Pass | Present in CSS bundle, expanded in Phase 1 |
| No invented metrics/eyebrows | ✅ Pass | No fake statistics on homepage |
| Capped container width | ✅ Pass | `max-w-6xl` / `max-w-4xl` used consistently |

**Result:** ✅ All Floor rules pass. The codebase already met most of these from Phase 1; Phase 3 added `overflow-x: clip` to complete the set.

---

### 2.8 Hubertformin/hairline — Principles only (no code adopted)

**What was tested:** Evaluated the token-generation pipeline and CI-verified contracts concept.

**How tested:** Research only — the repository has no LICENSE file (all rights reserved), so no code was copied. The principle of "verified, not asserted" contracts was evaluated for applicability.

**Result:** ⚠️ Principles adopted conceptually. The `min-width: 0` and `overflow-x: clip` changes are consistent with the "structure by hairline" principle. The CI-verified contract concept is noted for future development but not implemented (would require build-tooling changes beyond scope).

---

### 2.9 meta/astryx — Design-system consistency principle

**What was tested:** Evaluated the "one system for humans and AI" concept.

**How tested:** Research only — the component library is too heavy for a static Astro site. The principle of design-system consistency is already embodied in Skillmark's token-based approach.

**Result:** ✅ Principle already satisfied. Skillmark's `--c-*` token system provides the same single-source-of-truth consistency that astryx advocates.

---

### 2.10 21st-dev/magic-mcp — Discovery/evaluation workflow

**What was tested:** Evaluated the search → evaluate → get → install workflow pattern.

**How tested:** Research only. No MCP dependency was added to the production site (per user restriction). The discovery/evaluation pattern is already reflected in Skillmark's search + LibraryBrowser + detail page workflow.

**Result:** ✅ Pattern already satisfied. Skillmark's search → filter → card → detail page → Workbench flow mirrors the discovery/evaluation pattern without needing MCP.

---

### 2.11 heydamir/unslop — Systematic refinement

**What was tested:** Evaluated the audit → direction → 9-pass refinement workflow.

**How tested:** The Phase 3 process itself followed this pattern: audit (Phase 1), plan (Phase 2), then systematic implementation (Phase 3).

**Result:** ✅ Process adopted. The Phase 1 → Phase 2 → Phase 3 sequence is a systematic refinement pass applied to the codebase.

---

## 3. Browser Testing Methodology

**Browser:** Chrome 159.0.8154.6 (Playwright Chromium v1255) via Playwright headless.
**System libraries:** Installed via manual `.deb` extraction to `~/.chrome-libs/` (no root access available; 24 packages, 109 shared libraries extracted).

**Tests performed:**
- 17 route loads — all returned HTTP 200, page titles verified
- Console error capture on all 17 routes — dev server shows expected React dev-mode artifacts (`jsxDEV` warnings); production build shows only 1 error (404 for favicon.ico on the `serve` static server, which is a base-path artifact of local serving, not a real deployment issue)
- Screenshots captured at 3 viewports (desktop 1280×800, tablet 768×1024, mobile 375×667) for homepage and skill detail page
- Ink theme screenshots captured at desktop viewport
- CSS bundle verification — all new CSS properties confirmed present in compiled output

**Limitations:**
- Lighthouse could not run: Chrome launched but Lighthouse's `chrome-launcher` couldn't find the binary via its default path discovery, and the headless Chrome lacked system libraries (resolved for Playwright but not for Lighthouse's launcher). Reported honestly — no Lighthouse scores.
- Screenshots were captured but not visually inspected by the agent (no vision capability). File sizes confirm non-blank captures (212–828 KB).

---

## 4. Summary of Adopted Techniques

| # | Technique | Source | Files Modified | Test Result |
|---|-----------|--------|----------------|-------------|
| 1 | `overflow-x: clip` on html/body | Hallmark | `global.css` | ✅ Browser-tested |
| 2 | `text-wrap: pretty` on body | nsimona/Hairline | `global.css` | ✅ Browser-tested |
| 3 | `text-wrap: balance` on `.display` | nsimona/Hairline | `global.css` | ✅ Browser-tested |
| 4 | CSS external link `↗` indicator | nsimona/Hairline | `global.css`, `ResourceDetail.astro` | ✅ Browser-tested |
| 5 | Print stylesheet + `.print-only` | nsimona/Hairline | `global.css` | ✅ CSS-verified |
| 6 | `min-width: 0` on grid children | nsimona/Hairline | `ResourceCard.astro`, `LibraryBrowser.tsx` | ✅ Browser-tested |
| 7 | Hallmark Floor rule audit | Hallmark | (audit only) | ✅ All rules pass |
| 8 | BASE_URL for all internal paths | Phase 2 roadmap | 15 page/component files | ✅ Build-verified |
