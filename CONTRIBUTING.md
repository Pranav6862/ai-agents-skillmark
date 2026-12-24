# Contributing to Agent Skillmark

Thanks for your interest in contributing. This guide covers everything you
need to make a change without breaking things.

## Getting set up

```bash
npm install
npm run dev
```

The dev server runs at `http://localhost:4321`. All pages rebuild
automatically when you save.

## Before you start

1. **Check existing issues** — your idea may already be tracked.
2. **Open an issue** for new features or large changes so we can discuss
   direction before you write code.
3. **Keep changes focused** — one feature or fix per pull request.

## How to make changes

### Adding a resource

The data lives in `src/data/resources.json`. Add a new entry:

```json
{
  "id": "skill-your-skill-name",
  "slug": "your-skill-name",
  "type": "skill",
  "title": "Your Skill Name",
  "category": "Developer",
  "description": "What this skill does, in one or two sentences.",
  "sourceUrl": "https://github.com/owner/repo",
  "installCommand": "npx skills add https://github.com/owner/repo --skill your-skill-name",
  "author": "owner",
  "authorUrl": "https://github.com/owner",
  "license": "MIT",
  "platform": "Claude Code",
  "verification": "community",
  "tags": ["tag1", "tag2"]
}
```

It automatically appears on the skill page, commands index, search, and
collection pages.

Then check that the skill exists upstream and regenerate the manifest and
plugin marketplaces, and commit the result:

```bash
node scripts/resolve-skill-paths.mjs
node scripts/sync.mjs
node scripts/validate.mjs
```

### Adding a video prompt

Add an entry to the `VIDEO_PROMPTS` array in
`src/pages/video-prompts/index.astro`:

```js
{
  slug: "your-prompt-slug",
  title: "Your Prompt Title",
  description: "One-sentence description.",
  prompt: "The full prompt text here...",
}
```

### Adding a briefing

Add an entry to `src/data/briefings.json`:

```json
{
  "title": "Briefing title",
  "summary": "One or two sentences.",
  "date": "2026-12-01",
  "tag": "Standard",
  "sourceUrl": "https://..."
}
```

### Modifying components

- **Astro components** (`.astro`) handle static layout and pages.
- **React components** (`.tsx`) handle interactive islands.
- **Global styles** live in `src/styles/global.css` — use CSS custom
  properties (`var(--c-text)`, `var(--c-accent)`, etc.) for colors so
  both dark and light themes work.
- **Animation classes** use the `sm-` prefix — never rename them to
  generic names.

## Code standards

- **Don't break existing functionality.** Run `npm run build` and verify
  all pages return 200 before submitting.
- **Write original copy.** Never reproduce competitor wording. Attribute
  facts (author, source URL) — that's fine. Copying text is not.
- **Keep comments useful.** Comment *why*, not *what*. Remove comments
  that reference other projects or copying — this is our code.
- **Keep it simple.** No over-engineering. A focused, readable change is
  better than a clever, complex one.

## Pull request checklist

- [ ] `npm run build` succeeds with no errors
- [ ] Changed pages load correctly (HTTP 200)
- [ ] No secrets, keys, or credentials in the code
- [ ] No competitor-sourced text or code
- [ ] Comments are clean and useful
- [ ] New content added to the correct data file

## Reporting issues

Use the issue tracker for bugs and feature requests. For security
vulnerabilities, use GitHub's private security advisory reporting —
**do not** open a public issue.
