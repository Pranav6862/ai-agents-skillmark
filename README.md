<div align="center">

<img src="assets/readme/banner.svg" alt="Agent Skillmark — AI agent skills, MCP servers, prompts and web tools" width="100%" />

```text
███████╗██╗  ██╗██╗██╗     ██╗     ███╗   ███╗ █████╗ ██████╗ ██╗  ██╗
██╔════╝██║ ██╔╝██║██║     ██║     ████╗ ████║██╔══██╗██╔══██╗██║ ██╔╝
███████╗█████╔╝ ██║██║     ██║     ██╔████╔██║███████║██████╔╝█████╔╝ 
╚════██║██╔═██╗ ██║██║     ██║     ██║╚██╔╝██║██╔══██║██╔══██╗██╔═██╗ 
███████║██║  ██╗██║███████╗███████╗██║ ╚═╝ ██║██║  ██║██║  ██║██║  ██╗
╚══════╝╚═╝  ╚═╝╚═╝╚══════╝╚══════╝╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝
```

### A curated, verified index of AI agent skills, MCP servers, prompts, and web tools.

Fast, honest, and copy-paste ready. No account, no tracking, no noise.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Astro](https://img.shields.io/badge/Astro-5-2a2a2a?logo=astro&logoColor=white)](https://astro.build)
[![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=black)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-ready-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)

[**Browse the library →**](https://pranav6862.github.io/ai-agents-skillmark/)

<br>

| **268** | **6** | **38** | **0** |
|:--:|:--:|:--:|:--:|
| resources verified | curated collections | interactive workbenches | accounts required |

<br>

[![Build a better website](https://img.shields.io/badge/%E2%86%92_Build_a_better_website-f59e0b?style=flat-square&labelColor=0c0a08)](https://pranav6862.github.io/ai-agents-skillmark/ui-ux) [![Apple Design](https://img.shields.io/badge/%E2%86%92_Apple_Design-f59e0b?style=flat-square&labelColor=0c0a08)](https://pranav6862.github.io/ai-agents-skillmark/skills/apple-design) [![Install a skill](https://img.shields.io/badge/%E2%86%92_Install_a_skill-f59e0b?style=flat-square&labelColor=0c0a08)](https://pranav6862.github.io/ai-agents-skillmark/skills) [![Set up MCP servers](https://img.shields.io/badge/%E2%86%92_Set_up_MCP_servers-f59e0b?style=flat-square&labelColor=0c0a08)](https://pranav6862.github.io/ai-agents-skillmark/mcp) [![Write better prompts](https://img.shields.io/badge/%E2%86%92_Write_better_prompts-f59e0b?style=flat-square&labelColor=0c0a08)](https://pranav6862.github.io/ai-agents-skillmark/prompts) [![Explore open source](https://img.shields.io/badge/%E2%86%92_Explore_open_source-f59e0b?style=flat-square&labelColor=0c0a08)](https://pranav6862.github.io/ai-agents-skillmark/repos)

[Index](#-index) · [Stack](#-stack) · [Quick start](#-quick-start) · [Architecture](#-architecture) · [Data model](#-data-model)

</div>

---

## ✨ Why Skillmark

- 🔍 **Verified** — each entry carries a verification status.
- 📋 **Copy-paste ready** — install commands and prompts you can use straight away.
- 🔒 **Private by default** — no accounts, no tracking, search runs in your browser.
- ⚡ **Fast** — a static site with 340+ pre-rendered pages.

## 🗂️ Index

| Section | Route | What's inside |
|---|---|---|
| **Core** | `/core` | Skillmark's own first-party engineering & UI/UX skills |
| **Skills** | `/skills` | Production-grade skills for Claude Code, Cursor, Codex, and Gemini CLI |
| **UI/UX** | `/ui-ux` | Anti-slop design systems, motion, and frontend quality skills |
| **Repos** | `/repos` | High-signal GitHub repositories for agent workflows |
| **MCP** | `/mcp` | Verified Model Context Protocol servers |
| **Web Tools** | `/web-tools` | Curated UI/UX libraries, shaders, inspiration, and stack tools |
| **Prompts & Video** | `/prompts`, `/video-prompts` | Editable prompt templates |
| **Commands** | `/commands` | Unified install-command index across all resources |
| **Briefings & Blog** | `/briefings`, `/blog` | Ecosystem updates and practical guides |

## 🧰 Stack

| Layer | Technology |
|---|---|
| Framework | **Astro 5** (static, 340+ pre-rendered pages) |
| Islands | **React 19** (search, workbench, bookmarks, metal pills) |
| 3D / Shaders | **Three.js** / React Three Fiber / `metal-fx` |
| Styling | **Tailwind CSS 4** + CSS custom properties |
| Search | **FlexSearch** (100% client-side, zero backend) |

## 🚀 Quick start

Requires **Node.js 22+** (the version CI uses).

```bash
# Install dependencies
npm install

# Sync manifest & public/skills.json
node scripts/sync.mjs

# Validate all resources & links
node scripts/validate.mjs

# Start dev server (http://localhost:4321)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🏗️ Architecture

```text
src/
├── components/         # Astro + React UI islands
│   ├── Nav.astro           # Responsive header + search + theme toggle
│   ├── MetalPill.tsx       # Theme-aware WebGL gold pill
│   ├── LibraryBrowser.tsx  # Filterable resource grid
│   ├── Workbench.tsx       # Interactive prompt workbench
│   └── ...
├── data/               # Source of truth
│   ├── resources.json      # Skills, repos, MCPs, prompts, collections, guides
│   ├── briefings.json      # Ecosystem news digest
│   ├── blog.json           # Articles
│   └── platforms.ts        # Platform-specific pages
├── pages/              # File-based routes (340+ static pages)
│   ├── web-tools/          # Web Tools (/web-tools)
│   ├── skills/             # Skill index + detail pages
│   ├── core/               # First-party Skillmark Core skills
│   ├── mcp/                # MCP server directory
│   └── ...
├── layouts/
│   └── BaseLayout.astro    # Head, SEO/JSON-LD, nav, footer, 3D tilt handler
└── styles/
    └── global.css          # Design tokens, ink/paper themes, animations
```

## 🧾 Data model

`src/data/resources.json` is the **single source of truth**. Every entry follows:

```json
{
  "id": "skill-frontend-design",
  "slug": "frontend-design",
  "type": "skill",
  "title": "frontend-design",
  "category": "Design",
  "description": "...",
  "sourceUrl": "https://github.com/...",
  "installCommand": "npx skills add ...",
  "author": "anthropics",
  "authorUrl": "https://github.com/anthropics",
  "license": "MIT",
  "platform": "Claude Code",
  "verification": "official",
  "tags": ["frontend", "design"]
}
```

> 💡 After editing `resources.json`, run `node scripts/sync.mjs` and `node scripts/validate.mjs` before building.

---

<div align="center">

Built with Astro · [Browse the library →](https://pranav6862.github.io/ai-agents-skillmark/)

</div>
