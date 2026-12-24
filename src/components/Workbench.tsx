import { useEffect, useMemo, useRef, useState } from "react";
import { marked } from "marked";
import {
  detectVariables,
  escapeHtml,
  fillPrompt,
  slugify,
  toYamlString,
} from "../lib/utils";

interface WorkbenchProps {
  body: string;
  variables?: Record<string, string>;
  skillName?: string;
  skillDescription?: string;
  installGuide?: string;
  slug: string;
  formats: string[];
}

type Format = "preview" | "skillmd" | "install" | "engineering";

function buildSkillMd(
  name: string,
  description: string,
  filledBody: string
): string {
  const desc = description.trim() || "Use when the task matches this skill.";
  return `---\nname: ${name}\ndescription: ${toYamlString(desc)}\n---\n\n${filledBody}\n`;
}

/**
 * Build a structured skill body with the recommended anatomy.
 * Generates sections based on the purpose, inputs, and process provided.
 * Missing sections are skipped — not forced into every skill.
 */
function buildStructuredBody(opts: {
  purpose: string;
  activation: string;
  inputs: string;
  process: string;
  guardrails: string;
  verification: string;
  completion: string;
}): string {
  const sections: string[] = [];

  if (opts.purpose?.trim()) {
    sections.push(`## Purpose\n\n${opts.purpose.trim()}\n`);
  }

  if (opts.activation?.trim()) {
    sections.push(`## Activation\n\n${opts.activation.trim()}\n`);
  }

  if (opts.inputs?.trim()) {
    sections.push(`## Inputs and Context\n\n${opts.inputs.trim()}\n`);
  }

  if (opts.process?.trim()) {
    sections.push(`## Execution Process\n\n${opts.process.trim()}\n`);
  }

  if (opts.guardrails?.trim()) {
    sections.push(`## Quality Guardrails\n\n${opts.guardrails.trim()}\n`);
  }

  if (opts.verification?.trim()) {
    sections.push(`## Verification\n\n${opts.verification.trim()}\n`);
  }

  if (opts.completion?.trim()) {
    sections.push(`## Completion Report\n\n${opts.completion.trim()}\n`);
  }

  return sections.join("\n");
}

/**
 * Validate a skill body for required structure.
 * Returns a list of issues found (empty if valid).
 */
function validateSkillStructure(body: string): string[] {
  const issues: string[] = [];
  const lower = body.toLowerCase();

  if (!lower.includes("## activation")) {
    issues.push("Missing Activation section — define when the skill should be used.");
  }
  if (!lower.includes("## purpose") && !lower.includes("## what")) {
    issues.push("Missing Purpose section — state what the skill accomplishes.");
  }
  if (!lower.includes("## execution") && !lower.includes("## process") && !lower.includes("## steps")) {
    issues.push("Missing Execution Process section — define ordered steps.");
  }
  if (!lower.includes("## verification") && !lower.includes("## checking")) {
    issues.push("Missing Verification section — define how to confirm completion.");
  }
  if (!lower.includes("## completion") && !lower.includes("## report")) {
    issues.push("Missing Completion Report section — define what to report when done.");
  }

  return issues;
}

