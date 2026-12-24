# Claude Code

Agent Skillmark provides a Claude Code plugin marketplace that exposes all
installable skills for Claude Code.

## Install the marketplace

Add the marketplace once, then install plugins from it:

```bash
claude plugin marketplace add Pranav6862/ai-agents-skillmark

# List installed and available plugins
claude plugin list --available --json
```

A plugin is a group of skills, not a single skill: `skillmark-core` holds the
24 Core skills, and each third-party plugin holds the listed skills from one
source repository (for example `skillmark-anthropics-skills`).

```bash
claude plugin install skillmark-core@agent-skillmark
claude plugin install skillmark-anthropics-skills@agent-skillmark
```

Inside a Claude Code session the same commands are available as `/plugin`.

## Install a single skill

Use the `skills` CLI (Node.js 22.20+). For a third-party skill, copy the command
from its page on the site. For a Core skill:

```bash
npx skills add Pranav6862/ai-agents-skillmark --skill <skill-name> -a claude-code

# Or every Core skill at once
npx skills add Pranav6862/ai-agents-skillmark --skill '*' -a claude-code
```

## Install globally

To make a skill available across all projects, add the `-g` flag:

```bash
npx skills add Pranav6862/ai-agents-skillmark --skill <skill-name> -g -a claude-code
```

## How it works

The marketplace catalog lives at `.claude-plugin/marketplace.json`. Each
third-party plugin points at the folder of the original GitHub repository that
holds its skills, so Claude Code fetches the content from the author —
Agent Skillmark does not redistribute it. A listed skill that its repository
doesn't ship is left out of the catalog.

## Updates

```bash
# Plugins
claude plugin marketplace update agent-skillmark
claude plugin update <plugin-name>@agent-skillmark

# Skills installed with the skills CLI
npx skills update
```

## Removal

```bash
# Plugins
claude plugin uninstall <plugin-name>@agent-skillmark

# Skills installed with the skills CLI (add -g for a global install)
npx skills remove <skill-name> -a claude-code
```
