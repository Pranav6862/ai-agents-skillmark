#!/usr/bin/env node
/**
 * Finds where each listed third-party skill lives in its source repository and
 * writes src/data/skill-paths.json, which sync.mjs needs to build the Claude
 * Code plugin marketplace.
 *
 * Run after adding skills, or to check that the listed install commands still
 * match what upstream ships:
 *
 *   node scripts/resolve-skill-paths.mjs && node scripts/sync.mjs
 *
 * Needs git and network access. Only SKILL.md files are downloaded. A skill is
 * matched by its frontmatter `name`, which is what `npx skills add --skill`
 * matches. A skill its repository doesn't ship is recorded under
 * `unavailable` with the command that fails; the site and manifest hide that
 * command until the listing is changed.
 */

import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import { githubRepo, skillName } from "./lib/skills.mjs";

const run = promisify(execFile);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DATA_FILE = join(ROOT, "src", "data", "resources.json");
const OUT_FILE = join(ROOT, "src", "data", "skill-paths.json");

/** Frontmatter `name` of a SKILL.md, or null. */
function frontmatterName(file) {
  const m = readFileSync(file, "utf8").match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---/);
  const name = m?.[1].match(/^name:\s*(.+?)\s*$/m)?.[1];
  return name ? name.replace(/^(["'])(.*)\1$/, "$2") : null;
}

/** Every [name, directory] pair for the SKILL.md files under `root`. */
function findSkills(root, dir = root, found = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== ".git") findSkills(root, path, found);
    } else if (entry.name === "SKILL.md") {
      const name = frontmatterName(path);
      if (name) found.push([name, relative(root, dir).split(sep).join("/")]);
    }
  }
  return found;
}

async function scanRepo(repo) {
  const dir = mkdtempSync(join(tmpdir(), "skill-paths-"));
  const git = (...args) => run("git", args, { env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } });
  try {
    await git("clone", "--quiet", "--depth=1", "--filter=blob:none", "--no-checkout", `https://github.com/${repo}.git`, dir);
    await git("-C", dir, "sparse-checkout", "set", "--no-cone", "SKILL.md");
    await git("-C", dir, "checkout", "--quiet");
    return findSkills(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/**
 * Some repos ship a skill more than once (one copy per agent). Prefer the
 * folder that holds the most of the other listed skills, then the shallowest.
 */
function choosePaths(names, found) {
  const candidates = new Map(names.map((n) => [n, found.filter(([name]) => name === n).map(([, d]) => d)]));
  const weight = new Map();
  for (const dirs of candidates.values()) {
    if (dirs.length === 1) weight.set(dirname(dirs[0]), (weight.get(dirname(dirs[0])) ?? 0) + 1);
  }
  const paths = {};
  for (const [name, dirs] of [...candidates].sort(([a], [b]) => a.localeCompare(b))) {
    if (!dirs.length) continue;
    paths[name] = [...dirs].sort(
      (a, b) =>
        (weight.get(dirname(b)) ?? 0) - (weight.get(dirname(a)) ?? 0) ||
        a.split("/").length - b.split("/").length ||
        a.localeCompare(b)
    )[0];
  }
  return paths;
}

const { resources } = JSON.parse(readFileSync(DATA_FILE, "utf8"));
const wanted = new Map();
for (const r of resources) {
  const repo = githubRepo(r.sourceUrl);
  if (r.type !== "skill" || !repo || !r.installCommand?.startsWith("npx skills add")) continue;
  if (!wanted.has(repo)) wanted.set(repo, []);
  wanted.get(repo).push(r);
}

const previous = existsSync(OUT_FILE) ? JSON.parse(readFileSync(OUT_FILE, "utf8")) : {};
const repos = {};
const unavailable = {};
const missing = [];
const failed = [];
const queue = [...wanted.keys()].sort((a, b) => a.localeCompare(b));

await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let repo = queue.shift(); repo; repo = queue.shift()) {
      try {
        const paths = choosePaths(wanted.get(repo).map(skillName), await scanRepo(repo));
        repos[repo] = paths;
        for (const r of wanted.get(repo)) {
          if (paths[skillName(r)]) continue;
          unavailable[r.id] = r.installCommand;
          missing.push(`${repo}: ${skillName(r)}`);
        }
      } catch (error) {
        // Keep the last known results when a repository cannot be reached.
        if (previous.repos?.[repo]) repos[repo] = previous.repos[repo];
        for (const r of wanted.get(repo)) {
          if (previous.unavailable?.[r.id]) unavailable[r.id] = previous.unavailable[r.id];
        }
        failed.push(`${repo}: ${String(error.stderr || error.message).trim().split("\n").pop()}`);
      }
    }
  })
);

const byKey = (object) =>
  Object.fromEntries(Object.entries(object).sort(([a], [b]) => a.localeCompare(b)));
const sorted = byKey(repos);
const out = {
  note: "Generated by scripts/resolve-skill-paths.mjs. Do not edit by hand.",
  checked: new Date().toISOString().slice(0, 10),
  unavailable: byKey(unavailable),
  repos: sorted,
};
writeFileSync(OUT_FILE, JSON.stringify(out, null, 2) + "\n", "utf8");

const resolved = Object.values(sorted).reduce((n, p) => n + Object.keys(p).length, 0);
console.log(`Resolved ${resolved} skills in ${Object.keys(sorted).length} repositories.`);
if (missing.length) {
  console.log(`\nNot found upstream (the listed install command fails): ${missing.length}`);
  for (const line of missing.sort()) console.log(`  - ${line}`);
}
if (failed.length) {
  console.log(`\nCould not read: ${failed.length}`);
  for (const line of failed.sort()) console.log(`  - ${line}`);
  process.exitCode = 1;
}
