export interface TopicInfo {
  slug: string;
  name: string;
  blurb: string;
  match: (r: { tags: string[]; description: string }) => boolean;
}

export const TOPICS: TopicInfo[] = [
  {
    slug: "accessibility",
    name: "Accessibility",
    blurb:
      "Skills and prompts for accessible UI — focus states, touch targets, contrast, reduced-motion behavior and WCAG-aligned implementation. Verified resources that keep interfaces usable for everyone.",
    match: (r) =>
      r.tags.some((t) => /access|a11y/i.test(t)) ||
      /accessib|a11y|wcag|touch target/i.test(r.description),
  },
  {
    slug: "motion",
    name: "Motion & Animation",
    blurb:
      "Skills and prompts for web motion that doesn't feel generic — easing, timing, scroll-driven animation, GSAP engineering and reduced-motion behavior. Verified resources for tasteful, performant motion.",
    match: (r) =>
      r.tags.some((t) => /motion|animation|anim/i.test(t)) ||
      /motion|animation|gsap|easing/i.test(r.description),
  },
  {
    slug: "design-systems",
    name: "Design Systems",
    blurb:
      "Skills and prompts for building and maintaining design systems — tokens, typography, spacing, component architecture and theming. Verified resources for systematic, scalable design.",
    match: (r) =>
      r.tags.some((t) => /design-system|system|token/i.test(t)) ||
      /design system|tokens?|typography/i.test(r.description),
  },
  {
    slug: "frontend",
    name: "Frontend Engineering",
    blurb:
      "Skills and prompts for frontend implementation — component architecture, responsive design, accessibility and maintainable code patterns behind a polished interface.",
    match: (r) =>
      r.tags.some((t) => /frontend|react|component/i.test(t)) ||
      /frontend|component|responsive/i.test(r.description),
  },
  {
    slug: "anti-generic",
    name: "Anti-generic Design",
    blurb:
      "Skills and prompts that push AI output away from template looks — anti-pattern detection, aesthetic guardrails and polish passes that remove AI tells from generated interfaces.",
    match: (r) =>
      r.tags.some((t) => /anti|generic|slop|taste/i.test(t)) ||
      /generic|anti-pattern|distinctive/i.test(r.description),
  },
  {
    slug: "prompts",
    name: "Prompts",
    blurb:
      "Ready-to-use prompts for UI review, code review, design systems, motion audits and more. Each prompt is copy-paste ready and tested for a specific job — not generic filler.",
    match: (r) => (r as { type: string }).type === "prompt",
  },
  {
    slug: "mcp",
    name: "MCP Servers",
    blurb:
      "Model Context Protocol servers that extend what agents can do — fetch, filesystem, git, browser, docs and more. Official reference implementations, verified and linked to source.",
    match: (r) => (r as { type: string }).type === "mcp",
  },
];
