# OpenAI Codex

Codex reads skills from `.agents/skills/` directories. Agent Skillmark
skills follow the open Agent Skills spec (`SKILL.md` with `name` and
`description` frontmatter), so they work with Codex directly.

## Install with npx skills

The `skills` CLI (Node.js 22.20+) supports Codex as a target agent. These
commands install Core skills; for a third-party skill, copy the command from its
page on the site and add `-a codex`.

```bash
# Install a specific skill for Codex
npx skills add Pranav6862/ai-agents-skillmark --skill <skill-name> -a codex

# Install globally
npx skills add Pranav6862/ai-agents-skillmark --skill <skill-name> -g -a codex
```

## Manual installation

Skills are plain folders. From a clone of this repository, copy a Core skill
into Codex's skills directory:

```bash
# User-level (available in every repo)
mkdir -p ~/.agents/skills
cp -r core/skills/<skill-name> ~/.agents/skills/

# Project-level (.agents/skills in your own project)
mkdir -p /path/to/your-project/.agents/skills
cp -r core/skills/<skill-name> /path/to/your-project/.agents/skills/
```

## Skill directory structure

```
.agents/skills/<skill-name>/
├── SKILL.md          Required: name + description + instructions
├── scripts/          Optional: executable helpers
├── references/       Optional: documentation
└── assets/           Optional: templates and resources
```

## Updates

Re-run the install command to pull the latest version:

```bash
npx skills add Pranav6862/ai-agents-skillmark --skill <skill-name> -a codex
```

## Removal

```bash
rm -rf .agents/skills/<skill-name>
# or
rm -rf ~/.agents/skills/<skill-name>
```

## Notes

- Codex scans `.agents/skills/` from the current directory up to the
  repository root, plus `$HOME/.agents/skills/` for user-level skills.
- Skill names must match the `name` field in `SKILL.md`.
- Codex follows symlinked skill folders, so you can symlink from a shared
  checkout.
