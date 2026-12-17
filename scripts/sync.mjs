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

import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const DATA_FILE = join(ROOT, "src", "data", "resources.json");
const CORE_SKILLS_DIR = join(ROOT, "core", "skills");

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
  if (r.type === "repo") return `.`;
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

/** Read Core skills from core/skills/ directory. */
function readCoreSkills() {
  if (!existsSync(CORE_SKILLS_DIR)) return [];
  const dirs = readdirSync(CORE_SKILLS_DIR, { type: "directory" });
  const skills = [];
  for (const dir of dirs.sort()) {
    const skillMdPath = join(CORE_SKILLS_DIR, dir, "SKILL.md");
    if (!existsSync(skillMdPath)) continue;
    const text = readFileSync(skillMdPath, "utf8");
    const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
    let name = dir;
    let description = "";
    if (m) {
      const nameM = m[1].match(/^name:\s*(.+)$/m);
      const descM = m[1].match(/^description:\s*(.+)$/m);
      if (nameM) name = nameM[1].trim().replace(/^["']|["']$/g, "");
      if (descM) description = descM[1].trim().replace(/^["']|["']$/g, "");
    }
    skills.push({
      id: `core-${name}`,
      slug: name,
      name,
      type: "skill",
      category: "Skillmark Core",
      subcategory: "Original workflow skill",
      description: description || "A Skillmark Core workflow skill.",
      author: "Pranav6862",
      authorUrl: "https://github.com/Pranav6862",
      sourceUrl: `${REPO_URL}/tree/main/core/skills/${name}`,
      installCommand: `npx skills add Pranav6862/ai-agents-skillmark --skill ${name}`,
      license: "MIT",
      compatibility: ["Claude Code", "Codex", "Cursor", "Gemini CLI", "OpenCode"],
      verification: "official",
      pricing: "Free",
      added: "2026-12-10",
      updated: "2026-12-10",
      tags: ["skillmark-core", "original"],
      url: `${SITE_URL}${BASE_PATH}/core/${name}`,
      installable: true,
      installPath: `core/skills/${name}`,
      source: { type: "github", owner: "Pranav6862", repo: "ai-agents-skillmark" },
      core: true,
    });
  }
  return skills;
}

function main() {
  const data = readData();
  const resources = data.resources;
  const collections = data.collections ?? [];

  console.log("Syncing distributable artifacts...\n");

  // ── manifest.json ──────────────────────────────────────────────
  const manifestEntries = resources.map(manifestEntry);
  const coreSkills = readCoreSkills();
  manifestEntries.push(...coreSkills);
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
  // Core skills are grouped under a single "skillmark-core" plugin.
  // Third-party skills are grouped by their source repository.
  const claudeThirdParty = manifestEntries.filter(
    (e) =>
      e.type === "skill" &&
      e.installable &&
      e.source &&
      e.source.type === "github" &&
      !e.core
  );

  const claudeCore = coreSkills;

  const claudeSkills = [...claudeThirdParty, ...claudeCore];

  // Group third-party skills by source repo, core skills as one plugin
  const claudeByRepo = {};
  for (const s of claudeThirdParty) {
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

  const claudePlugins = Object.values(claudeByRepo).map((group) => ({
    name: `skillmark-${group.repo.replace(/[/]/g, "-")}`,
    description: `Agent Skillmark skills from ${group.repo}`,
    source: {
      type: "git-subdir",
      url: `https://github.com/${group.repo}`,
      path: "skills",
    },
    skills: group.skills,
  }));

  // Core skills as a single plugin pointing to core/skills/
  if (claudeCore.length > 0) {
    claudePlugins.unshift({
      name: "skillmark-core",
      description: "Skillmark Core — original workflow skills for the full development lifecycle.",
      source: {
        type: "git-subdir",
        url: REPO_URL,
        path: "core/skills",
      },
      skills: claudeCore.map((s) => ({
        name: s.slug,
        description: s.description,
        source: {
          type: "github",
          repo: "Pranav6862/ai-agents-skillmark",
          path: `core/skills/${s.slug}`,
        },
      })),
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
        "Agent Skillmark — a curated, verified library of AI agent skills, prompts, and tools. Includes Skillmark Core, an original workflow skill collection.",
      version: "1.0.0",
      homepage: `${SITE_URL}${BASE_PATH}/`,
      pluginCount: claudePlugins.length,
      skillCount: claudeSkills.length,
    },
    plugins: claudePlugins,
  };

  console.log("\nGenerating .claude-plugin/marketplace.json...");
  writeJson(join(ROOT, ".claude-plugin", "marketplace.json"), claudeMarketplace);

  // ── .cursor-plugin/marketplace.json ────────────────────────────
  const cursorThirdParty = manifestEntries.filter(
    (e) =>
      e.type === "skill" &&
      e.installable &&
      e.source &&
      e.source.type === "github" &&
      !e.core
  );

  const cursorCore = coreSkills;
  const cursorSkills = [...cursorThirdParty, ...cursorCore];

  const cursorByRepo = {};
  for (const s of cursorThirdParty) {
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

  const cursorPlugins = Object.values(cursorByRepo).map((group) => ({
    name: `skillmark-${group.repo.replace(/[/]/g, "-")}`,
    description: `Agent Skillmark skills from ${group.repo}`,
    source: {
      type: "git-subdir",
      url: `https://github.com/${group.repo}`,
      path: "skills",
    },
    skills: group.skills,
  }));

  if (cursorCore.length > 0) {
    cursorPlugins.unshift({
      name: "skillmark-core",
      description: "Skillmark Core — original workflow skills for the full development lifecycle.",
      source: {
        type: "git-subdir",
        url: REPO_URL,
        path: "core/skills",
      },
      skills: cursorCore.map((s) => ({
        name: s.slug,
        description: s.description,
        source: {
          type: "github",
          repo: "Pranav6862/ai-agents-skillmark",
          path: `core/skills/${s.slug}`,
        },
      })),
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
        "Agent Skillmark — a curated, verified library of AI agent skills, prompts, and tools. Includes Skillmark Core, an original workflow skill collection.",
      version: "1.0.0",
      homepage: `${SITE_URL}${BASE_PATH}/`,
      pluginCount: cursorPlugins.length,
      skillCount: cursorSkills.length,
    },
    plugins: cursorPlugins,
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
