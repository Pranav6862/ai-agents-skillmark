import { useEffect, useMemo, useState } from "react";
import { formatStars, typeLabel, verificationDefinitions, verificationLabel } from "../lib/utils";
import type { BrowserResource } from "../lib/browser-records";

interface LibraryBrowserProps {
  resources: BrowserResource[];
  showTypes?: string[];
  searchPlaceholder?: string;
}

/** Map showTypes to a context-aware search placeholder. */
function placeholderFor(showTypes: string[]): string {
  if (showTypes.length === 1) {
    switch (showTypes[0]) {
      case "skill": return "Search skills…";
      case "repo": return "Search repositories…";
      case "prompt": return "Search prompts…";
      case "mcp": return "Search MCP servers…";
    }
  }
  return "Search resources…";
}

const BASE = import.meta.env.BASE_URL;
// Ensure BASE ends with a trailing slash so route paths don't merge:
// BASE=/ai-agents-skillmark → /ai-agents-skillmark/repos/slug (not /ai-agents-skillmarkrepos/slug)
const ROUTE_BASE = BASE.endsWith("/") ? BASE : BASE + "/";

function routeFor(r: BrowserResource): string {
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
      return r.sourceUrl; // tools link to their source
  }
}

function sortRank(r: BrowserResource): number {
  return (r.trending ? 4 : 0) + (r.featured ? 2 : 0);
}

