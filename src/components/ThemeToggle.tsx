import { useCallback, useEffect, useState } from "react";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<"ink" | "paper">("paper");

  // Apply theme without re-running the listener setup.
  const apply = useCallback((t: "ink" | "paper") => {
    setTheme(t);
    document.documentElement.dataset.theme = t;
    try {
      localStorage.setItem("skillmark:theme", t);
    } catch {
      /* ignore */
    }
  }, []);

  // Run once on mount: read saved theme, apply it, set up keyboard listener.
  // Listener is stable (depends only on `apply`, which is stable) so it is
  // NOT re-added every time the theme toggles.
  useEffect(() => {
    const saved = localStorage.getItem("skillmark:theme");
    const initial = (saved === "ink" ? "ink" : "paper") as "ink" | "paper";
    document.documentElement.dataset.theme = initial;
    setTheme(initial);

    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "t" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        const current =
          document.documentElement.dataset.theme === "ink" ? "ink" : "paper";
        apply(current === "ink" ? "paper" : "ink");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [apply]);

  const toggle = () => {
    apply(theme === "ink" ? "paper" : "ink");
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${theme === "ink" ? "light" : "dark"} theme`}
      className="inline-flex h-9 items-center gap-2 rounded-full border border-line px-3.5 text-xs text-muted transition-colors hover:border-accent hover:text-accent"
    >
      {theme === "ink" ? (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" strokeLinecap="round" />
        </svg>
      ) : (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <span className="hidden sm:inline">{theme === "ink" ? "Light" : "Dark"}</span>
    </button>
  );
}
