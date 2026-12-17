/**
 * Validation script — checks the distributable artifacts for correctness.
 *
 * Run: node scripts/validate.mjs
 *
 * Checks:
 *   - manifest.json exists and is valid JSON
 *   - All resource IDs are unique
 *   - All installable resources have install commands
 *   - All install commands use the npx skills format
 *   - All source URLs are valid GitHub or https URLs
 *   - All install paths are correct
 *   - Plugin marketplace files exist and are valid
 *   - No resources claim installability without install commands
 *   - License information is present
 */

import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

let errors = [];
let warnings = [];
let checks = 0;

function error(msg) {
  errors.push(msg);
}

function warn(msg) {
  warnings.push(msg);
}

function check(label, condition) {
  checks++;
  if (!condition) {
    error(`FAIL: ${label}`);
  }
  return condition;
}

function parseGithubUrl(url) {
  const m = url?.match(/github\.com[/:]([^/]+)\/([^/.]+)/);
  if (!m) return null;
  return { owner: m[1], repo: m[2] };
}

function main() {
  console.log("Validating distributable artifacts...\n");

  // ── manifest.json ──────────────────────────────────────────────
  const manifestPath = join(ROOT, "manifest.json");
  check("manifest.json exists", existsSync(manifestPath));
  if (!existsSync(manifestPath)) {
    console.log("manifest.json not found. Run scripts/sync.mjs first.");
    process.exit(1);
  }

  let manifest;
  try {
    manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  } catch (e) {
    error(`manifest.json is not valid JSON: ${e.message}`);
    console.log(errors.join("\n"));
    process.exit(1);
  }
  check("manifest.json is valid JSON", true);

  const resources = manifest.resources ?? [];
  check("manifest has resources array", Array.isArray(resources));

  // ── Unique IDs ────────────────────────────────────────────────
  const ids = new Set();
  const dupIds = new Set();
  for (const r of resources) {
    if (ids.has(r.id)) dupIds.add(r.id);
    ids.add(r.id);
  }
  check(
    `No duplicate resource IDs (${resources.length} resources)`,
    dupIds.size === 0
  );
  if (dupIds.size > 0) {
    for (const id of dupIds) error(`  Duplicate ID: ${id}`);
  }

  // ── Required fields ───────────────────────────────────────────
  const requiredFields = [
    "id", "slug", "name", "type", "description", "author",
    "sourceUrl", "license", "compatibility", "url",
  ];
  for (const r of resources) {
    for (const field of requiredFields) {
      if (!r[field] && r[field] !== 0 && field !== "license") {
        warn(`Resource ${r.id || r.slug} missing field: ${field}`);
      }
    }
  }

  // ── Installable resources ─────────────────────────────────────
  for (const r of resources) {
    if (r.installable) {
      check(
        `${r.slug}: installable resources have installCommand`,
        !!r.installCommand
      );
      if (r.installCommand) {
        check(
          `${r.slug}: install command uses npx skills format`,
          r.installCommand.startsWith("npx skills add")
        );
      }
      check(
        `${r.slug}: installable resources have installPath`,
        !!r.installPath
      );
    } else {
      // Resources marked not installable should NOT have install commands
      if (r.installCommand) {
        warn(
          `${r.slug}: not installable but has installCommand (will be ignored)`
        );
      }
    }
  }

  // ── Source URLs ───────────────────────────────────────────────
  for (const r of resources) {
    const url = r.sourceUrl;
    if (!url) {
      warn(`${r.slug}: missing sourceUrl`);
      continue;
    }
    // Internal URLs (starting with /) are original content on the site
    if (url.startsWith("/")) {
      continue;
    }
    check(
      `${r.slug}: sourceUrl is valid URL`,
      url.startsWith("https://") || url.startsWith("http://")
    );
    if (url.includes("github.com")) {
      const gh = parseGithubUrl(url);
      check(
        `${r.slug}: GitHub URL is well-formed`,
        !!gh && !!gh.owner && !!gh.repo
      );
    }
  }

  // ── Install paths ────────────────────────────────────────────
  for (const r of resources) {
    if (!r.installPath) continue;
    let expected;
    if (r.type === "skill") {
      expected = r.core ? `core/skills/${r.slug}` : `skills/${r.slug}`;
    } else if (r.type === "repo") {
      expected = `.`;
    } else {
      expected = `prompts/${r.slug}.md`;
    }
    check(
      `${r.slug}: installPath matches expected (${expected})`,
      r.installPath === expected
    );
  }

  // ── License information ───────────────────────────────────────
  for (const r of resources) {
    if (!r.license) {
      warn(`${r.slug}: missing license information`);
    }
  }

  // ── Compatibility ─────────────────────────────────────────────
  for (const r of resources) {
    if (!Array.isArray(r.compatibility)) {
      error(`${r.slug}: compatibility must be an array`);
    }
  }

  // ── Plugin marketplaces ───────────────────────────────────────
  const claudePath = join(ROOT, ".claude-plugin", "marketplace.json");
  check(".claude-plugin/marketplace.json exists", existsSync(claudePath));
  if (existsSync(claudePath)) {
    const claude = JSON.parse(readFileSync(claudePath, "utf8"));
    check(".claude-plugin/marketplace.json is valid JSON", true);
    check("claude marketplace has name", !!claude.name);
    check("claude marketplace has owner", !!claude.owner);
    check("claude marketplace has plugins array", Array.isArray(claude.plugins));
    if (Array.isArray(claude.plugins)) {
      for (const p of claude.plugins) {
        check(`claude plugin ${p.name}: has source`, !!p.source);
        check(`claude plugin ${p.name}: has skills array`, Array.isArray(p.skills));
        if (Array.isArray(p.skills)) {
          for (const s of p.skills) {
            check(`claude plugin ${p.name}: skill ${s.name} has source`, !!s.source);
          }
        }
      }
    }
  }

  const cursorPath = join(ROOT, ".cursor-plugin", "marketplace.json");
  check(".cursor-plugin/marketplace.json exists", existsSync(cursorPath));
  if (existsSync(cursorPath)) {
    const cursor = JSON.parse(readFileSync(cursorPath, "utf8"));
    check(".cursor-plugin/marketplace.json is valid JSON", true);
    check("cursor marketplace has name", !!cursor.name);
    check("cursor marketplace has owner", !!cursor.owner);
    check("cursor marketplace has plugins array", Array.isArray(cursor.plugins));
  }

  // ── Summary ───────────────────────────────────────────────────
  console.log(`\nChecks run: ${checks}`);
  console.log(`Errors:     ${errors.length}`);
  console.log(`Warnings:   ${warnings.length}`);

  if (warnings.length > 0) {
    console.log("\n── Warnings ──");
    for (const w of warnings) console.log(`  ⚠ ${w}`);
  }

  if (errors.length > 0) {
    console.log("\n── Errors ──");
    for (const e of errors) console.log(`  ✗ ${e}`);
    console.log("\nValidation FAILED.");
    process.exit(1);
  }

  console.log("\nValidation PASSED. ✓");
}

main();
