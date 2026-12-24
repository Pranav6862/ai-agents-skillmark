import { useEffect, useState } from "react";
import { typeLabel } from "../lib/utils";

interface Item {
  slug: string;
  title: string;
  type: string;
  url: string;
  at: number;
}

const KEY = "skillmark:recent";

export default function RecentlyViewed() {
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* ignore */
    }
    const onChange = () => {
      try {
        const raw = localStorage.getItem(KEY);
        setItems(raw ? JSON.parse(raw) : []);
      } catch {
        /* ignore */
      }
    };
    window.addEventListener("storage", onChange);
    return () => window.removeEventListener("storage", onChange);
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <div>
          <div className="mono-label mb-2">Since your last visit</div>
          <h2 className="display text-2xl">Pick up where you left off</h2>
        </div>
        <a
          href={`${import.meta.env.BASE_URL}/bookmarks`}
          className="text-sm text-accent hover:underline"
        >
          All bookmarks →
        </a>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {items.slice(0, 4).map((it) => (
          <a
            key={it.slug}
            href={it.url}
            className="spotlight-card group flex items-center justify-between gap-3 rounded-xl border border-line bg-surface2 p-4 transition-colors hover:border-accent/60"
          >
            <div className="min-w-0">
              <div className="mono-label">{typeLabel(it.type)}</div>
              <div className="truncate text-sm font-medium text-text">{it.title}</div>
            </div>
            <span className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5">→</span>
          </a>
        ))}
      </div>
    </section>
  );
}
