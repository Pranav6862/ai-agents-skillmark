# Agent Skillmark

A curated, verified library of AI agent skills, prompts, commands and video
prompts — built to be fast, honest, and copy-paste ready. No account, no
tracking, no noise.

![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![Astro](https://img.shields.io/badge/Astro-5-2a2a2a?logo=astro&logoColor=white)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38bdf8?logo=tailwindcss&logoColor=white)
![Types](https://img.shields.io/badge/TypeScript-ready-3178c6?logo=typescript&logoColor=white)

**[Browse the library →](https://pranav6862.github.io/ai-agents-skillmark/)**

## What's in the library

- **Skills** — production-grade engineering skills for AI coding agents (TDD,
  code review, debugging, performance, accessibility, and more)
- **Prompts** — ready-to-use prompt templates with editable variables
- **Commands** — unified install-command index across all resources
- **Video prompts** — copy-paste prompts tuned for Higgsfield, Runway and
  general video generation tools, with inline edit and copy
- **Briefings** — short, fast news digest of the agent skills ecosystem
- **Collections** — hand-picked sets with real selection criteria
- **Blog** — practical list-style posts on skills, prompts and MCP servers

## Tech stack

- **Astro 5** — static site generator
- **React 19** — interactive islands (search, bookmarks, workbench, intro)
- **Three.js / React Three Fiber** — cinematic intro particle system
- **Tailwind CSS 4** — utility-first styling with CSS custom properties
- **FlexSearch** — client-side search, no server needed

## Getting started

```bash
# Install dependencies
npm install

# Start dev server (http://localhost:4321)
npm run dev

# Build for production
npm run build

# Preview the production build
npm run preview

# Serve the built dist/ with a minimal static server
npm start
```

Requires Node.js 20+.

## Project structure

```
src/
├── components/        # Reusable components (Astro + React)
│   ├── ParticleIntro.tsx   # Cinematic intro overlay
│   ├── Workbench.tsx       # Interactive prompt workbench
│   ├── SearchBar.astro     # Client-side search
│   ├── LibraryBrowser.tsx  # Resource grid with filters
│   ├── ResourceDetail.astro # Skill/resource detail page
│   └── ...
├── data/              # All content data (source of truth)
│   ├── resources.json      # Resource library + collections + guides
│   ├── resources.ts        # TypeScript re-export
│   ├── briefings.json      # News digest items
│   ├── blog.json           # Blog posts
│   ├── platforms.ts        # Platform pages
│   └── topics.ts           # Topic pages
├── pages/             # Routes (file-based routing)
│   ├── index.astro         # Home
│   ├── skills/             # Skill listing + detail pages
│   ├── commands/           # Unified install index
│   ├── briefings/          # News digest
│   ├── video-prompts/      # Video prompt library
│   ├── collections/        # Curated collections
│   ├── blog/               # Blog
│   └── ...
├── layouts/
│   └── BaseLayout.astro    # Shared layout (head, nav, footer, scripts)
├── lib/
│   └── utils.ts            # Shared utilities
└── styles/
    └── global.css          # Global styles, CSS variables, animations
```

## Data model

`src/data/resources.json` is the **source of truth** for all resources.
Each entry has:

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

To add a new resource, add an entry to `resources.json` and it appears
automatically across skills, commands, collections and the search index.

## Adding new content

### Adding a skill
1. Add an entry to `src/data/resources.json`
2. Set `type: "skill"`, `slug`, `title`, `sourceUrl`, `installCommand`
3. The skill page, install command index, search, and collection pages
   all update automatically

### Adding a video prompt
1. Add an entry to the `VIDEO_PROMPTS` array in
   `src/pages/video-prompts/index.astro`
2. Set `slug`, `title`, `description`, and `prompt`

### Adding a briefing
1. Add an entry to `src/data/briefings.json`
2. Set `title`, `summary`, `date`, `tag`, `sourceUrl`

## Skillmark Core

Agent Skillmark ships an original collection of interconnected workflow
skills — **Skillmark Core** — covering the full software development
lifecycle: Discover → Scope → Design → Execute → Validate → Inspect →
Deliver, plus standalone skills for debugging, testing, review, security,
performance, documentation and technical debt.

A separate **Anti-Slop Pack** collects the UI/UX and design-quality
skills into one installable set.

### Install the full Core Pack

```
npx skills add Pranav6862/ai-agents-skillmark \
  --skill skillmark-discover \
  --skill skillmark-scope \
  --skill skillmark-design \
  --skill skillmark-execute \
  --skill skillmark-validate \
  --skill skillmark-inspect \
  --skill skillmark-deliver \
  --skill skillmark-debug \
  --skill skillmark-testing \
  --skill skillmark-review \
  --skill skillmark-security \
  --skill skillmark-performance \
  --skill skillmark-document \
  --skill skillmark-debt \
  --skill skillmark-ui-review \
  --skill skillmark-anti-slop \
  --skill skillmark-design-system \
  --skill skillmark-responsive \
  --skill skillmark-accessibility \
  --skill skillmark-motion \
  --skill skillmark-frontend-quality \
  --skill skillmark-ui-implementation \
  --skill skillmark-interface-states \
  --skill skillmark-state-management \
  -a claude-code
```

### Install the Anti-Slop Pack (10 UI/UX skills)

```
npx skills add Pranav6862/ai-agents-skillmark \
  --skill skillmark-ui-review \
  --skill skillmark-anti-slop \
  --skill skillmark-design-system \
  --skill skillmark-responsive \
  --skill skillmark-accessibility \
  --skill skillmark-motion \
  --skill skillmark-frontend-quality \
  --skill skillmark-ui-implementation \
  --skill skillmark-interface-states \
  --skill skillmark-state-management \
  -a claude-code
```

### Install a single skill

```
npx skills add Pranav6862/ai-agents-skillmark --skill skillmark-discover
```

### Claude Code plugin

```
/plugin marketplace add Pranav6862/ai-agents-skillmark
/plugin install skillmark-core@agent-skillmark
```

The skill source files live in `core/skills/<slug>/SKILL.md`. Each skill
follows the Agent Skills format with `name` and `description` frontmatter.

## Install as a plugin

Agent Skillmark exposes a Claude Code plugin marketplace. Add it directly:

```
/plugin marketplace add Pranav6862/ai-agents-skillmark
```

The marketplace metadata lives in `.claude-plugin/marketplace.json` and
lists every available skill with its source repository and install path.

## Licensing & attribution

Third-party skills and resources are hosted under their original MIT
licenses. Copyright notices are preserved and attributed to their authors.
Every resource page links to the source repository and its LICENSE file.

This project's own code is released under the MIT License.

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](./CONTRIBUTING.md) for
guidelines.

## Contributors

- [Pranav](https://github.com/Pranav6862)
