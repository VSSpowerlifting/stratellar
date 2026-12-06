/**
 * One walker for field paths, shared by the distribution policy, the reference-coverage check
 * and the public-field allowlist fixtures.
 *
 * A path names a field by its position, with every array index written as "[]":
 * `statusHistory[].sourceId`, `evidence[].fields[]`. Values are never part of a path.
 */

export type PathLeaf = { path: string; value: unknown };

/** Every leaf of a JSON value with its normalized path. Empty arrays and empty objects count as leaves. */
export function leaves(value: unknown, prefix = ""): PathLeaf[] {
  const out: PathLeaf[] = [];
  const walk = (v: unknown, p: string) => {
    if (Array.isArray(v)) {
      if (v.length === 0) out.push({ path: `${p}[]`, value: v });
      for (const x of v) walk(x, `${p}[]`);
    } else if (v !== null && typeof v === "object") {
      const entries = Object.entries(v as Record<string, unknown>);
      if (entries.length === 0) out.push({ path: p, value: v });
      for (const [k, x] of entries) walk(x, p ? `${p}.${k}` : k);
    } else out.push({ path: p, value: v });
  };
  walk(value, prefix);
  return out;
}

/** The distinct normalized paths of a list of records, sorted. */
export function fieldPaths(records: readonly unknown[]): string[] {
  const set = new Set<string>();
  for (const r of records) for (const l of leaves(r)) set.add(l.path);
  return [...set].sort();
}

/** The top-level key a path belongs to (`statusHistory[].sourceId` → `statusHistory`). */
export const topLevelKey = (path: string) => path.split(/[.[]/, 1)[0];

/** Every string leaf of a record, with its path. */
export function stringLeaves(value: unknown): { path: string; value: string }[] {
  return leaves(value).filter((l): l is { path: string; value: string } => typeof l.value === "string");
}

/**
 * Whether `prefix` covers `path`: equal, or `path` continues it with `.` or `[]`.
 * `a.b` covers `a.b`, `a.b.c`, `a.b[]` and `a.b[].c`, but not `a.bc`.
 */
export function pathCovers(prefix: string, path: string): boolean {
  if (path === prefix) return true;
  if (!path.startsWith(prefix)) return false;
  const next = path.slice(prefix.length);
  return next.startsWith(".") || next.startsWith("[]");
}

/** The value of the longest key in `rules` that covers `path`, or undefined. */
export function longestPrefixRule<T>(rules: Readonly<Record<string, T>> | undefined, path: string): T | undefined {
  if (!rules) return undefined;
  let best: string | undefined;
  for (const key of Object.keys(rules)) if (pathCovers(key, path) && (best === undefined || key.length > best.length)) best = key;
  return best === undefined ? undefined : rules[best];
}
