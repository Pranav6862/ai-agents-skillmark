# Claude Code

Agent Skillmark provides a Claude Code plugin marketplace that exposes all
installable skills for Claude Code.

## Install the marketplace

Add the marketplace once, then install individual skills or plugins:

```bash
# Add the marketplace
claude plugin marketplace add Pranav6862/ai-agents-skillmark

# List available plugins
claude plugin list
```

## Install a skill

Install a specific skill by name from the marketplace:

```bash
claude plugin install <skill-name>@agent-skillmark
```

Or install all skills from a single source repository:

```bash
npx skills add Pranav6862/ai-agents-skillmark --skill <skill-name> -a claude-code
```

## Install globally

To make a skill available across all projects, use the `-g` flag:

```bash
npx skills add Pranav6862/ai-agents-skillmark --skill <skill-name> -g -a claude-code
```

## How it works

The marketplace catalog lives at `.claude-plugin/marketplace.json`. Each
plugin entry groups skills by their original source repository. Claude Code
fetches the actual `SKILL.md` content from the original GitHub repository —
Agent Skillmark does not redistribute third-party skill content.

## Updates

Re-run the install command to refresh a skill to its latest version:

```bash
npx skills add Pranav6862/ai-agents-skillmark --skill <skill-name> -a claude-code
```

Or use Claude Code's plugin update:

```bash
claude plugin update
```

## Removal

```bash
claude plugin uninstall <skill-name>@agent-skillmark
```

Or manually remove the skill directory:

```bash
rm -rf ~/.claude/skills/<skill-name>
```
