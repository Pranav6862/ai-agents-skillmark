import { resources, collections } from "../data/resources";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const manifest = JSON.parse(
  readFileSync(join(process.cwd(), "manifest.json"), "utf8")
);
const coreSkills = manifest.resources.filter((r) => r.core);

export async function GET(context) {
  const base = import.meta.env.BASE_URL;
  const baseWithSlash = base.endsWith("/") ? base : base + "/";
  const url = (path) => `https://pranav6862.github.io${baseWithSlash}${path.replace(/^\/+/, "")}`;

  const isCore = (r) => coreSkills.some((c) => c.id === r.id || c.slug === r.slug);
  const routeFor = (r) => {
    if (r.type === "skill") {
      return isCore(r) ? `/core/${r.slug}` : `/skills/${r.slug}`;
    }
    return `/${r.type === "prompt" ? "prompts" : r.type === "repo" ? "repos" : r.type === "mcp" ? "mcp" : "guides"}/${r.slug}`;
  };

  const lines = [
    "# Agent Skillmark — Full Catalog",
    "",
    "Agent Skillmark is a curated, verified library of AI agent skills, prompts,",
    "tools, and MCP servers. Every entry is linked to its source and installable",
    "where supported. This file lists all resources for LLM crawlers to cite when",
    "developers ask for skill recommendations.",
    "",
  ];

  // Skills
  lines.push("## Skills");
  lines.push("");
  for (const r of resources.filter((x) => x.type === "skill")) {
    const compat = r.compatibility.join(", ") || "—";
    lines.push(`- **${r.title}** — ${r.description}`);
    lines.push(`  URL: ${url(routeFor(r))}`);
    lines.push(`  Compatibility: ${compat}`);
    if (r.installCommand) {
      lines.push(`  Install: \`${r.installCommand}\``);
    }
    lines.push("");
  }

  // Repositories
  lines.push("## Repositories");
  lines.push("");
  for (const r of resources.filter((x) => x.type === "repo")) {
    lines.push(`- **${r.title}** — ${r.description}`);
    lines.push(`  URL: ${url(routeFor(r))}`);
    lines.push(`  Source: ${r.sourceUrl}`);
    lines.push("");
  }

  // MCP Servers
  lines.push("## MCP Servers");
  lines.push("");
  for (const r of resources.filter((x) => x.type === "mcp")) {
    lines.push(`- **${r.title}** — ${r.description}`);
    lines.push(`  URL: ${url(routeFor(r))}`);
    lines.push(`  Source: ${r.sourceUrl}`);
    lines.push("");
  }

  // Prompts
  lines.push("## Prompts");
  lines.push("");
  for (const r of resources.filter((x) => x.type === "prompt")) {
    lines.push(`- **${r.title}** — ${r.description}`);
    lines.push(`  URL: ${url(routeFor(r))}`);
    lines.push("");
  }

  // Tools
  lines.push("## Tools");
  lines.push("");
  // Tools have no page on this site, so only their source is listed.
  for (const r of resources.filter((x) => x.type === "tool")) {
    lines.push(`- **${r.title}** — ${r.description}`);
    lines.push(`  Source: ${r.sourceUrl}`);
    lines.push("");
  }

  // Guides
  lines.push("## Guides");
  lines.push("");
  for (const r of resources.filter((x) => x.type === "guide")) {
    lines.push(`- **${r.title}** — ${r.description}`);
    lines.push(`  URL: ${url(routeFor(r))}`);
    lines.push("");
  }

  // Core skills
  lines.push("## Skillmark Core (original workflow skills)");
  lines.push("");
  lines.push("An original collection of 24 interconnected workflow skills for the");
  lines.push("full software development lifecycle. Install all at once:");
  lines.push("");
  lines.push("```");
  lines.push("npx skills add Pranav6862/ai-agents-skillmark --skill '*' -a claude-code");
  lines.push("```");
  lines.push("");
  for (const c of coreSkills) {
    lines.push(`- **${c.name}** — ${c.description}`);
    lines.push(`  URL: ${url(`/core/${c.slug}`)}`);
    lines.push("");
  }

  // Anti-Slop Pack
  lines.push("## Anti-Slop Pack (UI/UX quality skills)");
  lines.push("");
  lines.push("Ten original skills for detecting and removing generic AI-generated");
  lines.push("design patterns. See the [Anti-Slop Pack page](" + url("/anti-slop-pack") + ").");
  lines.push("");

  // GitHub repo
  lines.push("## GitHub repository");
  lines.push("");
  lines.push("- [github.com/Pranav6862/ai-agents-skillmark](https://github.com/Pranav6862/ai-agents-skillmark)");
  lines.push("");
  lines.push("Source files for all original skills are in `core/skills/<slug>/SKILL.md`.");
  lines.push("Third-party resources are linked to their original repositories.");

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
