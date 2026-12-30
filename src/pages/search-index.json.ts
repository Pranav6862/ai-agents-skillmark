import type { APIRoute } from "astro";
import { resources } from "../data/resources";
import { searchRecords } from "../lib/search-records";

// The search index, served as its own file so it is downloaded once,
// when someone first uses search, instead of being inlined into every page.
export const GET: APIRoute = () => {
  const BASE = import.meta.env.BASE_URL;
  const ROUTE_BASE = BASE.endsWith("/") ? BASE : BASE + "/";
  return new Response(JSON.stringify({ data: searchRecords(resources as any, ROUTE_BASE) }), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};
