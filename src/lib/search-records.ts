/**
 * The records the search box needs, and nothing more. Shared by the
 * search index endpoint (/search-index.json) and the search bar, so the
 * data the search matches against is defined in one place.
 */
export interface SearchRecord {
  id: string;
  title: string;
  description: string;
  tags: string;
  category: string;
  author: string;
  type: string;
  url: string;
  stars?: number;
  verification: string;
}

export function routeFor(
  r: { type: string; sourceUrl: string; slug: string },
  routeBase: string,
): string {
  switch (r.type) {
    case "skill": return `${routeBase}skills/${r.slug}`;
    case "prompt": return `${routeBase}prompts/${r.slug}`;
    case "repo": return `${routeBase}repos/${r.slug}`;
    case "mcp": return `${routeBase}mcp/${r.slug}`;
    case "guide": return `${routeBase}guides/${r.slug}`;
    default: return r.sourceUrl;
  }
}

export function searchRecords(
  resources: Array<{
    id: string; title: string; description: string; tags: string[];
    category: string; author: string; type: string; sourceUrl: string;
    slug: string; stars?: number; verification: string;
  }>,
  routeBase: string,
): SearchRecord[] {
  return resources.map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    tags: r.tags.join(" "),
    category: r.category,
    author: r.author,
    type: r.type,
    url: routeFor(r, routeBase),
    stars: r.stars,
    verification: r.verification,
  }));
}
