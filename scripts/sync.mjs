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

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";

import { githubRepo, skillName, withoutInstallPitch } from "./lib/skills.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const DATA_FILE = join(ROOT, "src", "data", "resources.json");
const CORE_SKILLS_DIR = join(ROOT, "core", "skills");
// Upstream folder of each third-party skill; see resolve-skill-paths.mjs.
const { repos: SKILL_PATHS, unavailable: UNAVAILABLE } = JSON.parse(
  readFileSync(join(ROOT, "src", "data", "skill-paths.json"), "utf8")
);

/** True while a listing still has the command that was found not to work. */
function isUnavailable(r) {
  return !!r.installCommand && UNAVAILABLE[r.id] === r.installCommand;
}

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
  const full = githubRepo(url);
  if (!full) return null;
  const [owner, repo] = full.split("/");
  return { owner, repo };
}

/** Determine if a resource is installable via npx skills add. */
function isInstallable(r) {
  return (
    !!r.installCommand && r.installCommand.startsWith("npx skills add") && !isUnavailable(r)
  );
}

/** Build the install command for a resource, preferring GitHub shorthand. */
function buildInstallCommand(r) {
  const gh = parseGithubUrl(r.sourceUrl);
  if (gh) {
    return `npx skills add ${gh.owner}/${gh.repo} --skill ${skillName(r)}`;
  }
  return r.installCommand;
}

/** Build the install path for a resource within the repo. */
function installPath(r) {
  if (r.type === "skill") {
    return SKILL_PATHS[githubRepo(r.sourceUrl)]?.[skillName(r)] ?? `skills/${r.slug}`;
  }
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
    // Tools have no page on this site; point at their source instead.
    url:
      r.type === "tool"
        ? r.sourceUrl
        : `${SITE_URL}${BASE_PATH}/${r.type === "skill" ? "skills" : r.type === "prompt" ? "prompts" : r.type === "repo" ? "repos" : r.type === "mcp" ? "mcp" : "guides"}/${r.slug}`,
    installable,
  };

  if (isUnavailable(r)) {
    entry.unavailableUpstream = true;
    entry.description = withoutInstallPitch(r.description);
  }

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

const CORE_DESCRIPTION =
  "Skillmark Core — original workflow skills for the full development lifecycle.";

/** Core skills as a single plugin served from this repository. */
function claudeCorePlugins(coreSkills) {
  if (coreSkills.length === 0) return [];
  return [
    {
      name: "skillmark-core",
      description: CORE_DESCRIPTION,
      source: "./core/skills",
      strict: false,
      skills: coreSkills.map((s) => `./${s.slug}`),
    },
  ];
}

/**
 * One plugin per source folder. Claude Code also loads everything in a
 * plugin's own skills/, agents/, hooks/ … folders, so each plugin root is the
 * folder that directly holds the skills: only the listed ones are installed.
 */
