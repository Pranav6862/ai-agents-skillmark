# Cursor

The Cursor plugin marketplace in this repository contains the Core pack
(`skillmark-core`, 24 workflow skills). Third-party skills are installed with
the `skills` CLI: Cursor marketplace entries can only point at a whole plugin
folder, not at selected skills in someone else's repository.

## Install the Core plugin

```
# In a Cursor session
/plugin marketplace add Pranav6862/ai-agents-skillmark
/plugin install skillmark-core@agent-skillmark
```

## Install with npx skills

Requires Node.js 22.20+. For a third-party skill, copy the command from its page
on the site and add `-a cursor`. For a Core skill:

```bash
npx skills add Pranav6862/ai-agents-skillmark --skill <skill-name> -a cursor
```

## Global install

```bash
npx skills add Pranav6862/ai-agents-skillmark --skill <skill-name> -g -a cursor
```

## How it works

The marketplace catalog lives at `.cursor-plugin/marketplace.json` and points at
`core/`, whose manifest is `core/.cursor-plugin/plugin.json`. Both follow
Cursor's [published schemas](https://github.com/cursor/plugins/tree/main/schemas).

## Updates

```bash
npx skills update
```

## Removal

```bash
# Skills installed with the skills CLI (add -g for a global install)
npx skills remove <skill-name> -a cursor
```

A plugin installed through Cursor is removed from Cursor's plugin settings.
