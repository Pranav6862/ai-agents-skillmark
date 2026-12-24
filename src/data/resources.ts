/* ============================================================
   Agent Skillmark resource data (typed re-export)

   The source of truth is src/data/resources.json, managed by the
   private, file-based curator workflow (curator/curator.mjs).
   This module imports that JSON and re-exports it with TypeScript
   types so the rest of the site keeps typed access. To add, edit,
   verify, approve, archive or publish a resource, use the curator
   CLI — never edit this file by hand.
   ============================================================ */

import data from "./resources.json";
import skillData from "./skill-paths.json";
import { skillName, withoutInstallPitch } from "../../scripts/lib/skills.mjs";

export type ResourceType = "skill" | "prompt" | "repo" | "mcp" | "tool" | "guide";
export type ResourceStatus =
  | "draft"
  | "pending"
  | "verified"
  | "approved"
  | "published"
  | "archived";

export interface Workbench {
  variables: Record<string, string>;
  body: string;
}

export interface Resource {
  id: string;
  slug: string;
  type: ResourceType;
  title: string;
  category: string;
  subcategory: string;
  description: string;
  sourceUrl: string;
  author: string;
  authorUrl: string;
  platform: string;
  license?: string;
  compatibility: string[];
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  pricing: "Free" | "Freemium" | "Paid";
  verification: Verification;
  featured?: boolean;
  trending?: boolean;
  new?: boolean;
  stars?: number;
  language?: string;
  workbench?: Workbench;
  installGuide?: string;
  installCommand?: string;
  /** Set when the source repository doesn't publish this skill. */
  unavailableUpstream?: { name: string; checked: string };
  updated?: string;
  verificationDate?: string;
  verificationMethod?: string;
  status?: ResourceStatus;
  changelog?: string[];
  tags: string[];
  related: string[];
  added: string;
}

export type Verification =
  | "official"
  | "verified"
  | "tested"
  | "community"
  | "reviewed";

// Commands that scripts/resolve-skill-paths.mjs found not to work, by id.
const unavailable = skillData.unavailable as Record<string, string>;

export const resources: Resource[] = (data.resources as Resource[]).map((r) => {
  if (!r.installCommand || unavailable[r.id] !== r.installCommand) return r;
  return {
    ...r,
    installCommand: undefined,
    description: withoutInstallPitch(r.description),
    unavailableUpstream: { name: skillName(r), checked: skillData.checked },
  };
});
export const collections = data.collections as typeof data.collections;

/* Guide article content (keyed by slug) — Agent Skillmark-authored editorial */
export interface GuideArticle {
  title: string;
  body: string[];
}
export const guides = data.guides as Record<string, GuideArticle>;

/* Filtered subsets used across pages */
export const prompts = resources.filter((r) => r.type === "prompt");
export const skills = resources.filter((r) => r.type === "skill");
export const repos = resources.filter((r) => r.type === "repo");
export const mcpServers = resources.filter((r) => r.type === "mcp");
export const tools = resources.filter((r) => r.type === "tool");
