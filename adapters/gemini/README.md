# Gemini CLI

Gemini CLI supports the standard Agent Skills format (`SKILL.md`).
Agent Skillmark skills work with Gemini CLI through the `skills` CLI.

## Install with npx skills

```bash
# Install a specific skill for Gemini CLI
npx skills add Pranav6862/ai-agents-skillmark --skill <skill-name> -a gemini-cli

# Install globally
npx skills add Pranav6862/ai-agents-skillmark --skill <skill-name> -g -a gemini-cli
```

## Install all skills

```bash
npx skills add Pranav6862/ai-agents-skillmark --skill '*' -a gemini-cli -y
```

## How it works

Gemini CLI reads skills from standard agent skills directories. The `skills`
CLI handles placement into the correct directory for Gemini CLI automatically.

## Updates

```bash
npx skills add Pranav6862/ai-agents-skillmark --skill <skill-name> -a gemini-cli
```

## Removal

Remove the skill directory from Gemini CLI's skills location:

```bash
rm -rf ~/.gemini/skills/<skill-name>
```

## Notes

- Requires Node.js 22+ and the `skills` CLI (`npx skills`).
- Skills follow the open Agent Skills spec: a folder with `SKILL.md`
  containing `name` and `description` frontmatter.
- Check [Gemini CLI documentation](https://github.com/google/gemini-cli)
  for the current skills directory path.
