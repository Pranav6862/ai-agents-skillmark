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
    "# Agent Skillmark",
    "",
    "Agent Skillmark is a curated, verified library of AI agent skills, prompts,",
    "tools, and MCP servers — built to be fast, honest, and copy-paste ready.",
    "It ships an original collection of interconnected workflow skills (Skillmark",
    "Core) and a UI/UX quality pack (Anti-Slop Pack), all installable via the",
    "standard `npx skills` CLI.",
    "",
    "A complete catalog of every resource — skills, repos, MCP servers, prompts,",
    `tools and guides — is available at [llms-full.txt](${url("/llms-full.txt")}).`,
    "",
    "## Skillmark Core (original workflow skills)",
    "",
    "An original collection of interconnected workflow skills for the full",
    "software development lifecycle. Install all at once:",
    "",
    "```",
    "npx skills add Pranav6862/ai-agents-skillmark --skill '*' -a claude-code",
    "```",
    "",
  ];

  for (const c of coreSkills) {
    lines.push(`- [${c.name}](${url(`/core/${c.slug}`)}) — ${c.description}`);
  }

  lines.push("");
  lines.push("## Anti-Slop Pack (UI/UX quality skills)");
  lines.push("");
  lines.push("Ten original skills for detecting and removing generic AI-generated");
  lines.push("design patterns. See the [Anti-Slop Pack page](" + url("/anti-slop-pack") + ").");
  lines.push("");

  lines.push("## Top skills");
  lines.push("");
  const topSkills = resources
    .filter((r) => r.type === "skill" && !isCore(r))
    .sort((a, b) => (b.stars || 0) - (a.stars || 0))
    .slice(0, 20);
  for (const s of topSkills) {
    lines.push(`- [${s.title}](${url(routeFor(s))}) — ${s.description}`);
  }
  lines.push("");

  lines.push("## Repositories");
  lines.push("");
  for (const r of resources.filter((x) => x.type === "repo")) {
    lines.push(`- [${r.title}](${url(routeFor(r))}) — ${r.description}`);
    lines.push(`  Source: ${r.sourceUrl}`);
  }
  lines.push("");

  lines.push("## MCP Servers");
  lines.push("");
  for (const r of resources.filter((x) => x.type === "mcp")) {
    lines.push(`- [${r.title}](${url(routeFor(r))}) — ${r.description}`);
  }
  lines.push("");

  lines.push("## Prompts");
  lines.push("");
  for (const r of resources.filter((x) => x.type === "prompt")) {
    lines.push(`- [${r.title}](${url(routeFor(r))}) — ${r.description}`);
  }
  lines.push("");

  lines.push("## Collections");
  lines.push("");
  for (const c of collections) {
    lines.push(`- [${c.title}](${url(`/collections/${c.slug}`)}) — ${c.description}`);
  }
  lines.push("");

  lines.push("## Platforms");
  lines.push("");
  for (const p of ["claude-code", "cursor", "codex", "gemini-cli"]) {
    lines.push(`- [${p}](${url(`/platforms/${p}`)})`);
  }
  lines.push("");

  lines.push("## Guides");
  lines.push("");
  for (const r of resources.filter((x) => x.type === "guide")) {
    lines.push(`- [${r.title}](${url(routeFor(r))}) — ${r.description}`);
  }
  lines.push("");

  lines.push("## GitHub repository");
  lines.push("");
  lines.push("- [github.com/Pranav6862/ai-agents-skillmark](https://github.com/Pranav6862/ai-agents-skillmark)");
  lines.push("");

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
