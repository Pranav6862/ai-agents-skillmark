import { resources, collections } from "../data/resources";
import blogData from "../data/blog.json";

export async function GET(context) {
  const site = (context.site ?? "https://agent-skillmark.example").toString().replace(/\/$/, "");

  const urls = [
    { loc: `${site}/` },
    { loc: `${site}/skills` },
    { loc: `${site}/ui-ux` },
    { loc: `${site}/prompts` },
    { loc: `${site}/repos` },
    { loc: `${site}/mcp` },
    { loc: `${site}/platforms` },
    { loc: `${site}/blog` },
    { loc: `${site}/topics` },
    { loc: `${site}/video-prompts` },
    { loc: `${site}/submit` },
    { loc: `${site}/report` },
    { loc: `${site}/commands` },
    { loc: `${site}/briefings` },
    { loc: `${site}/collections` },
    { loc: `${site}/about` },
  ];

  const routeFor = (r) =>
    `/${r.type === "skill" ? "skills" : r.type === "prompt" ? "prompts" : r.type === "repo" ? "repos" : r.type === "mcp" ? "mcp" : "guides"}/${r.slug}`;

  for (const r of resources) {
    if (r.type !== "tool") {
      urls.push({ loc: `${site}${routeFor(r)}`, lastmod: r.added });
    }
  }

  for (const c of collections) {
    urls.push({ loc: `${site}/collections/${c.slug}`, lastmod: c.updated });
  }

  // Platform landing pages (programmatic SEO).
  const platforms = [
    "claude-code", "cursor", "codex", "gemini-cli", "github-copilot",
    "claude-ai", "chatgpt", "gemini", "claude-desktop", "claude-api",
    "opencode", "copilot",
  ];
  for (const p of platforms) {
    urls.push({ loc: `${site}/platforms/${p}` });
  }

  // Blog posts.
  for (const post of blogData.posts) {
    urls.push({ loc: `${site}/blog/${post.slug}`, lastmod: post.updated });
  }

  // Topic landing pages (programmatic SEO).
  const topics = [
    "accessibility", "motion", "design-systems", "frontend",
    "anti-generic", "prompts", "mcp",
  ];
  for (const t of topics) {
    urls.push({ loc: `${site}/topics/${t}` });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url>\n    <loc>${u.loc}</loc>${
        u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ""
      }\n  </url>`
  )
  .join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
