import { resources, collections } from "../data/resources";
import blogData from "../data/blog.json";

export async function GET(context) {
  // context.site is the bare domain (https://pranav6862.github.io). The site
  // is served from a GitHub Pages subpath (base: '/ai-agents-skillmark'), so
  // every URL must include BASE_URL — otherwise the links 404.
  const site = (context.site ?? "https://pranav6862.github.io")
    .toString()
    .replace(/\/$/, "");
  const base = import.meta.env.BASE_URL; // '/ai-agents-skillmark' (no trailing slash)
  const baseWithSlash = base.endsWith("/") ? base : base + "/";
  const url = (path) => `${site}${baseWithSlash}${path.replace(/^\/+/, "")}`;

  const urls = [
    { loc: url("/") },
    { loc: url("/skills") },
    { loc: url("/ui-ux") },
    { loc: url("/prompts") },
    { loc: url("/repos") },
    { loc: url("/mcp") },
    { loc: url("/platforms") },
    { loc: url("/blog") },
    { loc: url("/topics") },
    { loc: url("/video-prompts") },
    { loc: url("/core") },
    { loc: url("/anti-slop-pack") },
    { loc: url("/commands") },
    { loc: url("/briefings") },
    { loc: url("/collections") },
    { loc: url("/about") },
  ];

  const routeFor = (r) =>
    `/${r.type === "skill" ? "skills" : r.type === "prompt" ? "prompts" : r.type === "repo" ? "repos" : r.type === "mcp" ? "mcp" : "guides"}/${r.slug}`;

  for (const r of resources) {
    if (r.type !== "tool" && r.slug !== "template") {
      urls.push({ loc: url(routeFor(r)), lastmod: r.added });
    }
  }

  for (const c of collections) {
    urls.push({ loc: url(`/collections/${c.slug}`), lastmod: c.updated });
  }

  // Platform landing pages (programmatic SEO).
  const platforms = [
    "claude-code", "cursor", "codex", "gemini-cli", "github-copilot",
    "claude-ai", "chatgpt", "gemini", "claude-desktop", "claude-api",
    "opencode", "copilot",
  ];
  for (const p of platforms) {
    urls.push({ loc: url(`/platforms/${p}`), lastmod: "2026-12-10" });
  }

  // Blog posts.
  for (const post of blogData.posts) {
    urls.push({ loc: url(`/blog/${post.slug}`), lastmod: post.updated });
  }

  // Topic landing pages (programmatic SEO).
  const topics = [
    "accessibility", "motion", "design-systems", "frontend",
    "anti-generic", "prompts", "mcp",
  ];
  for (const t of topics) {
    urls.push({ loc: url(`/topics/${t}`), lastmod: "2026-12-10" });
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
