import { useEffect, useMemo, useState } from "react";
import { formatStars, typeLabel, verificationLabel } from "../lib/utils";
import type { Resource } from "../data/resources";

interface LibraryBrowserProps {
  resources: Resource[];
  showTypes?: string[];
}

const BASE = import.meta.env.BASE_URL;

function routeFor(r: Resource): string {
  switch (r.type) {
    case "skill":
      return `${BASE}skills/${r.slug}`;
    case "prompt":
      return `${BASE}prompts/${r.slug}`;
    case "repo":
      return `${BASE}repos/${r.slug}`;
    case "mcp":
      return `${BASE}mcp/${r.slug}`;
    case "guide":
      return `${BASE}guides/${r.slug}`;
    default:
      return r.sourceUrl; // tools link to their source
  }
}

function sortRank(r: Resource): number {
  return (r.trending ? 4 : 0) + (r.featured ? 2 : 0);
}

// Custom checkbox component — styled to match the design system
function FilterCheckbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-muted transition-colors hover:text-text">
      <span
        role="checkbox"
        aria-checked={checked}
        tabIndex={0}
        onClick={() => onChange(!checked)}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            onChange(!checked);
          }
        }}
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
          checked
            ? "border-accent bg-accent"
            : "border-line bg-surface hover:border-accent"
        }`}
      >
        {checked && (
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#15120e"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        )}
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only"
      />
      {label}
    </label>
  );
}

export default function LibraryBrowser({
  resources,
  showTypes = ["skill", "prompt", "repo", "mcp", "guide", "tool"],
}: LibraryBrowserProps) {
  const [q, setQ] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [cats, setCats] = useState<Set<string>>(new Set());
  const [sort, setSort] = useState<"trending" | "stars" | "new" | "name">("trending");

  // Initialize from the URL query (?q=) so /search works
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initial = params.get("q") ?? "";
    setQ(initial);
  }, []);

  const categories = useMemo(
    () => [...new Set(resources.map((r) => r.category))].sort(),
    [resources]
  );

  const list = useMemo(() => {
    const query = q.trim().toLowerCase();
    return resources.filter((r) => {
      if (typeFilter !== "all" && r.type !== typeFilter) return false;
      if (cats.size > 0 && !cats.has(r.category)) return false;
      if (query) {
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
        if (!hay.includes(query)) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sort === "stars") return (b.stars ?? 0) - (a.stars ?? 0);
      if (sort === "new") return b.added.localeCompare(a.added);
      if (sort === "name") return a.title.localeCompare(b.title);
      return sortRank(b) - sortRank(a) || (b.stars ?? 0) - (a.stars ?? 0);
    });
  }, [resources, q, typeFilter, cats, sort]);

  return (
    <div className="grid gap-8 lg:grid-cols-[16rem_1fr] lg:gap-12">
      {/* Sidebar filters */}
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="space-y-7">
          <div>
            <div className="mono-label mb-2.5">Type</div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "all", label: "All" },
                ...showTypes.map((t) => ({ id: t, label: typeLabel(t) })),
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTypeFilter(t.id)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    typeFilter === t.id
                      ? "border-accent text-accent"
                      : "border-line text-muted hover:text-text"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mono-label mb-2.5">Category</div>
            <div className="space-y-2.5">
              {categories.map((c) => (
                <FilterCheckbox
                  key={c}
                  checked={cats.has(c)}
                  onChange={(checked) => {
                    setCats((prev) => {
                      const next = new Set(prev);
                      if (checked) next.add(c);
                      else next.delete(c);
                      return next;
                    });
                  }}
                  label={c}
                />
              ))}
            </div>
          </div>

          <div>
            <div className="mono-label mb-2.5">Sort</div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-text outline-none focus:border-accent"
            >
              <option value="trending">Trending &amp; featured</option>
              <option value="stars">Most stars</option>
              <option value="new">Newest</option>
              <option value="name">A → Z</option>
            </select>
          </div>
        </div>
      </aside>

      {/* Grid */}
      <div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-md">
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
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filter within this library…"
              aria-label="Filter resources"
              className="w-full rounded-full border border-line bg-surface py-2.5 pl-10 pr-4 text-sm text-text outline-none placeholder:text-faint focus:border-accent"
            />
          </div>
          <span className="mono-label">
            {list.length} {list.length === 1 ? "resource" : "resources"}
          </span>
        </div>

        {list.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line py-20 text-center">
            <p className="text-muted">Nothing matches this filter combination.</p>
            <button
              type="button"
              onClick={() => {
                setQ("");
                setTypeFilter("all");
                setCats(new Set());
              }}
              className="mt-3 text-sm text-accent hover:underline"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid scroll-mt-28 items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3 sm-cascade" id="library-grid">
            {list.map((r, i) => (
              <a
                key={r.id}
                style={{ ["--stagger" as string]: String(i % 6) }}
                href={routeFor(r)}
                target={r.type === "tool" ? "_blank" : undefined}
                rel={r.type === "tool" ? "noopener noreferrer" : undefined}
                className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-5 transition-all hover:-translate-y-0.5 hover:border-accent/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {/* A. Top — Repository identity */}
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="mono-label">{typeLabel(r.type)}</span>
                  <span className="mono-label text-faint">{verificationLabel(r.verification)}</span>
                </div>
                <h3 className="display mt-2 text-lg leading-snug text-text break-words">
                  {r.title}
                </h3>

                {/* B. Middle — Description & tags */}
                <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-muted">
                  {r.description}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {r.compatibility.slice(0, 3).map((c) => (
                    <span
                      key={c}
                      className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted"
                    >
                      {c}
                    </span>
                  ))}
                </div>

                {/* C. Bottom — Metadata with divider */}
                <div className="mt-4 flex items-center border-t border-line pt-3">
                  {r.stars ? (
                    <span className="flex items-center gap-1 text-xs text-faint">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                      </svg>
                      {formatStars(r.stars)}
                    </span>
                  ) : null}
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
