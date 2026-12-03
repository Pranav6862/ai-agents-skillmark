export interface PlatformInfo {
  slug: string;
  name: string;
  blurb: string;
}

export const PLATFORMS: PlatformInfo[] = [
  {
    slug: "claude-code",
    name: "Claude Code",
    blurb:
      "Verified skills and prompts for Claude Code — the agentic coding tool from Anthropic. Copy-paste install, one-command setup, and prompts that make Claude Code reason before it renders.",
  },
  {
    slug: "cursor",
    name: "Cursor",
    blurb:
      "Curated skills and prompts for Cursor, the AI-first code editor. Skills that hold up across Cursor's tab-based workflow, plus prompts for review, design and refactoring.",
  },
  {
    slug: "codex",
    name: "Codex",
    blurb:
      "Verified skills and prompts for Codex, OpenAI's coding agent. Skills that fit Codex's CLI workflow, plus prompts for review, testing and documentation generation.",
  },
  {
    slug: "gemini-cli",
    name: "Gemini CLI",
    blurb:
      "Skills and prompts for Google's Gemini CLI coding agent. Copy-paste install commands and prompts tuned for Gemini's strengths in refactoring and large-codebase navigation.",
  },
  {
    slug: "github-copilot",
    name: "GitHub Copilot",
    blurb:
      "Skills and prompts that extend GitHub Copilot's IDE workflow. Prompts for review, design refinement and refactoring that complement Copilot's inline suggestions.",
  },
  {
    slug: "claude-ai",
    name: "Claude",
    blurb:
      "Skills and prompts for the Claude web app. Skills that work in Claude's conversational flow, plus prompts for analysis, writing and reasoning tasks.",
  },
  {
    slug: "chatgpt",
    name: "ChatGPT",
    blurb:
      "Skills and prompts for ChatGPT. Prompts tuned for ChatGPT's conversational model, from brainstorming to structured analysis and step-by-step problem solving.",
  },
  {
    slug: "gemini",
    name: "Gemini",
    blurb:
      "Skills and prompts for the Gemini web app. Prompts that leverage Gemini's multimodal strengths, from visual analysis to long-context document work.",
  },
  {
    slug: "claude-desktop",
    name: "Claude Desktop",
    blurb:
      "Skills and prompts for Claude Desktop. Prompts that work well in Claude Desktop's chat interface for research, writing and analysis tasks.",
  },
  {
    slug: "claude-api",
    name: "Claude API",
    blurb:
      "Skills and prompts for the Claude API. Developer-focused prompts for building with the Anthropic API, from function calling to prompt engineering.",
  },
  {
    slug: "opencode",
    name: "OpenCode",
    blurb:
      "Skills and prompts for OpenCode, the open-source terminal coding agent. Skills that fit OpenCode's workflow, plus prompts for review and refactoring.",
  },
  {
    slug: "copilot",
    name: "Copilot CLI",
    blurb:
      "Skills and prompts for Copilot CLI, GitHub's terminal agent. Skills and prompts that complement Copilot CLI's command-line workflow for coding tasks.",
  },
];
