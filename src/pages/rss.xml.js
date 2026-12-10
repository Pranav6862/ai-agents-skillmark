import rss from "@astrojs/rss";
import { resources, collections } from "../data/resources";
import blogData from "../data/blog.json";
import briefingsData from "../data/briefings.json";

export async function GET(context) {
  const site = context.site ?? "https://pranav6862.github.io";
  // The site is served from a GitHub Pages subpath (base: '/ai-agents-skillmark'),
  // so every link must include BASE_URL — otherwise the links 404.
  const base = import.meta.env.BASE_URL;
  const baseWithSlash = base.endsWith("/") ? base : base + "/";
  const abs = (path) => new URL(baseWithSlash + path.replace(/^\/+/, ""), site).href;

  // Build items in reverse-chronological order across all content types,
  // so the feed reads like news: newest first, mixed content.
  const items = [];

  // Briefings — the fastest-moving content, go first.
  for (const b of briefingsData.briefings) {
    items.push({
      title: b.title,
      description: b.summary,
      pubDate: new Date(b.date + "T00:00:00Z"),
      link: abs("/briefings"),
      categories: [b.tag, "Briefing"],
    });
  }

  // Blog posts.
  for (const post of blogData.posts) {
    items.push({
      title: post.title,
      description: post.description,
      pubDate: new Date(post.updated + "T00:00:00Z"),
      link: abs(`/blog/${post.slug}`),
      categories: post.tags,
    });
  }

  // Resources — newest additions.
  const sorted = [...resources].sort((a, b) => b.added.localeCompare(a.added));
  for (const r of sorted) {
    const route =
      r.type === "tool"
        ? null
        : `/${r.type === "skill" ? "skills" : r.type === "prompt" ? "prompts" : r.type === "repo" ? "repos" : r.type === "mcp" ? "mcp" : "guides"}/${r.slug}`;
    items.push({
      title: `${r.title} — ${r.category}`,
      description: r.description,
      pubDate: new Date(r.added + "T00:00:00Z"),
      link: route ? abs(route) : r.sourceUrl,
      categories: [r.type, r.category],
    });
  }

  // Collections.
  for (const c of collections) {
    items.push({
      title: `Collection: ${c.title}`,
      description: c.description,
      pubDate: new Date(c.updated + "T00:00:00Z"),
      link: abs(`/collections/${c.slug}`),
      categories: ["collection"],
    });
  }

  // Sort all items by date, newest first.
  items.sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  return rss({
    title: "Agent Skillmark — agent skills, news & updates",
    description: "New briefings, guides and verified resources from the Agent Skillmark library. No account, no tracking.",
    site: abs("/"),
    items: items.slice(0, 50),
    customData: `<language>en-us</language>`,
  });
}
