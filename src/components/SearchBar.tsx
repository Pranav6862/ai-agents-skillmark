import { useEffect, useMemo, useRef, useState } from "react";
import FlexSearch from "flexsearch";
import { formatStars, typeLabel, verificationLabel } from "../lib/utils";
import type { Resource } from "../data/resources";

interface SearchBarProps {
  resources: Resource[];
  placeholder?: string;
  compact?: boolean;
}

interface Hit {
  id: string;
  title: string;
  type: string;
  category: string;
  author: string;
  stars?: number;
  verification: string;
  url: string;
  snippet: string;
  score: number;
}

// Module-level FlexSearch index cache. Rebuilding the index on every page
// navigation is expensive (FlexSearch Document creation + forEach add).
// The browser caches the JS module across same-tab navigations, so this
// cache persists across Astro page loads within the same tab — the index
// is built once and reused.
let _indexCache: { key: string; doc: FlexSearch.Document } | null = null;

function buildIndex(resources: Resource[]): FlexSearch.Document {
  const key = `${resources.length}:${resources[0]?.id ?? ""}:${resources[resources.length - 1]?.id ?? ""}`;
  if (_indexCache && _indexCache.key === key) return _indexCache.doc;
  const doc = new FlexSearch.Document({
    tokenize: "forward",
    cache: 64,
    document: {
      id: "id",
      index: [
        { field: "title", tokenize: "forward" },
        { field: "description", tokenize: "forward" },
        { field: "tags", tokenize: "forward" },
        { field: "category", tokenize: "forward" },
        { field: "author", tokenize: "forward" },
      ],
    },
  });
  const BASE = import.meta.env.BASE_URL;
  // Ensure BASE ends with a trailing slash so route paths don't merge.
  const ROUTE_BASE = BASE.endsWith("/") ? BASE : BASE + "/";
  resources.forEach((r) =>
    doc.add({
      id: r.id,
      title: r.title,
      description: r.description,
      tags: r.tags.join(" "),
      category: r.category,
      author: r.author,
      type: r.type,
      url:
        r.type === "tool"
          ? r.sourceUrl
          : `${ROUTE_BASE}${r.type === "skill" ? "skills" : r.type === "prompt" ? "prompts" : r.type === "repo" ? "repos" : r.type === "mcp" ? "mcp" : "guides"}/${r.slug}`,
      stars: r.stars,
      verification: r.verification,
    })
  );
  _indexCache = { key, doc };
  return doc;
}

export default function SearchBar({
  resources,
  placeholder = "Search skills, prompts, repos…",
  compact = false,
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  const index = useMemo(() => buildIndex(resources), [resources]);

  const hits = useMemo<Hit[]>(() => {
    const q = query.trim();
    if (!q) return [];
    try {
      const results = index.search(q, { limit: 6 });
      // Document index returns arrays of docs; normalize
      const flat: any[] = Array.isArray(results) ? results.flat(2) : results;
      return flat.slice(0, 6).map((h) => ({
        id: h.id,
        title: h.title,
        type: h.type,
        category: h.category,
        author: h.author,
        stars: h.stars,
        verification: h.verification,
        url: h.url,
        snippet: h.description ?? "",
        score: 0,
      }));
    } catch {
      return [];
    }
  }, [query, index]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
        setFocused(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const go = (url: string) => {
    setOpen(false);
    setQuery("");
    window.location.href = url;
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setOpen(true);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, hits.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (hits[active]) go(hits[active].url);
      else if (query.trim()) window.location.href = `${import.meta.env.BASE_URL}search?q=${encodeURIComponent(query.trim())}`;
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={boxRef} className="relative w-full">
      <div
        className={`relative flex items-center rounded-full border border-line bg-surface transition-colors ${
          focused ? "border-accent" : ""
        } ${compact ? "px-4 py-2" : "px-5 py-3.5"}`}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="shrink-0 text-muted"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            setFocused(true);
            setOpen(true);
          }}
          onKeyDown={onKey}
          placeholder={placeholder}
          aria-label="Search the library"
          className="w-full bg-transparent px-3 text-sm text-text outline-none placeholder:text-faint"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setOpen(false);
            }}
            aria-label="Clear search"
            className="shrink-0 text-faint hover:text-text"
          >
            ✕
          </button>
        )}
      </div>

      {open && hits.length > 0 && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)]">
          {hits.map((h, i) => (
            <button
              key={h.id}
              type="button"
              onMouseEnter={() => setActive(i)}
              onClick={() => go(h.url)}
              className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors ${
                i === active ? "bg-surface2" : ""
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-medium text-text">{h.title}</span>
                  <span className="mono-label shrink-0">{typeLabel(h.type)}</span>
                </div>
                <p className="mt-0.5 line-clamp-1 text-xs text-muted">{h.snippet}</p>
              </div>
              <div className="shrink-0 text-right">
                {h.stars ? (
                  <span className="text-xs text-faint">★ {formatStars(h.stars)}</span>
                ) : (
                  <span className="mono-label">{verificationLabel(h.verification)}</span>
                )}
              </div>
            </button>
          ))}
          <div className="border-t border-line px-4 py-2">
            <button
              type="button"
              onClick={() => window.location.href = `${import.meta.env.BASE_URL}search?q=${encodeURIComponent(query.trim())}`}
              className="text-xs text-accent hover:underline"
            >
              See all results for “{query.trim()}” →
            </button>
          </div>
        </div>
      )}

      {open && query.trim() && hits.length === 0 && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-muted shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)]">
          No matches for “{query.trim()}”. Try
          <button
            type="button"
            onClick={() => window.location.href = `${import.meta.env.BASE_URL}search?q=${encodeURIComponent(query.trim())}`}
            className="ml-1 text-accent hover:underline"
          >
            browse the library →
          </button>
        </div>
      )}
    </div>
  );
}
