/** Helpers shared by the scripts that work with third-party skills. */

/** "owner/repo" for a GitHub URL, or null. */
export function githubRepo(url) {
  const m = url?.match(/github\.com[/:]([^/]+)\/([^/#?]+?)(?:\.git)?(?:[/#?]|$)/);
  return m ? `${m[1]}/${m[2]}` : null;
}

/**
 * The name the skill has upstream. It is usually the slug, but the listing
 * keeps its slug (and URL) when a repository renames a skill.
 */
export function skillName(resource) {
  return resource.installCommand?.match(/--skill\s+(\S+)/)?.[1] ?? resource.slug;
}

/** Drops the "Install with one command…" sentence from a description. */
export function withoutInstallPitch(description) {
  return description.replace(/ Install with one command[^.]*\./, "");
}
