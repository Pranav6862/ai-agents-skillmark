export function formatStars(n?: number): string {
  if (n == null) return "";
  if (n >= 1000) return (n / 1000).toFixed(n >= 10000 ? 0 : 1) + "k";
  return String(n);
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function typeLabel(type: string): string {
  const map: Record<string, string> = {
    skill: "Skill",
    prompt: "Prompt",
    repo: "Repository",
    mcp: "MCP Server",
    tool: "Tool",
    guide: "Guide",
  };
  return map[type] ?? type;
}

export function verificationLabel(v: string): string {
  const map: Record<string, string> = {
    official: "Official",
    verified: "Source verified",
    tested: "Tested",
    community: "Community recommended",
    reviewed: "Reviewed",
  };
  return map[v] ?? v;
}

/** What each verification badge means. Shown in the library legend. */
export const verificationDefinitions: { label: string; meaning: string }[] = [
  { label: "Official", meaning: "Published by the tool's own maintainers or vendor." },
  { label: "Source verified", meaning: "Checked against the original repository: the link works and the author and licence match." },
  { label: "Tested", meaning: "Run at least once in the tool it is written for." },
  { label: "Reviewed", meaning: "Read and checked by a maintainer. Not run." },
  { label: "Community recommended", meaning: "Suggested by the community. Not independently checked." },
];

/** Escape a string for safe inclusion in rendered HTML. */
export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Detect {{variables}} in a prompt body. */
export function detectVariables(body: string): string[] {
  const out = new Set<string>();
  const re = /\{\{\s*([a-zA-Z0-9_-]+)\s*\}\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(body)) !== null) out.add(m[1]);
  return [...out];
}

/** Replace variables, keeping the placeholder when no value is supplied. */
export function fillPrompt(body: string, values: Record<string, string>): string {
  return body.replace(/\{\{\s*([a-zA-Z0-9_-]+)\s*\}\}/g, (full, name: string) => {
    const v = values[name];
    return v && v.trim() ? v : full;
  });
}

/** Convert a kebab-case slug into a readable title with acronym handling.
 *  Strips a leading prefix (e.g. "skillmark-"), uppercases known
 *  acronyms (UI, API, CSS, HTML, UX), and capitalises other words. */
const ACRONYMS: Record<string, string> = {
  ui: "UI",
  api: "API",
  css: "CSS",
  html: "HTML",
  ux: "UX",
  a11y: "a11y",
};

export function readableTitle(slug: string, prefix = "skillmark-"): string {
  const base = slug.replace(new RegExp(`^${prefix}`), "");
  return base
    .split("-")
    .map((part) => ACRONYMS[part.toLowerCase()] ?? part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function toYamlString(s: string): string {
  return '"' + s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n") + '"';
}