function claudeThirdPartyPlugins(skills) {
  const repos = new Map();
  const unresolved = [];
  for (const r of skills) {
    const repo = githubRepo(r.sourceUrl);
    const dir = SKILL_PATHS[repo]?.[skillName(r)];
    if (!dir) {
      unresolved.push(r.slug);
      continue;
    }
    // A skill folder at the top of the repo is its own plugin root.
    const root = dir.includes("/") ? posix.dirname(dir) : dir;
    if (!repos.has(repo)) repos.set(repo, new Map());
    const folders = repos.get(repo);
    if (!folders.has(root)) folders.set(root, new Set());
    folders.get(root).add(dir === root ? "./" : `./${posix.basename(dir)}`);
  }

  const plugins = [];
  for (const [repo, folders] of repos) {
    const base = `skillmark-${repo.replace("/", "-")}`;
    const suffix = (root) =>
      root
        .split("/")
        .map((part) => part.replace(/^\./, ""))
        .filter((part) => !["skills", "plugins", "github"].includes(part))
        .join("-");
    // The repo's plain name goes to its main folder (or its only one).
    const roots = [...folders.keys()];
    const main =
      roots.length === 1
        ? roots[0]
        : (roots.find((root) => !suffix(root)) ??
          roots
            .filter((root) => !folders.get(root).has("./"))
            .sort((a, b) => folders.get(b).size - folders.get(a).size)[0]);
    for (const root of roots) {
      plugins.push({
        name: root === main ? base : `${base}-${suffix(root)}`,
        description: `Agent Skillmark skills from ${repo}`,
        source: { source: "git-subdir", url: `https://github.com/${repo}.git`, path: root },
        strict: false,
        skills: [...folders.get(root)].sort(),
      });
    }
  }
  return { plugins, unresolved };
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

  // ── Plugin marketplaces ───────────────────────────────────────
  const marketplaceInfo = {
    description:
      "Agent Skillmark — a curated, verified library of AI agent skills, prompts, and tools. Includes Skillmark Core, an original workflow skill collection.",
    version: "1.0.0",
    homepage: `${SITE_URL}${BASE_PATH}/`,
  };

  // .claude-plugin/marketplace.json: Core plus one plugin per source folder.
  const thirdParty = manifestEntries.filter(
    (e) => e.type === "skill" && e.installable && e.source?.type === "github" && !e.core
  );
  const { plugins: thirdPartyPlugins, unresolved } = claudeThirdPartyPlugins(
    resources.filter((r) => thirdParty.some((e) => e.id === r.id))
  );
  const claudePlugins = [...claudeCorePlugins(coreSkills), ...thirdPartyPlugins];
  const claudeSkillCount = claudePlugins.reduce((n, p) => n + p.skills.length, 0);

  console.log("\nGenerating .claude-plugin/marketplace.json...");
  writeJson(join(ROOT, ".claude-plugin", "marketplace.json"), {
    name: "agent-skillmark",
    owner: {
      name: "Pranav",
      email: "151757959+Pranav6862@users.noreply.github.com",
      url: "https://github.com/Pranav6862",
    },
    metadata: { ...marketplaceInfo, pluginCount: claudePlugins.length, skillCount: claudeSkillCount },
    plugins: claudePlugins,
  });
  const gone = manifestEntries.filter((e) => e.unavailableUpstream).map((e) => e.slug);
  if (gone.length) {
    console.log(`  ! left out, not published upstream: ${gone.join(", ")}`);
  }
  if (unresolved.length) {
    console.log(
      `  ! left out, run scripts/resolve-skill-paths.mjs to add: ${unresolved.join(", ")}`
    );
  }

  // .cursor-plugin/marketplace.json: Cursor entries can only point at a plugin
  // folder (no skill selection), so only the Core pack can be listed.
  // Schema: https://github.com/cursor/plugins/tree/main/schemas
  if (coreSkills.length > 0) {
    console.log("\nGenerating .cursor-plugin/marketplace.json...");
    writeJson(join(ROOT, ".cursor-plugin", "marketplace.json"), {
      name: "agent-skillmark",
      owner: { name: "Pranav" },
      metadata: { ...marketplaceInfo, pluginCount: 1, skillCount: coreSkills.length },
      plugins: [{ name: "skillmark-core", source: "core", description: CORE_DESCRIPTION }],
    });
    mkdirSync(join(ROOT, "core", ".cursor-plugin"), { recursive: true });
    writeJson(join(ROOT, "core", ".cursor-plugin", "plugin.json"), {
      name: "skillmark-core",
      version: "1.0.0",
      description: CORE_DESCRIPTION,
      author: { name: "Pranav" },
      license: "MIT",
      skills: "./skills/",
      commands: [], // core/commands holds documentation, not slash commands
    });
  }

  // ── public/skills.json ────────────────────────────────────────
  console.log("\nGenerating public/skills.json...");
  const skillsCatalog = resources
    .filter((r) => r.type === "skill" || r.type === "core")
    .map((r) => {
      const isUnavailable = Boolean(r.installCommand && UNAVAILABLE[r.id] === r.installCommand);
      const entry = {
        name: r.id,
        description: isUnavailable ? withoutInstallPitch(r.description) : r.description,
        category: r.category,
        author: r.author,
        license: r.license || "See skill",
        sourceUrl: r.sourceUrl,
      };
      if (!isUnavailable && r.installCommand) {
        entry.installCommand = r.installCommand;
      }
      if (isUnavailable) {
        entry.unavailableUpstream = true;
      }
      entry.tags = r.tags || [];
      return entry;
    });
  writeJson(join(ROOT, "public", "skills.json"), {
    name: "agent-skillmark",
    version: "1.0.0",
    description: "A curated, verified library of AI agent skills, prompts, and tools.",
    homepage: "https://pranav6862.github.io/ai-agents-skillmark",
    skills: skillsCatalog,
  });

  // ── Summary ───────────────────────────────────────────────────
  console.log("\n── Sync complete ──");
  console.log(`  Resources in manifest:    ${manifestEntries.length}`);
  console.log(`  Installable resources:    ${installableCount}`);
  console.log(`  Claude plugins generated: ${claudePlugins.length}`);
  console.log(`  Claude skills listed:     ${claudeSkillCount}`);
}

main();
