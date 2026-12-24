import { useEffect, useState } from "react";
import { MetalFx } from "metal-fx";

interface MetalPillProps {
  href: string;
  label: string;
}

export default function MetalPill({ href, label }: MetalPillProps) {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const sync = () => {
      const t = document.documentElement.getAttribute("data-theme");
      setIsDark(t !== "paper");
    };
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  return (
    <div className="inline-block rounded-full overflow-hidden">
      <MetalFx preset="gold" strength={0.9} theme={isDark ? "dark" : "light"}>
        <a
          href={href}
          className={`group inline-flex shrink-0 items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium tracking-[0.01em] active:scale-[0.97] transition-transform duration-150 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
            isDark
              ? "bg-black/70 text-white"
              : "bg-white/85 text-text"
          }`}
        >
          {label}
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            aria-hidden="true"
            className="shrink-0 transition-transform duration-200 ease-out group-hover:translate-x-0.5"
          >
            <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </MetalFx>
    </div>
  );
}
