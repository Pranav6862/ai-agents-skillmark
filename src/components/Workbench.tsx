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
  installCommand?: string;
  slug: string;
  formats: string[];
}

type Format = "skillmd" | "ready" | "install" | "md";

function buildSkillMd(
  name: string,
  description: string,
  filledBody: string
): string {
  const desc = description.trim() || "Use when the task matches this skill.";
  return `---\nname: ${name}\ndescription: ${toYamlString(desc)}\n---\n\n${filledBody}\n`;
}

export default function Workbench({
  body,
  variables = {},
  skillName,
  skillDescription,
  installGuide,
  installCommand,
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

  const [values, setValues] = useState<Record<string, string>>(allVars);
  const [editable, setEditable] = useState(body);
  const [format, setFormat] = useState<Format>(
    formats.includes("skillmd") ? "skillmd" : "ready"
  );
  const [view, setView] = useState<"read" | "raw">("read");
  const [copied, setCopied] = useState(false);
  const [installCopied, setInstallCopied] = useState(false);

  const varKeys = Object.keys(allVars).join("|");
  const [synced, setSynced] = useState(varKeys);
  if (synced !== varKeys) {
    setSynced(varKeys);
    setValues({ ...allVars });
  }

  // Track the copy-feedback timeout so it can be cleared on unmount.
  const copyTimerRef = useRef<number>(0);
  useEffect(() => {
    return () => window.clearTimeout(copyTimerRef.current);
  }, []);

  const filled = useMemo(() => fillPrompt(editable, values), [editable, values]);

  const offerSkill = formats.includes("skillmd");
  const offerInstall = formats.includes("install");

  const output = useMemo(() => {
    if (format === "skillmd") {
      return buildSkillMd(
        slugify(skillName || slug),
        skillDescription || "",
        filled
      );
    }
    if (format === "install") {
      if (installGuide) return installGuide;
      return `## Copy and use\n\n1. Copy the ready-to-use prompt below.\n2. Paste it into your AI tool.\n3. Fill in anything still marked {{...}}.\n\n---\n\n${filled}`;
    }
    if (format === "md") {
      return `# ${skillName || slug}\n\n${filled}`;
    }
    return filled;
  }, [format, filled, skillName, skillDescription, installGuide, slug]);

  const filename =
    format === "skillmd" ? `${slugify(skillName || slug)}.md` : `${slug}.md`;

  // Readable markdown rendering for the read view
  const renderedHtml = useMemo(() => {
    try {
      return marked.parse(filled, { async: false }) as string;
    } catch {
      return escapeHtml(filled);
    }
  }, [filled]);

  const copy = async (text: string, which: "main" | "install") => {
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
    if (which === "install") setInstallCopied(true);
    else setCopied(true);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      if (which === "install") setInstallCopied(false);
      else setCopied(false);
    }, 1600);
  };

  const download = () => {
    const blob = new Blob([output], { type: "text/markdown;charset=utf-8" });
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
    const fresh: Record<string, string> = {};
    Object.keys(allVars).forEach((v) => (fresh[v] = allVars[v] ?? ""));
    setValues(fresh);
  };

  const isSkill = offerSkill;
  const primaryLabel = isSkill ? "Copy skill" : "Copy prompt";
  const primaryText = isSkill
    ? "Full skill, ready to paste"
    : "Ready to paste into any AI tool";

  const formatTabs: { id: Format; label: string; hint: string }[] = [
    {
      id: "skillmd",
      label: "SKILL.md",
      hint: "Frontmatter + body",
    },
    { id: "ready", label: "Body", hint: "Markdown only" },
    { id: "install", label: "Install", hint: "Setup steps" },
    { id: "md", label: "Download", hint: ".md file" },
  ].filter((t) =>
    t.id === "skillmd" ? offerSkill : t.id === "install" ? offerInstall : true
  );

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex flex-col gap-5">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="mono-label mb-2">Workbench</div>
            <h3 className="display text-2xl sm:text-[1.6rem]">
              Copy-ready in one click.
            </h3>
            <p className="mt-1 text-sm text-muted">{primaryText}</p>
          </div>
          <button
            type="button"
            onClick={reset}
            className="rounded-full border border-line px-3.5 py-1.5 text-xs text-muted transition-colors hover:border-accent hover:text-accent"
          >
            Reset variables
          </button>
        </div>

        {/* Primary copy action — always visible, always first */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => copy(output, "main")}
            className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-[#15120e] shadow-sm transition-transform hover:scale-[1.02] active:scale-95"
          >
            {copied ? "Copied to clipboard ✓" : primaryLabel}
          </button>
          {installCommand && (
            <button
              type="button"
              onClick={() => copy(installCommand, "install")}
              className="rounded-full border border-line bg-surface2 px-5 py-3 text-sm font-medium text-text transition-colors hover:border-accent hover:text-accent"
            >
              {installCopied ? "Install copied ✓" : "Copy install"}
            </button>
          )}
        </div>

        {/* Install command chip */}
        {installCommand && (
          <div className="flex items-center gap-2 rounded-xl border border-line bg-surface2 p-3">
            <span className="mono-label shrink-0">$</span>
            <code className="flex-1 overflow-x-auto whitespace-nowrap font-mono text-[12.5px] text-text">
              {installCommand}
            </code>
            <button
              type="button"
              onClick={() => copy(installCommand, "install")}
              className="shrink-0 rounded-lg border border-line px-2.5 py-1 text-[11px] text-muted transition-colors hover:border-accent hover:text-accent"
            >
              {installCopied ? "✓" : "Copy"}
            </button>
          </div>
        )}

        {/* Variables */}
        {detected.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            {detected.map((name) => (
              <label
                key={name}
                className="block rounded-xl border border-line bg-surface2 p-3"
              >
                <span className="mono-label mb-1.5 block">{name}</span>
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

        {/* Format tabs */}
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-line bg-surface2 p-1.5">
          {formatTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFormat(t.id)}
              title={t.hint}
              className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                format === t.id
                  ? "bg-accent text-[#15120e]"
                  : "text-muted hover:text-text"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* View toggle: read (rendered markdown) / raw (editable text) */}
        {format !== "install" && (
          <div className="flex items-center justify-between gap-3">
            <div className="flex gap-1.5 rounded-xl border border-line bg-surface2 p-1.5">
              <button
                type="button"
                onClick={() => setView("read")}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  view === "read"
                    ? "bg-accent text-[#15120e]"
                    : "text-muted hover:text-text"
                }`}
              >
                Read
              </button>
              <button
                type="button"
                onClick={() => setView("raw")}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  view === "raw"
                    ? "bg-accent text-[#15120e]"
                    : "text-muted hover:text-text"
                }`}
              >
                Edit raw
              </button>
            </div>
            <span className="text-xs text-faint">{output.length} chars</span>
          </div>
        )}

        {/* Editable template (kept compact, raw mode) */}
        {view === "raw" && format !== "install" && (
          <textarea
            value={editable}
            onChange={(e) => setEditable(e.target.value)}
            rows={10}
            className="w-full resize-y rounded-xl border border-line bg-surface2 p-4 font-mono text-[12px] leading-relaxed text-text outline-none focus:border-accent"
          />
        )}

        {/* Preview / read view */}
        {format !== "install" && view === "read" && (
          <div
            className="wb-prose max-w-none overflow-auto rounded-xl border border-line bg-surface2 p-5 text-sm leading-relaxed text-text"
            dangerouslySetInnerHTML={{ __html: renderedHtml }}
          />
        )}

        {/* Install view */}
        {format === "install" && (
          <pre className="max-h-[22rem] overflow-auto whitespace-pre-wrap rounded-xl border border-line bg-surface2 p-4 font-mono text-[12px] leading-relaxed text-text">
            {output}
          </pre>
        )}

        {/* Secondary actions */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={download}
            className="rounded-full border border-line px-5 py-2.5 text-sm text-text transition-colors hover:border-accent hover:text-accent"
          >
            Download {filename}
          </button>
          <span className="text-xs text-faint">
            Everything runs locally in your browser. Nothing is uploaded.
          </span>
        </div>
      </div>
    </div>
  );
}