/** Read a one-line YAML value, reversing the escapes toYamlString adds. */
function unquote(value: string): string {
  const v = value.trim();
  const quoted = v.match(/^"(.*)"$/);
  if (quoted) {
    return quoted[1].replace(/\\(["\\n])/g, (_, c) => (c === "n" ? "\n" : c));
  }
  return v.replace(/^'(.*)'$/, "$1");
}

/**
 * Parse a full SKILL.md source string back into its parts.
 * Extracts the YAML frontmatter (name, description) and the body.
 * Used to read the file the user edits in the Raw SKILL.md view.
 */
function parseSkillMd(
  text: string
): { name: string; description: string; body: string } {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (m) {
    const yaml = m[1];
    // Drop the blank line and final newline that buildSkillMd adds.
    const body = (m[2] ?? "").replace(/^\r?\n/, "").replace(/\r?\n$/, "");
    const nameM = yaml.match(/^name:\s*(.+)$/m);
    const descM = yaml.match(/^description:\s*(.+)$/m);
    return {
      name: nameM ? unquote(nameM[1]) : "",
      description: descM ? unquote(descM[1]) : "",
      body,
    };
  }
  return { name: "", description: "", body: text };
}

export default function Workbench({
  body,
  variables = {},
  skillName,
  skillDescription,
  installGuide,
  slug,
  formats,
}: WorkbenchProps) {
  const detected = useMemo(() => detectVariables(body), [body]);
  const allVars = useMemo(() => {
    const map: Record<string, string> = {};
    detected.forEach((v) => (map[v] = variables[v] ?? ""));
    Object.keys(variables).forEach((v) => {
      if (!map[v]) map[v] = variables[v] ?? "";
    });
    return map;
  }, [detected, variables]);

  // The file as typed in the Raw SKILL.md view; null until the user edits it.
  // It is kept verbatim: rebuilding it on each keystroke would move the caret.
  const [rawDraft, setRawDraft] = useState<string | null>(null);

  const [values, setValues] = useState<Record<string, string>>(allVars);
  const [format, setFormat] = useState<Format>(
    formats.includes("preview") ? "preview" : formats.includes("skillmd") ? "skillmd" : "install"
  );
  const [copied, setCopied] = useState(false);
  const [resetFlash, setResetFlash] = useState(false);

  // Structured engineering mode fields
  const [engPurpose, setEngPurpose] = useState(
    "Design and build interfaces with Apple-level clarity, generous whitespace, crisp typography, and purposeful motion — never generic AI templates."
  );
  const [engActivation, setEngActivation] = useState(
    "Use when creating or polishing landing pages, dashboards, or UI components where visual hierarchy, restraint, and tactile craft matter."
  );
  const [engInputs, setEngInputs] = useState("");
  const [engProcess, setEngProcess] = useState(
    "1. Establish a strict typographic scale and 8px spacing rhythm.\n2. Limit palette to 1 neutral surface, 1 ink, and 1 restrained accent.\n3. Add subtle, physics-based hover/focus states with prefers-reduced-motion support.\n4. Remove unnecessary borders, badges, and decorative clutter."
  );
  const [engGuardrails, setEngGuardrails] = useState("");
  const [engVerification, setEngVerification] = useState(
    "Check desktop & mobile layouts, verify contrast ratios, and confirm zero console or build errors."
  );
  const [engCompletion, setEngCompletion] = useState("");

  const varKeys = Object.keys(allVars).join("|");
  const [synced, setSynced] = useState(varKeys);
  if (synced !== varKeys) {
    setSynced(varKeys);
    setValues({ ...allVars });
  }

  // Track copy-feedback timeout so it can be cleared on unmount.
  const copyTimerRef = useRef<number>(0);
  useEffect(() => {
    return () => window.clearTimeout(copyTimerRef.current);
  }, []);

  // Derived: full SKILL.md source (frontmatter + filled body). Variables that
  // are still unfilled in an edited draft keep working.
  const skillMd = useMemo(
    () =>
      rawDraft === null
        ? buildSkillMd(
            slugify(skillName || slug),
            skillDescription || "",
            fillPrompt(body, values)
          )
        : fillPrompt(rawDraft, values),
    [rawDraft, body, values, skillName, skillDescription, slug]
  );

  // Derived: frontmatter and filled body as they stand after any raw edits.
  const current = useMemo(
    () =>
      rawDraft === null
        ? {
            name: skillName || "",
            description: skillDescription || "",
            body: fillPrompt(body, values),
          }
        : parseSkillMd(skillMd),
    [rawDraft, skillMd, body, values, skillName, skillDescription]
  );
  const filled = current.body;
  const name = slugify(current.name || skillName || slug);

  // Format availability
  const offerPreview = formats.includes("preview") || formats.includes("skillmd") || formats.includes("ready") || formats.includes("md");
  const offerSkillMd = formats.includes("skillmd") || formats.includes("preview") || formats.includes("ready") || formats.includes("md");
  const offerInstall = formats.includes("install") && !!installGuide;
  const isSkill = offerSkillMd;

  // Derived: structured engineering body
  const engBody = useMemo(
    () =>
      buildStructuredBody({
        purpose: engPurpose,
        activation: engActivation,
        inputs: engInputs,
        process: engProcess,
        guardrails: engGuardrails,
        verification: engVerification,
        completion: engCompletion,
      }),
    [engPurpose, engActivation, engInputs, engProcess, engGuardrails, engVerification, engCompletion]
  );

  // Derived: engineering SKILL.md (full file with frontmatter)
  const engSkillMd = useMemo(
    () => buildSkillMd(name, current.description, engBody),
    [name, current.description, engBody]
  );

  // Derived: structure validation issues
  const engIssues = useMemo(() => validateSkillStructure(engBody), [engBody]);

  // Output per format — the "currently selected output"
  const output = useMemo(() => {
    if (format === "skillmd") return skillMd;
    if (format === "engineering") return engSkillMd;
    if (format === "install") return installGuide || "";
    return filled; // preview
  }, [format, skillMd, engSkillMd, installGuide, filled]);

  // Readable markdown rendering for the Preview view
  const renderedHtml = useMemo(() => {
    try {
      return marked.parse(filled, { async: false }) as string;
    } catch {
      return escapeHtml(filled);
    }
  }, [filled]);

  const filename = `${name}.md`;

  // Detect whether variables have been modified from their defaults
  const varsModified = useMemo(() => {
    return Object.keys(allVars).some((k) => values[k] !== (allVars[k] ?? ""));
  }, [values, allVars]);

  const hasModifications = varsModified || rawDraft !== null;

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1600);
  };

  const download = () => {
    const blob = new Blob([exportText], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    const doReset = () => {
      const fresh: Record<string, string> = {};
      Object.keys(allVars).forEach((v) => (fresh[v] = allVars[v] ?? ""));
      setValues(fresh);
      setRawDraft(null);
      setResetFlash(true);
      window.setTimeout(() => setResetFlash(false), 1600);
    };
    // Confirm before discarding substantial edits
    if (hasModifications && !window.confirm("Reset all variables and edits to their defaults?")) {
      return;
    }
    doReset();
  };

  const primaryLabel = isSkill ? "Copy skill" : "Copy prompt";

  // Build toolbar tabs — only include formats that are available
  const toolbarTabs: { id: Format; label: string }[] = [];
  if (offerPreview || offerSkillMd) {
    toolbarTabs.push({ id: "preview", label: "Preview" });
  }
  if (offerSkillMd) {
    toolbarTabs.push({ id: "skillmd", label: "Raw SKILL.md" });
    toolbarTabs.push({ id: "engineering", label: "Engineering" });
  }
  if (offerInstall) {
    toolbarTabs.push({ id: "install", label: "Install Guide" });
  }

  // Ensure current format is valid for available tabs
  const validFormat = toolbarTabs.some((t) => t.id === format) ? format : toolbarTabs[0]?.id ?? "preview";

  // What Copy and Download hand over: the skill built on the Engineering tab
  // once something has been filled in there, otherwise the SKILL.md.
  const exportText = validFormat === "engineering" && engBody.trim() ? engSkillMd : skillMd;

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex flex-col gap-5">
        {/* A. Workbench Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="mono-label mb-1">Workbench</div>
            <p className="text-sm text-muted">Your skill, ready to use.</p>
          </div>
          <div className="flex items-center gap-3">
            {hasModifications && (
              <button
                type="button"
                onClick={reset}
                className={`text-xs font-medium transition-colors ${
                  resetFlash
                    ? "text-accent"
                    : "text-faint hover:text-text"
                }`}
                aria-label="Reset variables and edits"
              >
                {resetFlash ? "Reset done ✓" : "Reset"}
              </button>
            )}
            <button
              type="button"
              onClick={() => copy(exportText)}
              className={`rounded-full px-5 py-2 text-sm font-semibold text-[#15120e] shadow-sm transition-all hover:opacity-90 active:scale-95 ${
                copied ? "bg-accent/60" : "bg-accent"
              }`}
            >
              {copied ? "Copied to clipboard ✓" : primaryLabel}
            </button>
          </div>
        </div>

        {/* Variables */}
        {detected.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            {detected.map((name) => (
              <label
                key={name}
                className="block rounded-xl border border-line bg-surface2 p-3"
              >
                <span className="mono-label mb-2 block">{name}</span>
                <textarea
                  value={values[name] ?? ""}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, [name]: e.target.value }))
                  }
                  rows={name.length > 8 ? 2 : 1}
                  placeholder={`Value for ${name}`}
                  className="w-full resize-none rounded-lg border border-line bg-bg px-3 py-2 text-sm text-text outline-none placeholder:text-faint focus:border-accent"
                />
              </label>
            ))}
          </div>
        )}

        {/* B. Single Content Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface2 p-1.5">
          <div className="flex flex-wrap gap-1">
            {toolbarTabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFormat(t.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  validFormat === t.id
                    ? "bg-accent text-[#15120e]"
                    : "text-muted hover:text-text"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <span className="mono-label text-xs text-faint whitespace-nowrap">
            {output.length} chars
          </span>
        </div>

        {/* C. Content Area — single container, stable dimensions */}
        <div className="min-h-[16rem]">
          {validFormat === "preview" && (
            <div
              className="wb-prose max-w-none overflow-auto rounded-xl border border-line bg-surface2 p-5 text-sm leading-relaxed text-text"
              dangerouslySetInnerHTML={{ __html: renderedHtml }}
            />
          )}

          {validFormat === "skillmd" && (
            <>
              <textarea
                value={skillMd}
                onChange={(e) => setRawDraft(e.target.value)}
                rows={14}
                spellCheck={false}
                aria-label="SKILL.md source"
                className="w-full resize-y rounded-xl border border-line bg-surface2 p-4 font-mono text-[12px] leading-relaxed text-text outline-none focus:border-accent"
              />
              {rawDraft !== null && detected.length > 0 && (
                <p className="mt-2 text-xs text-faint">
                  You've edited the file directly, so values already filled in no
                  longer follow the variable fields. Reset to start again.
                </p>
              )}
            </>
          )}

          {validFormat === "engineering" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-line bg-surface2 p-4">
                <p className="mb-4 text-sm text-muted">
                  Fill in each section to build a structured skill. Sections you
                  leave empty are skipped in the output — the generated SKILL.md
                  only includes what you provide.
                </p>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mono-label mb-1 block">Purpose</span>
                    <textarea
                      value={engPurpose}
                      onChange={(e) => setEngPurpose(e.target.value)}
                      rows={2}
                      placeholder="What the skill accomplishes and the problem it addresses"
                      className="w-full resize-none rounded-lg border border-line bg-bg px-3 py-2 text-sm text-text outline-none placeholder:text-faint focus:border-accent"
                    />
                  </label>

                  <label className="block">
                    <span className="mono-label mb-1 block">Activation conditions</span>
                    <textarea
                      value={engActivation}
                      onChange={(e) => setEngActivation(e.target.value)}
                      rows={2}
                      placeholder="When to use the skill, triggers, when not to use it"
                      className="w-full resize-none rounded-lg border border-line bg-bg px-3 py-2 text-sm text-text outline-none placeholder:text-faint focus:border-accent"
                    />
                  </label>

                  <label className="block sm:col-span-2">
                    <span className="mono-label mb-1 block">Inputs and context</span>
                    <textarea
                      value={engInputs}
                      onChange={(e) => setEngInputs(e.target.value)}
                      rows={2}
                      placeholder="Required information, optional context, missing information"
                      className="w-full resize-none rounded-lg border border-line bg-bg px-3 py-2 text-sm text-text outline-none placeholder:text-faint focus:border-accent"
                    />
                  </label>

                  <label className="block sm:col-span-2">
                    <span className="mono-label mb-1 block">Execution process</span>
                    <textarea
                      value={engProcess}
                      onChange={(e) => setEngProcess(e.target.value)}
                      rows={3}
                      placeholder="Ordered steps, how to inspect existing code, how to handle uncertainty"
                      className="w-full resize-none rounded-lg border border-line bg-bg px-3 py-2 text-sm text-text outline-none placeholder:text-faint focus:border-accent"
                    />
                  </label>

                  <label className="block sm:col-span-2">
                    <span className="mono-label mb-1 block">Quality guardrails</span>
                    <textarea
                      value={engGuardrails}
                      onChange={(e) => setEngGuardrails(e.target.value)}
                      rows={2}
                      placeholder="Common mistakes, dangerous assumptions, shortcuts to avoid"
                      className="w-full resize-none rounded-lg border border-line bg-bg px-3 py-2 text-sm text-text outline-none placeholder:text-faint focus:border-accent"
                    />
                  </label>

                  <label className="block">
                    <span className="mono-label mb-1 block">Verification</span>
                    <textarea
                      value={engVerification}
                      onChange={(e) => setEngVerification(e.target.value)}
                      rows={2}
                      placeholder="Checks to perform, expected results, failure conditions"
                      className="w-full resize-none rounded-lg border border-line bg-bg px-3 py-2 text-sm text-text outline-none placeholder:text-faint focus:border-accent"
                    />
                  </label>

                  <label className="block">
                    <span className="mono-label mb-1 block">Completion report</span>
                    <textarea
                      value={engCompletion}
                      onChange={(e) => setEngCompletion(e.target.value)}
                      rows={2}
                      placeholder="What to report when done — changes, tests, limitations"
                      className="w-full resize-none rounded-lg border border-line bg-bg px-3 py-2 text-sm text-text outline-none placeholder:text-faint focus:border-accent"
                    />
                  </label>
                </div>

                {engIssues.length > 0 ? (
                  <div className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3">
                    <div className="mono-label mb-1 text-amber-600">Structure warnings</div>
                    <ul className="space-y-1 text-xs text-amber-700">
                      {engIssues.map((issue, i) => (
                        <li key={i}>{issue}</li>
                      ))}
                    </ul>
                  </div>
                ) : engBody.trim() ? (
                  <div className="mt-4 rounded-lg border border-green-500/30 bg-green-500/5 p-3">
                    <span className="text-xs text-green-600">Structure looks complete ✓</span>
                  </div>
                ) : null}

                <div className="mt-4">
                  <div className="mono-label mb-2">Generated SKILL.md</div>
                  <textarea
                    value={engSkillMd}
                    rows={8}
                    spellCheck={false}
                    readOnly
                    className="w-full resize-y rounded-xl border border-line bg-surface2 p-4 font-mono text-[12px] leading-relaxed text-text"
                  />
                </div>
              </div>
            </div>
          )}

          {validFormat === "install" && (
            <pre className="max-h-[22rem] overflow-auto whitespace-pre-wrap rounded-xl border border-line bg-surface2 p-4 font-mono text-[12px] leading-relaxed text-text">
              {output}
            </pre>
          )}
        </div>

        {/* Footer: Download + privacy note */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <span className="text-xs text-faint">
            Everything runs locally in your browser. Nothing is uploaded.
          </span>
          <button
            type="button"
            onClick={download}
            className="rounded-full border border-line px-4 py-1.5 text-xs font-medium text-muted transition-colors hover:border-accent hover:text-accent"
          >
            Download {filename}
          </button>
        </div>
      </div>
    </div>
  );
}
