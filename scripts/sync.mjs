/**
 * Sync script — generates the distributable artifacts from the curated
 * resource data.
 *
 * Reads src/data/resources.json (single source of truth) and produces:
 *   - manifest.json            Central machine-readable resource manifest
 *   - .claude-plugin/marketplace.json  Claude Code plugin marketplace
 *   - .cursor-plugin/marketplace.json   Cursor plugin marketplace
 *
 * Run: node scripts/sync.mjs
 *
 * Generated files are reproducible — running the script again produces
 * identical output (stable ordering, no timestamps in content).
 */

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const DATA_FILE = join(ROOT, "src", "data", "resources.json");

const SITE_URL = "https://pranav6862.github.io";
const BASE_PATH = "/ai-agents-skillmark";
const REPO_URL = "https://github.com/Pranav6862/ai-agents-skillmark";

function readData() {
  return JSON.parse(readFileSync(DATA_FILE, "utf8"));
}

function writeJson(filePath, data) {
  writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
  console.log(`  ✓ ${filePath.replace(ROOT + "/", "")}`);
}

/** Parse a GitHub URL into { owner, repo }. */
function parseGithubUrl(url) {
  const m = url?.match(/github\.com[/:]([^/]+)\/([^/.]+)/);
  if (!m) return null;
  return { owner: m[1], repo: m[2] };
}

/** Determine if a resource is installable via npx skills add. */
function isInstallable(r) {
  return r.installCommand && r.installCommand.startsWith("npx skills add");
}

/** Build the install command for a resource, preferring GitHub shorthand. */
function buildInstallCommand(r) {
  const gh = parseGithubUrl(r.sourceUrl);
  if (gh) {
    return `npx skills add ${gh.owner}/${gh.repo} --skill ${r.slug}`;
  }
  return r.installCommand;
}

/** Build the install path for a resource within the repo. */
function installPath(r) {
  if (r.type === "skill") return `skills/${r.slug}`;
  if (r.type === "prompt") return `prompts/${r.slug}.md`;
  return null;
}

/** Build a manifest entry for a resource. */
function manifestEntry(r) {
  const gh = parseGithubUrl(r.sourceUrl);
  const installable = isInstallable(r);

  const entry = {
    id: r.id,
    slug: r.slug,
    name: r.title,
    type: r.type,
    category: r.category,
    description: r.description,
    author: r.author,
    authorUrl: r.authorUrl,
    sourceUrl: r.sourceUrl,
    license: r.license ?? null,
    pricing: r.pricing ?? "Free",
    compatibility: r.compatibility ?? [],
    verification: r.verification ?? "unverified",
    added: r.added,
    updated: r.updated ?? r.added,
    url: `${SITE_URL}${BASE_PATH}/${r.type === "skill" ? "skills" : r.type === "prompt" ? "prompts" : r.type === "repo" ? "repos" : r.type === "mcp" ? "mcp" : "guides"}/${r.slug}`,
    installable,
  };

  if (installable) {
    entry.installCommand = buildInstallCommand(r);
    entry.installPath = installPath(r);
  }

  if (gh) {
    entry.source = { type: "github", owner: gh.owner, repo: gh.repo };
  } else if (r.sourceUrl?.startsWith("/")) {
    entry.source = { type: "internal", path: r.sourceUrl };
  }

  if (r.related && r.related.length > 0) {
    entry.related = r.related;
  }

  return entry;
}

