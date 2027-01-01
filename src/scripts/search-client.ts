/**
 * Search client — loaded via Astro's bundled <script> on each SearchBar.
 * Uses FlexSearch for client-side indexing. Index is built lazily on
 * first input/focus, not on page load.
 */
import FlexSearch from "flexsearch";

export function escapeHtml(s: string): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatStars(n?: number): string {
  if (n == null) return "";
  if (n >= 1000) return (n / 1000).toFixed(n >= 10000 ? 0 : 1) + "k";
  return String(n);
}

// Module-level FlexSearch index cache. Rebuilt only when data changes.
let _indexCache: { key: string; doc: FlexSearch.Document<any, any> } | null = null;

function buildIndex(data: any[]): FlexSearch.Document<any, any> {
  const key = `${data.length}:${data[0]?.id ?? ""}:${data[data.length - 1]?.id ?? ""}`;
  if (_indexCache && _indexCache.key === key) return _indexCache.doc;
  const doc = new FlexSearch.Document<any, any>({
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
  data.forEach((r) =>
    doc.add({
      id: r.id,
      title: r.title,
      description: r.description,
      tags: r.tags,
      category: r.category,
      author: r.author,
      type: r.type,
      url: r.url,
      stars: r.stars,
      verification: r.verification,
    })
  );
  _indexCache = { key, doc };
  return doc;
}

export function initSearchBar(root: HTMLElement): void {
  const input = root.querySelector("[data-search-input]") as HTMLInputElement;
  const wrap = root.querySelector("[data-search-input-wrap]") as HTMLElement;
  const resultsEl = root.querySelector("[data-search-results]") as HTMLElement;
  const emptyEl = root.querySelector("[data-search-empty]") as HTMLElement;
  const clearBtn = root.querySelector("[data-search-clear]") as HTMLElement;
  if (!input) return;

  // Read data from the page's JSON script tag
  const dataScript = document.querySelector("script[data-search-data]");
  if (!dataScript) return;
  let parsed: any;
  try {
    parsed = JSON.parse(dataScript.textContent || "{}");
  } catch {
    return;
  }
  const typeLabels: Record<string, string> = parsed.typeLabels || {};
  const verificationLabels: Record<string, string> = parsed.verificationLabels || {};
  const baseUrl: string = parsed.baseUrl || "";
  // The records come from /search-index.json on first use, not from the
  // page, so every page stays light. The browser caches the file after that.
  let data: any[] = [];
  let byId = new Map<string, any>();
  let dataReady: Promise<void> | null = null;
  function loadData(): Promise<void> {
    if (!dataReady) {
      dataReady = fetch(`${baseUrl}search-index.json`)
        .then((r) => {
          if (!r.ok) throw new Error("search index unavailable");
          return r.json();
        })
        .then((j) => {
          data = j.data || [];
          byId = new Map(data.map((r) => [r.id, r]));
        });
    }
    return dataReady;
  }

  let index: FlexSearch.Document<any, any> | null = null;
  let debounceTimer = 0;
  let active = 0;
  let hits: any[] = [];
  let renderedQuery = "";

  function getHits(q: string): any[] {
    const query = q.trim();
    if (!query) return [];
    try {
      // Document.search returns one { field, result: id[] } group per matching
      // field, in index order (title first), so a record can appear repeatedly.
      const groups = index!.search(query, { limit: 6 }) as unknown as { result: string[] }[];
      const ids = [...new Set(groups.flatMap((g) => g.result))];
      return ids.slice(0, 6).map((id) => byId.get(id));
    } catch {
      return [];
    }
  }

  function hideDropdown() {
    resultsEl.classList.add("hidden");
    emptyEl.classList.add("hidden");
  }

  function render() {
    const q = input.value.trim();
    renderedQuery = q;
    if (!q) {
      hideDropdown();
      clearBtn.classList.add("hidden");
      return;
    }
    clearBtn.classList.remove("hidden");
    active = 0;
    hits = getHits(q);
    if (hits.length > 0) {
      renderResults();
      emptyEl.classList.add("hidden");
      resultsEl.classList.remove("hidden");
    } else {
      renderEmpty(q);
      resultsEl.classList.add("hidden");
      emptyEl.classList.remove("hidden");
    }
  }

  function renderResults() {
    resultsEl.innerHTML = hits
      .map((h, i) => {
        const stars = h.stars ? `★ ${formatStars(h.stars)}` : "";
        const ver = verificationLabels[h.verification] || h.verification;
        const meta = stars || `<span class="mono-label">${escapeHtml(ver)}</span>`;
        return `<button type="button" data-hit="${i}" class="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors ${i === active ? "bg-surface2" : ""}">
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2">
                <span class="truncate text-sm font-medium text-text">${escapeHtml(h.title)}</span>
                <span class="mono-label shrink-0">${typeLabels[h.type] || h.type}</span>
              </div>
              <p class="mt-1 line-clamp-1 text-xs text-muted">${escapeHtml(h.description || "")}</p>
            </div>
            <div class="shrink-0 text-right">${meta}</div>
          </button>`;
      })
      .join("") + `<div class="border-t border-line px-4 py-2">
          <button type="button" data-see-all class="text-xs text-accent hover:underline">See all results for "${escapeHtml(input.value.trim())}" →</button>
        </div>`;
  }

  function renderEmpty(q: string) {
    emptyEl.innerHTML = `<div class="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-muted shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)]">
        No matches for "${escapeHtml(q)}". Try
        <button type="button" data-see-all class="ml-1 text-accent hover:underline">browse the library →</button>
      </div>`;
  }

  function go(url: string) {
    window.location.href = url;
  }

  function setActive(i: number) {
    const btns = resultsEl.querySelectorAll("[data-hit]");
    active = Math.max(0, Math.min(i, hits.length - 1));
    btns.forEach((b, idx) => {
      b.classList.toggle("bg-surface2", idx === active);
    });
  }

  function onInput() {
    window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(render, 100);
  }

  function onFocus() {
    wrap.classList.add("border-accent");
    ensureIndex().then(() => {
      if (input.value.trim()) render();
    });
  }

  function onBlur() {
    wrap.classList.remove("border-accent");
  }

  function onKeydown(e: KeyboardEvent) {
    if (!input.value.trim()) return;
    if (e.key === "ArrowDown") {
      if (resultsEl.classList.contains("hidden")) {
        ensureIndex().then(render);
        return;
      }
      e.preventDefault();
      setActive(active + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive(active - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      // Enter can arrive before the debounced render of the latest keystroke.
      if (input.value.trim() !== renderedQuery) render();
      if (hits[active]) {
        go(hits[active].url);
      } else {
        go(`${baseUrl}search?q=${encodeURIComponent(input.value.trim())}`);
      }
    } else if (e.key === "Escape") {
      window.clearTimeout(debounceTimer);
      hideDropdown();
      input.blur();
    }
  }

  function onClickOutside(e: MouseEvent) {
    if (!root.contains(e.target as Node)) {
      hideDropdown();
      wrap.classList.remove("border-accent");
    }
  }

  // Tabbing away closes the dropdown. A null target is left to the mousedown
  // handler: Safari does not focus buttons on click.
  function onFocusOut(e: FocusEvent) {
    const next = e.relatedTarget as Node | null;
    if (next && !root.contains(next)) hideDropdown();
  }

  function onResultClick(e: MouseEvent) {
    const target = e.target as HTMLElement;
    const hitBtn = target.closest("[data-hit]") as HTMLElement;
    const seeAll = target.closest("[data-see-all]") as HTMLElement;
    if (hitBtn) {
      const idx = Number(hitBtn.getAttribute("data-hit"));
      if (hits[idx]) go(hits[idx].url);
    } else if (seeAll) {
      go(`${baseUrl}search?q=${encodeURIComponent(input.value.trim())}`);
    }
  }

  function onResultHover(e: MouseEvent) {
    const target = e.target as HTMLElement;
    const hitBtn = target.closest("[data-hit]") as HTMLElement;
    if (hitBtn) {
      const idx = Number(hitBtn.getAttribute("data-hit"));
      setActive(idx);
    }
  }

  // Load the records and build the FlexSearch index on first input/focus,
  // not on page load. If the file cannot load, search shows no matches.
  function ensureIndex(): Promise<void> {
    return loadData()
      .then(() => {
        if (!index) index = buildIndex(data);
      })
      .catch(() => {});
  }

  input.addEventListener("input", () => { ensureIndex().then(onInput); });
  input.addEventListener("focus", onFocus);
  input.addEventListener("blur", onBlur);
  input.addEventListener("keydown", onKeydown);
  clearBtn.addEventListener("click", () => {
    input.value = "";
    clearBtn.classList.add("hidden");
    hideDropdown();
    input.focus();
  });
  document.addEventListener("mousedown", onClickOutside);
  root.addEventListener("focusout", onFocusOut);
  resultsEl.addEventListener("click", onResultClick);
  resultsEl.addEventListener("mouseover", onResultHover);
  emptyEl.addEventListener("click", onResultClick);
}

// Initialize all search bars on the page
document.querySelectorAll("[data-searchbar]").forEach((el) => {
  initSearchBar(el as HTMLElement);
});
