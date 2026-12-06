/**
 * Distribution contract: the shared, pure vocabulary of the distribution layer.
 *
 * Public code (the seed policy, the public-surface gate) and the private layer (lib/private/**)
 * both import this module. Nothing here reads the filesystem, the environment or the private
 * corpus, and nothing here may import from lib/private/. The import-boundary test enforces the
 * direction: lib/private may import this file; this file and all public code never import
 * lib/private.
 *
 * Five rights dimensions stay separate (docs/engineering/distribution/README.md):
 * distribution eligibility (DistributionCategory), editorial approval (Review in lib/lifecycle.ts),
 * intellectual-property basis (IpBasis), source restriction (SourceTerms) and the dataset licence
 * (LicenceRef). Customer permission is not a property of a record: it is a package's scope.
 * The IpBasis and SourceTerms values are working codes. Their legal meaning, and any terms a
 * written agreement attaches to them, are Phase II-C decisions.
 */
import { AUDIENCES, CATEGORY_AUDIENCES, DISTRIBUTION_CATEGORIES, mayReach, type Audience, type DistributionCategory } from "./distribution-policy";

export { AUDIENCES, CATEGORY_AUDIENCES, DISTRIBUTION_CATEGORIES, mayReach };
export type { Audience, DistributionCategory };

/** Least to most restrictive. Every category's audience set contains the next one's. */
export const CATEGORY_ORDER: readonly DistributionCategory[] = ["open", "public_evaluation", "commercial", "private_ip"];

export const isCategory = (v: unknown): v is DistributionCategory => typeof v === "string" && (DISTRIBUTION_CATEGORIES as readonly string[]).includes(v);

/** The more restrictive of two categories. */
export const moreRestrictive = (a: DistributionCategory, b: DistributionCategory): DistributionCategory =>
  CATEGORY_ORDER.indexOf(a) >= CATEGORY_ORDER.indexOf(b) ? a : b;

export const IP_BASES = ["stratellar_compilation", "stratellar_analysis", "third_party_source", "not_assessed"] as const;
export type IpBasis = (typeof IP_BASES)[number];

export const SOURCE_TERMS = ["public_web", "subscription_source", "confidential_source", "not_assessed"] as const;
export type SourceTerms = (typeof SOURCE_TERMS)[number];

/** Licence references. They name an arrangement; they state no terms. */
export const LICENCE_REFS = ["CC-BY-4.0", "stratellar-written-agreement"] as const;
export type LicenceRef = (typeof LICENCE_REFS)[number];
export const CATEGORY_LICENCE: Record<DistributionCategory, LicenceRef | null> = {
  open: "CC-BY-4.0",
  public_evaluation: "stratellar-written-agreement",
  commercial: "stratellar-written-agreement",
  private_ip: null, // never distributed
};

/** Rights recorded for one private record (or, for a public record, an optional annotation). */
export type RightsAssignment = {
  category: DistributionCategory;
  /** Normalized path or path prefix (lib/field-paths.ts) → category. May narrow the record category, never widen it. */
  fieldCategories?: Record<string, DistributionCategory>;
  ipBasis: IpBasis;
  /** Sources only. */
  sourceTerms?: SourceTerms;
};

/** Audiences a package can be built for. "internal" material is never packaged. */
export const PACKAGE_AUDIENCES = ["public", "evaluation", "licensee"] as const;
export type PackageAudience = (typeof PACKAGE_AUDIENCES)[number];

export type PackageScope = {
  audience: PackageAudience;
  /** Each must reach the audience. */
  categories: DistributionCategory[];
  /** Record-index collection keys; default all. */
  collections?: string[];
  /** Record filters, applied where a record carries the field. They select records; they never edit one. */
  materialIds?: string[];
  jurisdictionCodes?: string[];
};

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

/**
 * The effective category of one field of a record: the longest field rule that covers the path,
 * combined with the record category so that a field rule can only narrow. An unknown category
 * value anywhere throws (fail closed).
 */
export function effectiveFieldCategory(rights: RightsAssignment, path: string): DistributionCategory {
  if (!isCategory(rights.category)) throw new Error(`unknown distribution category "${String(rights.category)}"`);
  const field = longestPrefixRule(rights.fieldCategories, path);
  if (field === undefined) return rights.category;
  if (!isCategory(field)) throw new Error(`unknown distribution category "${String(field)}" at ${path}`);
  return moreRestrictive(rights.category, field);
}

/** Whether material of `category` may enter a package with this scope. */
export const categoryQualifies = (category: DistributionCategory, scope: Pick<PackageScope, "audience" | "categories">) =>
  scope.categories.includes(category) && mayReach(category, scope.audience);

/**
 * Markers of synthetic restricted material. Committed fixtures use only ids containing
 * SYNTHETIC_ID_MARK and mark restricted text with SYNTHETIC_CANARY, so the leak checks can find
 * any of it in public output.
 */
export const SYNTHETIC_ID_MARK = "-syn-";
export const SYNTHETIC_CANARY = "SYNTHETIC-RESTRICTED-CANARY";
export const isSyntheticId = (id: string) => id.includes(SYNTHETIC_ID_MARK);

/** Collections whose records are lookup tables every audience may resolve (public, open). */
export const PUBLIC_LOOKUP_COLLECTIONS = ["materials", "jurisdictions"] as const;