function main() {
  const data = readData();
  const resources = data.resources;
  const collections = data.collections ?? [];

  console.log("Syncing distributable artifacts...\n");

  // ── manifest.json ──────────────────────────────────────────────
  const manifestEntries = resources.map(manifestEntry);
  const installableCount = manifestEntries.filter((e) => e.installable).length;

  const manifest = {
    name: "agent-skillmark",
    version: "1.0.0",
    description: "Agent Skillmark — a curated, verified library of AI agent skills, prompts, and tools.",
    homepage: `${SITE_URL}${BASE_PATH}/`,
    repository: REPO_URL,
    generatedAt: null, // deterministic — no timestamp
    resourceCount: manifestEntries.length,
    installableCount,
    resources: manifestEntries,
    collections: collections.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description,
      resourceIds: c.resourceIds ?? [],
    })),
  };

  console.log("Generating manifest.json...");
  writeJson(join(ROOT, "manifest.json"), manifest);

  // ── .claude-plugin/marketplace.json ────────────────────────────
  // Claude Code marketplace lists plugins (groups of skills).
  // We group skills by their source repository so each plugin maps
  // to one upstream repo — Claude Code fetches skills from there.
  const claudeSkills = manifestEntries.filter(
    (e) => e.type === "skill" && e.installable && e.source && e.source.type === "github"
  );

  // Group by source repo
  const claudeByRepo = {};
  for (const s of claudeSkills) {
    const key = `${s.source.owner}/${s.source.repo}`;
    if (!claudeByRepo[key]) {
      claudeByRepo[key] = { repo: key, skills: [] };
    }
    claudeByRepo[key].skills.push({
      name: s.slug,
      description: s.description,
      source: {
        type: "github",
        repo: key,
        path: `skills/${s.slug}`,
      },
    });
  }

  const claudeMarketplace = {
    name: "agent-skillmark",
    owner: {
      name: "Pranav",
      email: "151757959+Pranav6862@users.noreply.github.com",
      url: "https://github.com/Pranav6862",
    },
    metadata: {
      description:
        "Agent Skillmark — a curated, verified library of AI agent skills, prompts, and tools. Install any skill with npx skills add.",
      version: "1.0.0",
      homepage: `${SITE_URL}${BASE_PATH}/`,
      pluginCount: Object.keys(claudeByRepo).length,
      skillCount: claudeSkills.length,
    },
    plugins: Object.values(claudeByRepo).map((group) => ({
      name: `skillmark-${group.repo.replace(/[/]/g, "-")}`,
      description: `Agent Skillmark skills from ${group.repo}`,
      source: {
        type: "git-subdir",
        url: `https://github.com/${group.repo}`,
        path: "skills",
      },
      skills: group.skills,
    })),
  };

  console.log("\nGenerating .claude-plugin/marketplace.json...");
  writeJson(join(ROOT, ".claude-plugin", "marketplace.json"), claudeMarketplace);

  // ── .cursor-plugin/marketplace.json ────────────────────────────
  const cursorSkills = manifestEntries.filter(
    (e) => e.type === "skill" && e.installable && e.source && e.source.type === "github"
  );

  const cursorByRepo = {};
  for (const s of cursorSkills) {
    const key = `${s.source.owner}/${s.source.repo}`;
    if (!cursorByRepo[key]) {
      cursorByRepo[key] = { repo: key, skills: [] };
    }
    cursorByRepo[key].skills.push({
      name: s.slug,
      description: s.description,
      source: {
        type: "github",
        repo: key,
        path: `skills/${s.slug}`,
      },
    });
  }

  const cursorMarketplace = {
    name: "agent-skillmark",
    owner: {
      name: "Pranav",
      url: "https://github.com/Pranav6862",
    },
    metadata: {
      description:
        "Agent Skillmark — a curated, verified library of AI agent skills, prompts, and tools.",
      version: "1.0.0",
      homepage: `${SITE_URL}${BASE_PATH}/`,
      pluginCount: Object.keys(cursorByRepo).length,
      skillCount: cursorSkills.length,
    },
    plugins: Object.values(cursorByRepo).map((group) => ({
      name: `skillmark-${group.repo.replace(/[/]/g, "-")}`,
      description: `Agent Skillmark skills from ${group.repo}`,
      source: {
        type: "git-subdir",
        url: `https://github.com/${group.repo}`,
        path: "skills",
      },
      skills: group.skills,
    })),
  };

  console.log("\nGenerating .cursor-plugin/marketplace.json...");
  writeJson(join(ROOT, ".cursor-plugin", "marketplace.json"), cursorMarketplace);

  // ── Summary ───────────────────────────────────────────────────
  console.log("\n── Sync complete ──");
  console.log(`  Resources in manifest:    ${manifestEntries.length}`);
  console.log(`  Installable resources:    ${installableCount}`);
  console.log(`  Claude plugins generated: ${claudeMarketplace.metadata.pluginCount}`);
  console.log(`  Cursor plugins generated: ${cursorMarketplace.metadata.pluginCount}`);
  console.log(`  Claude skills listed:     ${claudeSkills.length}`);
  console.log(`  Cursor skills listed:     ${cursorSkills.length}`);
}

main();
