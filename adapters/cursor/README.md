# Cursor

Agent Skillmark provides a Cursor plugin marketplace that exposes all
installable skills for Cursor.

## Install the marketplace

```bash
# Add the marketplace (in a Cursor session or terminal)
/plugin marketplace add Pranav6862/ai-agents-skillmark
```

## Install a skill

```bash
# Install a specific skill
/plugin install <skill-name>@agent-skillmark

# Or from terminal
claude plugin install <skill-name>@agent-skillmark
```

## Install with npx skills

The `skills` CLI also supports Cursor:

```bash
npx skills add Pranav6862/ai-agents-skillmark --skill <skill-name> -a cursor
```

## Global install

```bash
npx skills add Pranav6862/ai-agents-skillmark --skill <skill-name> -g -a cursor
```

## How it works

The marketplace catalog lives at `.cursor-plugin/marketplace.json`. Each
plugin entry groups skills by their original source repository. Cursor
fetches the actual `SKILL.md` content from the original GitHub repository.

## Updates

```bash
npx skills add Pranav6862/ai-agents-skillmark --skill <skill-name> -a cursor
```

## Removal

```bash
claude plugin uninstall <skill-name>@agent-skillmark
```
