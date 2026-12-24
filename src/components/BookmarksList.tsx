import { useEffect, useState } from "react";
import { formatStars, typeLabel, verificationLabel } from "../lib/utils";
import type { Resource } from "../data/resources";

const KEY = "skillmark:bookmarks";

const BASE = import.meta.env.BASE_URL;
// Ensure BASE ends with a trailing slash so route paths don't merge.
const ROUTE_BASE = BASE.endsWith("/") ? BASE : BASE + "/";

function routeFor(r: Resource): string {
  switch (r.type) {
    case "skill":
      return `${ROUTE_BASE}skills/${r.slug}`;
    case "prompt":
      return `${ROUTE_BASE}prompts/${r.slug}`;
    case "repo":
      return `${ROUTE_BASE}repos/${r.slug}`;
    case "mcp":
      return `${ROUTE_BASE}mcp/${r.slug}`;
    case "guide":
      return `${ROUTE_BASE}guides/${r.slug}`;
    default:
      return r.sourceUrl;
  }
}

export default function BookmarksList({ resources }: { resources: Resource[] }) {
  const [slugs, setSlugs] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      setSlugs(raw ? JSON.parse(raw) : []);
    } catch {
      setSlugs([]);
    }
    const onChange = () => {
      try {
        const raw = localStorage.getItem(KEY);
        setSlugs(raw ? JSON.parse(raw) : []);
      } catch {
        setSlugs([]);
      }
    };
    window.addEventListener("storage", onChange);
    window.addEventListener("skillmark:bookmarks-changed", onChange);
    return () => {
      window.removeEventListener("storage", onChange);
      window.removeEventListener("skillmark:bookmarks-changed", onChange);
    };
  }, []);

  const items = slugs
    .map((s) => resources.find((r) => r.slug === s))
    .filter(Boolean) as Resource[];

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line py-16 text-center">
        <p className="text-muted">You haven't bookmarked anything yet.</p>
        <p className="mt-2 text-sm text-faint">
          Tap the “Save” button on any resource card — it stays on this device.
        </p>
        <a
          href={`${import.meta.env.BASE_URL}/skills`}
          className="mt-5 inline-flex rounded-full border border-line px-4 py-2 text-sm text-text transition-colors hover:border-accent hover:text-accent"
        >
          Browse the library
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-3 sm-cascade">
      {items.map((r, i) => (
        <a
          key={r.id}
          href={routeFor(r)}
          target={r.type === "tool" ? "_blank" : undefined}
          rel={r.type === "tool" ? "noopener noreferrer" : undefined}
          className="spotlight-card group flex flex-col rounded-2xl border border-line bg-surface p-5 transition-[border-color,transform] hover:-translate-y-0.5 hover:border-accent/60 sm:flex-row sm:items-center sm:justify-between"
          style={{ ["--stagger" as string]: String(i % 6) }}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="mono-label">{typeLabel(r.type)}</span>
              <span className="mono-label text-faint">{verificationLabel(r.verification)}</span>
              {r.stars ? <span className="text-xs text-faint">★ {formatStars(r.stars)}</span> : null}
            </div>
            <h3 className="display mt-2 truncate text-lg">{r.title}</h3>
            <p className="line-clamp-1 text-sm text-muted">{r.description}</p>
          </div>
          <span className="mt-3 shrink-0 text-faint transition-transform group-hover:translate-x-0.5 sm:mt-0">→</span>
        </a>
      ))}
    </div>
  );
}
