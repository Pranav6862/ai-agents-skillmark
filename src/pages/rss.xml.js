import rss from "@astrojs/rss";
import { resources, collections } from "../data/resources";
import blogData from "../data/blog.json";
import briefingsData from "../data/briefings.json";

export async function GET(context) {
  const site = context.site ?? "https://agent-skillmark.example";

  // Build items in reverse-chronological order across all content types,
  // so the feed reads like news: newest first, mixed content.
  const items = [];

  // Briefings — the fastest-moving content, go first.
  for (const b of briefingsData.briefings) {
    items.push({
      title: b.title,
      description: b.summary,
      pubDate: new Date(b.date + "T00:00:00Z"),
      link: new URL(`/briefings`, site).href,
      categories: [b.tag, "Briefing"],
    });
  }

  // Blog posts.
  for (const post of blogData.posts) {
    items.push({
      title: post.title,
      description: post.description,
      pubDate: new Date(post.updated + "T00:00:00Z"),
      link: new URL(`/blog/${post.slug}`, site).href,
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
      link: route ? new URL(route, site).href : new URL(r.sourceUrl, site).href,
      categories: [r.type, r.category],
    });
  }

  // Collections.
  for (const c of collections) {
    items.push({
      title: `Collection: ${c.title}`,
      description: c.description,
      pubDate: new Date(c.updated + "T00:00:00Z"),
      link: new URL(`/collections/${c.slug}`, site).href,
      categories: ["collection"],
    });
  }

  // Sort all items by date, newest first.
  items.sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  return rss({
    title: "Agent Skillmark — agent skills, news & updates",
    description: "New briefings, guides and verified resources from the Agent Skillmark library. No account, no tracking.",
    site,
    items: items.slice(0, 50),
    customData: `<language>en-us</language>`,
  });
}