export default function LibraryBrowser({
  resources,
  showTypes = ["skill", "prompt", "repo", "mcp", "guide", "tool"],
  searchPlaceholder,
}: LibraryBrowserProps) {
  // Derive the context-aware search placeholder from showTypes unless explicitly provided
  const resolvedPlaceholder =
    searchPlaceholder ?? placeholderFor(showTypes);
  // Search query — controlled state, always a string
  const [q, setQ] = useState("");

  // Active category — "all" or a specific category name
  const [activeCat, setActiveCat] = useState("all");

  // Sort preference
  const [sort, setSort] = useState<"trending" | "stars" | "new" | "name">("trending");

  // Restore search, category and sort from the URL on mount, so filters
  // survive a reload and can be shared as links.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setQ(params.get("q") ?? "");
    const cat = params.get("cat");
    if (cat) setActiveCat(cat);
    const s = params.get("sort");
    if (s === "trending" || s === "stars" || s === "new" || s === "name") setSort(s);
  }, []);

  // Write non-default filters back to the URL with replaceState, so the
  // history is not filled with one entry per keystroke.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const put = (key: string, value: string, fallback: string) =>
      value && value !== fallback ? params.set(key, value) : params.delete(key);
    put("q", q, "");
    put("cat", activeCat, "all");
    put("sort", sort, "trending");
    const qs = params.toString();
    window.history.replaceState(
      null,
      "",
      window.location.pathname + (qs ? `?${qs}` : "") + window.location.hash,
    );
  }, [q, activeCat, sort]);

  // Derive category list from the resource data
  const categories = useMemo(
    () => [...new Set(resources.map((r) => r.category))].sort(),
    [resources]
  );

  // Filtered + sorted list — recomputes whenever any state changes
  const list = useMemo(() => {
    // Every word must appear, in any order or field.
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);

    const filtered = resources.filter((r) => {
      // Category filter
      if (activeCat !== "all" && r.category !== activeCat) return false;

      // Search filter — only applies when there's a non-empty query
      if (terms.length) {
        const hay = (
          r.title +
          " " +
          r.description +
          " " +
          r.tags.join(" ") +
          " " +
          r.author +
          " " +
          r.category
        ).toLowerCase();
        if (!terms.every((t) => hay.includes(t))) return false;
      }

      return true;
    });

    // Sort
    if (sort === "stars") return filtered.sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0));
    if (sort === "new") return filtered.sort((a, b) => b.added.localeCompare(a.added));
    if (sort === "name") return filtered.sort((a, b) => a.title.localeCompare(b.title));
    return filtered.sort(
      (a, b) => sortRank(b) - sortRank(a) || (b.stars ?? 0) - (a.stars ?? 0)
    );
  }, [resources, q, activeCat, sort]);

  // Clear search query (used by the clear button and empty state)
  const clearSearch = () => setQ("");

  const hasQuery = q.trim().length > 0;

  return (
    <div>
      {/* Unified filter & search toolbar */}
      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Left group — Category pills + Search */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryPill
              active={activeCat === "all"}
              onClick={() => setActiveCat("all")}
            >
              All
            </CategoryPill>
            {categories.map((c) => (
              <CategoryPill
                key={c}
                active={activeCat === c}
                onClick={() => setActiveCat(c)}
              >
                {c}
              </CategoryPill>
            ))}
          </div>

          {/* Search input with clear button */}
          <div className="relative w-full sm:w-56">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={resolvedPlaceholder}
              aria-label={resolvedPlaceholder}
              className="h-9 w-full rounded-lg border border-line bg-surface pl-10 pr-9 text-sm text-text outline-none transition-colors placeholder:text-faint focus:border-accent"
            />
            {hasQuery && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded text-faint transition-colors hover:text-text"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Right group — Result count + Sort */}
        <div className="flex flex-shrink-0 items-center gap-3">
          <span className="mono-label whitespace-nowrap">
            {list.length} {list.length === 1 ? "resource" : "resources"}
          </span>
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              aria-label="Sort resources"
              className="h-9 appearance-none rounded-lg border border-line bg-surface pl-3 pr-9 text-sm text-text outline-none transition-colors focus:border-accent"
            >
              <option value="trending">Trending &amp; featured</option>
              <option value="stars">Most stars</option>
              <option value="new">Newest</option>
              <option value="name">A → Z</option>
            </select>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
            >
              <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>

      {/* Empty state */}
      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line py-20 text-center">
          <p className="text-muted">
            {hasQuery
              ? "No resources match your search."
              : "No resources in this category."}
          </p>
          <button
            type="button"
            onClick={() => {
              clearSearch();
              setActiveCat("all");
            }}
            className="mt-3 text-sm text-accent hover:underline"
          >
            Clear search and filters
          </button>
        </div>
      ) : (
        <>
        <details className="mb-4 text-sm text-muted">
          <summary className="cursor-pointer text-faint hover:text-text">What do the badges mean?</summary>
          <dl className="mt-3 grid gap-2 sm:grid-cols-[max-content_1fr] sm:gap-x-4">
            {verificationDefinitions.map((d) => (
              <div key={d.label} className="contents">
                <dt className="mono-label text-text">{d.label}</dt>
                <dd>{d.meaning}</dd>
              </div>
            ))}
          </dl>
        </details>
        <div className="grid scroll-mt-28 items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3 sm-cascade" id="library-grid">
          {list.map((r, i) => (
            <a
              key={r.id}
              style={{ ["--stagger" as string]: String(i % 6) }}
              href={routeFor(r)}
              target={r.type === "tool" ? "_blank" : undefined}
              rel={r.type === "tool" ? "noopener noreferrer" : undefined}
              className="spotlight-card group flex h-full min-w-0 flex-col rounded-2xl border border-line bg-surface p-5 transition-[border-color,transform] hover:-translate-y-0.5 hover:border-accent/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {/* A. Top — Repository identity */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="mono-label">{typeLabel(r.type)}</span>
                <span
                  className="mono-label text-faint"
                  title={
                    r.verificationDate
                      ? `${verificationLabel(r.verification)} · checked ${r.verificationDate}`
                      : verificationLabel(r.verification)
                  }
                >
                  {verificationLabel(r.verification)}
                </span>
              </div>
              <h3 className="display mt-2 text-lg leading-snug text-text break-words">
                {r.title}
              </h3>

              {/* B. Middle — Description & tags */}
              <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-muted">
                {r.description}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {r.compatibility.slice(0, 3).map((c) => (
                  <span
                    key={c}
                    className="rounded-full border border-line px-3 py-1 text-xs text-muted"
                  >
                    {c}
                  </span>
                ))}
              </div>

              {/* C. Bottom — Metadata with divider */}
              <div className="mt-4 flex items-center border-t border-line pt-3">
                {r.stars ? (
                  <span className="flex items-center gap-1 text-xs text-faint">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                    {formatStars(r.stars)}
                  </span>
                ) : null}
              </div>
              <div className="card-glare" aria-hidden="true" />
            </a>
          ))}
        </div>
        </>
      )}
    </div>
  );
}

// Category pill component — reusable, accessible
function CategoryPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
        active
          ? "bg-accent text-[#15120e] border border-accent"
          : "border border-line text-muted hover:text-text"
      }`}
    >
      {children}
    </button>
  );
}
