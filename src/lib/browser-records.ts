import type { Resource } from "../data/resources";

/**
 * What the library grid needs per resource. The grid never shows the
 * workbench text, changelog, install guide, related list or verification
 * method, so those are left out of the page data sent to the browser.
 */
export type BrowserResource = Omit<
  Resource,
  "workbench" | "installGuide" | "verificationMethod" | "changelog" | "related"
>;

export function browserRecords(list: Resource[]): BrowserResource[] {
  return list.map(
    ({ workbench, installGuide, verificationMethod, changelog, related, ...rest }) => rest,
  );
}
