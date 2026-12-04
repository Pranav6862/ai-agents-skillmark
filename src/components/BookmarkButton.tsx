import { useEffect, useState } from "react";

interface Props {
  slug: string;
  title: string;
  className?: string;
}

const KEY = "skillmark:bookmarks";

function read(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function write(list: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent("skillmark:bookmarks-changed"));
  } catch {
    /* storage may be unavailable — bookmarks just won't persist */
  }
}

export default function BookmarkButton({ slug, title, className = "" }: Props) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(read().includes(slug));
    const onChange = () => setSaved(read().includes(slug));
    window.addEventListener("skillmark:bookmarks-changed", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("skillmark:bookmarks-changed", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, [slug]);

  const toggle = () => {
    const next = saved ? read().filter((s) => s !== slug) : [slug, ...read()];
    write(next);
    setSaved(!saved);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${title} from saved resources` : `Save ${title} to your saved resources`}
      title={saved ? "Saved — click to remove" : "Save to your saved resources"}
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs transition-colors ${
        saved
          ? `border-accent text-accent ${className}`
          : `border-line text-muted hover:border-accent hover:text-accent ${className}`
      }`}
    >
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill={saved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      </svg>
      {saved ? "Saved" : "Save to list"}
    </button>
  );
}
