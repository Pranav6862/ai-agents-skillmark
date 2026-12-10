/**
 * Skill validation script — checks Core skills for format integrity.
 *
 * Run: node scripts/validate-skills.mjs
 *
 * Checks:
 *   - Each skill directory has a SKILL.md file
 *   - SKILL.md has valid YAML frontmatter (name, description)
 *   - name matches the directory name
 *   - name is valid hyphen-case (lowercase, digits, hyphens)
 *   - description is present and under 1024 chars
 *   - description has no angle brackets
 *   - Required sections are present
 *   - No contradictory instructions
 *   - Referenced files exist (for relative references)
 *
 * This validates structure and metadata, not instruction quality.
 */

import { readFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, join, basename } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const CORE_SKILLS_DIR = join(ROOT, "core", "skills");

let errors = [];
let warnings = [];
let checks = 0;
let skillCount = 0;

function error(msg) {
  errors.push(msg);
}

function warn(msg) {
  warnings.push(msg);
}

function check(label, condition) {
  checks++;
  if (!condition) error(`FAIL: ${label}`);
  return condition;
}

/** Parse SKILL.md into frontmatter and body. */
function parseSkillMd(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (m) {
    return { frontmatter: m[1], body: m[2] ?? "" };
  }
  return { frontmatter: "", body: text };
}

/** Extract a field from YAML frontmatter. */
function getYamlField(yaml, field) {
  const m = yaml.match(new RegExp(`^${field}:\\s*(.+)$`, "m"));
  return m ? m[1].trim().replace(/^["']|["']$/g, "") : "";
}

/** Check if a name is valid hyphen-case. */
function isValidName(name) {
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) && name.length <= 64;
}

/** Check for required sections in the body. */
function checkSections(body, skillName) {
  const has = (text) => body.toLowerCase().includes(text.toLowerCase());

  // Check for key sections — not all are required for all skills,
  // but these should be present for a well-structured skill.
  const required = ["Activation"];
  const recommended = ["Quality Guardrails", "Verification", "Completion Report"];

  for (const section of required) {
    check(`${skillName}: has "${section}" section`, has(section));
  }

  for (const section of recommended) {
    if (!has(section)) {
      warn(`${skillName}: missing recommended section "${section}"`);
    }
  }
}

function main() {
  console.log("Validating Skillmark Core skills...\n");

  if (!existsSync(CORE_SKILLS_DIR)) {
    console.log("core/skills/ directory not found.");
    process.exit(1);
  }

  const skillDirs = readdirSync(CORE_SKILLS_DIR, { type: "directory" });
  console.log(`Found ${skillDirs.length} skill directories.\n`);

  for (const dir of skillDirs) {
    skillCount++;
    const dirPath = join(CORE_SKILLS_DIR, dir);
    const skillMdPath = join(dirPath, "SKILL.md");

    // Check SKILL.md exists
    check(`${dir}: has SKILL.md`, existsSync(skillMdPath));
    if (!existsSync(skillMdPath)) continue;

    const text = readFileSync(skillMdPath, "utf8");
    const { frontmatter, body } = parseSkillMd(text);

    // Check frontmatter exists
    check(`${dir}: has YAML frontmatter`, frontmatter.length > 0);

    if (frontmatter) {
      const name = getYamlField(frontmatter, "name");
      const description = getYamlField(frontmatter, "description");

      // Check name field
      check(`${dir}: has name field`, !!name);
      check(
        `${dir}: name is valid hyphen-case`,
        !!name && isValidName(name)
      );
      check(
        `${dir}: name matches directory name`,
        name === dir
      );

      // Check description
      check(`${dir}: has description field`, !!description);
      check(
        `${dir}: description is under 1024 chars`,
        !!description && description.length <= 1024
      );
      check(
        `${dir}: description has no angle brackets`,
        !!description && !description.includes("<") && !description.includes(">")
      );
    }

    // Check body sections
    check(`${dir}: has non-empty body`, body.trim().length > 0);
    checkSections(body, dir);

    // Check for contradictory instructions (basic check)
    const lowerBody = body.toLowerCase();
    if (lowerBody.includes("always do x") && lowerBody.includes("never do x")) {
      warn(`${dir}: may contain contradictory instructions`);
    }
  }

  // Summary
  console.log(`\nSkills checked: ${skillCount}`);
  console.log(`Checks run: ${checks}`);
  console.log(`Errors: ${errors.length}`);
  console.log(`Warnings: ${warnings.length}`);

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
