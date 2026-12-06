/**
 * Distribution policy: which layer each piece of Stratellar material belongs to, and the
 * fail-closed classification of every field in the public seed.
 *
 * Four distribution categories (founder-review draft; see the Phase II IP standard):
 *
 *   open               released under the dataset licence (CC BY 4.0) and served publicly
 *   public_evaluation  shown for evaluation under separate terms; not yet used
 *   commercial         delivered only under a signed agreement, from the private corpus
 *   private_ip         internal work product; never distributed
 *
 * The public seed (data/seed) is committed to a public Git repository. Everything in it is
 * public the moment it is pushed, whatever a policy table says, so every seed field must be
 * classified `open`. A field-level "restriction" on public seed data would only pretend to a
 * confidentiality that does not exist; validate rejects it. Restricted material belongs outside
 * the repository and reaches a customer only through a projection into a package built outside
 * the repository.
 *
 * Classification is by top-level key, with nested-path overrides in SEED_PATH_POLICY. A nested
 * path takes the rule of the longest override that covers it, else its top-level key's rule.
 * Overrides exist so that a nested field is classified on its own terms rather than silently
 * inheriting its parent's: a nested rule naming anything but `open` fails validation like a
 * top-level one. A seed field with no class fails `npm run validate`, so a new field cannot ship
 * without a decision.
 * Editorial status (verificationStatus), distribution eligibility (this file), intellectual
 * property, source restrictions, the dataset licence, customer permissions and delivery
 * commitments are separate concepts: this file records only distribution eligibility and the
 * role a field plays.
 */
import { fieldPaths, longestPrefixRule, pathCovers, topLevelKey } from "./field-paths";

export const DISTRIBUTION_CATEGORIES = ["open", "public_evaluation", "commercial", "private_ip"] as const;
export type DistributionCategory = (typeof DISTRIBUTION_CATEGORIES)[number];

export const AUDIENCES = ["public", "evaluation", "licensee", "internal"] as const;
export type Audience = (typeof AUDIENCES)[number];

/** The audiences each category may reach. */
export const CATEGORY_AUDIENCES: Record<DistributionCategory, readonly Audience[]> = {
  open: ["public", "evaluation", "licensee", "internal"],
  public_evaluation: ["evaluation", "licensee", "internal"],
  commercial: ["licensee", "internal"],
  private_ip: ["internal"],
};

export const mayReach = (category: DistributionCategory, audience: Audience) => CATEGORY_AUDIENCES[category].includes(audience);

export const FIELD_ROLES = ["identity", "fact", "reference", "evidence", "provenance", "analysis", "editorial_metadata"] as const;
export type FieldRole = (typeof FIELD_ROLES)[number];

export type FieldRule = {
  role: FieldRole;
  category: DistributionCategory;
  /** A question for the founder about whether the field should stay in public responses. Removing a served field is a contract change and is not made here. */
  founderReview?: string;
};

const open = (role: FieldRole, founderReview?: string): FieldRule =>
  founderReview ? { role, category: "open", founderReview } : { role, category: "open" };

const REVIEW_NOTES =
  "Internal working notes are served in full by every JSON route and indexed by site search. Decide whether future releases keep them public; text already released stays CC BY.";
const REVIEW_LIFECYCLE =
  "Review bookkeeping (who reviewed, when, against what) is served publicly. Decide whether it is product (auditability) or internal workflow.";
const REVIEW_STATUS = "Editorial verification status is public. It is not a distribution category and must not be read as one.";

/** Fields that mean the same thing in every collection that has them. */
const SHARED: Record<string, FieldRule> = {
  id: open("identity"),
  evidence: open("evidence"),
  sourceIds: open("evidence"),
  sourceId: open("evidence"),
  eventId: open("reference"),
  eventIds: open("reference"),
  materialIds: open("reference"),
  materialAttribution: open("fact"),
  untrackedMaterialsAsStated: open("fact"),
  projectId: open("reference"),
  programmeId: open("reference"),
  locations: open("fact"),
  stages: open("fact"),
  actor: open("reference"),
  name: open("fact"),
  nameOriginal: open("fact"),
  kind: open("fact"),
  notes: open("editorial_metadata", REVIEW_NOTES),
  statusHistory: open("fact"),
};

/** Collection-specific fields. A key here overrides SHARED. */
export const SEED_FIELD_POLICY: Record<string, Record<string, FieldRule>> = {
  "control-measures": {
    clause: open("fact"),
    controlledItemTypes: open("analysis"),
    controlledStages: open("analysis"),
    direction: open("analysis"),
    legalBasisAsStated: open("fact"),
    legalBasisEventIds: open("reference"),
    measureType: open("analysis"),
    modifiesExternalInstruments: open("fact"),
    modifiesMeasureIds: open("reference"),
    productCodes: open("fact"),
    productScopeAsStated: open("fact"),
    targetEndUsersAsStated: open("fact"),
    targetEndUsesAsStated: open("fact"),
    targetEntities: open("fact"),
    targetJurisdictions: open("reference"),
    targetScopes: open("analysis"),
  },
  events: {
    affectedMaterialIds: open("reference"),
    affectedSectors: open("analysis"),
    analyticalSignificance: open("analysis"),
    date: open("fact"),
    documentNumber: open("fact"),
    intakeMode: open("editorial_metadata", REVIEW_LIFECYCLE),
    issuingBody: open("fact"),
    jurisdiction: open("reference"),
    lifecycle: open("editorial_metadata", REVIEW_LIFECYCLE),
    mechanism: open("analysis"),
    policyStatus: open("fact"),
    summary: open("analysis"),
    supersededByEventId: open("reference"),
    titleEn: open("fact"),
    titleEnSource: open("provenance"),
    titleOriginal: open("fact"),
    titleOriginalLang: open("provenance"),
    verificationStatus: open("editorial_metadata", REVIEW_STATUS),
  },
  "financial-commitments": {
    amount: open("fact"),
    associatedProjectIds: open("reference"),
    capitalSource: open("analysis"),
    facility: open("fact"),
    financialAmountHistory: open("fact"),
    financialStatusHistory: open("fact"),
    implementationStatusHistory: open("fact"),
    instrument: open("analysis"),
    legalAuthority: open("fact"),
    lifecycleReview: open("editorial_metadata", REVIEW_LIFECYCLE),
    outcomes: open("fact"),
    project: open("fact"),
    provider: open("fact"),
    providerJurisdiction: open("reference"),
    providerOrgIds: open("reference"),
    recipient: open("fact"),
    recipientOrgIds: open("reference"),
    relationships: open("reference"),
    stageAllocation: open("analysis"),
    terms: open("fact"),
    valueRole: open("analysis"),
  },
  framing: {
    category: open("analysis"),
    quoteEn: open("fact"),
    quoteEnSource: open("provenance"),
    quoteOriginal: open("fact"),
  },
  jurisdictions: {
    code: open("identity"),
    framingPosture: open("analysis"),
    keyBodies: open("fact"),
    roles: open("analysis"),
    supplyChainPosition: open("analysis"),
  },
  materials: {
    chinaPositionNote: open("analysis"),
    diversificationNote: open("analysis"),
    downstreamIndustries: open("fact"),
    grouping: open("analysis"),
    nameEn: open("fact"),
    nameZh: open("fact"),
    slug: open("identity"),
    statusSummary: open("analysis"),
  },
  organizations: {
    aliases: open("fact"),
    countryCode: open("fact"),
    parents: open("reference"),
  },
  programmes: {
    administeringOrgIds: open("reference"),
    legalAuthorityAsStated: open("fact"),
    parentProgrammeId: open("reference"),
  },
  "project-designations": {
    holderOrgIds: open("reference"),
    projectNameAsStated: open("fact"),
  },
  "project-milestones": {
    claimMode: open("analysis"),
    locator: open("evidence"),
    note: open("editorial_metadata", REVIEW_NOTES),
    occurredOn: open("fact"),
    reviewedAt: open("editorial_metadata", REVIEW_LIFECYCLE),
    reviewedBy: open("editorial_metadata", REVIEW_LIFECYCLE),
    scope: open("analysis"),
    scopeAsStated: open("fact"),
    statementEn: open("fact"),
    statementEnSource: open("provenance"),
    statementOriginal: open("fact"),
    targetOn: open("fact"),
  },
  projects: {
    sponsorOrgIds: open("reference"),
  },
  sources: {
    confidence: open("analysis"),
    dateAccessed: open("provenance"),
    datePublished: open("provenance"),
    language: open("provenance"),
    publisher: open("provenance"),
    sourceType: open("provenance"),
    title: open("provenance"),
    url: open("provenance"),
  },
  watchlist: {
    cadence: open("editorial_metadata"),
    issuingBody: open("fact"),
    issuingBodyOriginal: open("fact"),
    jurisdiction: open("reference"),
    language: open("provenance"),
    lastCheckedAt: open("editorial_metadata"),
    mechanisms: open("analysis"),
    sourceType: open("provenance"),
    status: open("editorial_metadata"),
    title: open("provenance"),
    url: open("provenance"),
  },
};

export const SEED_COLLECTIONS = Object.keys(SEED_FIELD_POLICY).sort();

/**
 * Nested-path overrides, per collection, keyed by normalized path (lib/field-paths.ts). Each
 * covers its path and everything beneath it. Today they record only a nested field's role: a
 * source citation inside a fact history is evidence, not fact. All are `open`.
 */
const NESTED_SOURCE = open("evidence");
export const SEED_PATH_POLICY: Record<string, Record<string, FieldRule>> = {
  "control-measures": { "statusHistory[].sourceId": NESTED_SOURCE },
  "financial-commitments": {
    "financialAmountHistory[].sourceId": NESTED_SOURCE,
    "financialAmountHistory[].effectiveNotBeforeEvidence": NESTED_SOURCE,
    "financialAmountHistory[].effectiveNoLaterThanEvidence": NESTED_SOURCE,
    "financialStatusHistory[].sourceId": NESTED_SOURCE,
    "implementationStatusHistory[].sourceId": NESTED_SOURCE,
    "outcomes[].sourceId": NESTED_SOURCE,
    "relationships[].sourceId": NESTED_SOURCE,
    "terms[].sourceId": NESTED_SOURCE,
  },
  organizations: { "parents[].organizationId": open("reference"), "parents[].sourceId": NESTED_SOURCE },
  "project-designations": { "statusHistory[].sourceId": NESTED_SOURCE },
};

export function fieldRule(collection: string, path: string): FieldRule | null {
  const own = SEED_FIELD_POLICY[collection];
  if (!own) return null;
  const nested = longestPrefixRule(SEED_PATH_POLICY[collection], path);
  if (nested) return nested;
  const key = topLevelKey(path);
  return own[key] ?? SHARED[key] ?? null;
}

export type PolicyIssue = { collection: string; path: string; problem: string };

/**
 * Check the public seed against the policy. Errors: a collection or field with no class, or a
 * seed field in any category other than `open`. Warnings: a collection-specific class that no
 * record uses (stale policy).
 */
export function checkSeedPolicy(seed: Record<string, readonly unknown[]>): { errors: PolicyIssue[]; warnings: PolicyIssue[] } {
  const errors: PolicyIssue[] = [];
  const warnings: PolicyIssue[] = [];
  for (const collection of Object.keys(seed).sort()) {
    if (!SEED_FIELD_POLICY[collection]) {
      errors.push({ collection, path: "*", problem: "collection has no distribution policy" });
      continue;
    }
    const used = new Set<string>();
    for (const path of fieldPaths(seed[collection])) {
      used.add(topLevelKey(path));
      const rule = fieldRule(collection, path);
      if (!rule) errors.push({ collection, path, problem: "field has no distribution class (add it to lib/distribution-policy.ts)" });
      else if (rule.category !== "open")
        errors.push({
          collection,
          path,
          problem: `seed field classed "${rule.category}": data/seed is in a public repository, so only "open" is truthful; restricted material belongs in the private corpus`,
        });
    }
    for (const key of Object.keys(SEED_FIELD_POLICY[collection]))
      if (!used.has(key)) warnings.push({ collection, path: key, problem: "classified field is not present in any record" });
    const paths = fieldPaths(seed[collection]);
    for (const [path, rule] of Object.entries(SEED_PATH_POLICY[collection] ?? {})) {
      if (rule.category !== "open")
        errors.push({ collection, path, problem: `nested seed rule classed "${rule.category}": only "open" is truthful for data/seed` });
      if (!paths.some((p) => pathCovers(path, p))) warnings.push({ collection, path, problem: "nested rule matches no seed path" });
    }
  }
  for (const collection of Object.keys(SEED_PATH_POLICY))
    if (!SEED_FIELD_POLICY[collection]) errors.push({ collection, path: "*", problem: "nested rules name a collection with no distribution policy" });
  for (const collection of SEED_COLLECTIONS)
    if (!(collection in seed)) errors.push({ collection, path: "*", problem: "policy names a collection the seed does not have" });
  return { errors, warnings };
}

/** The fields flagged for a founder decision, for docs and fixtures. */
export function founderReviewFields(): { collection: string; field: string; role: FieldRole; question: string }[] {
  const out: { collection: string; field: string; role: FieldRole; question: string }[] = [];
  for (const collection of SEED_COLLECTIONS) {
    const keys = new Set([...Object.keys(SEED_FIELD_POLICY[collection]), ...Object.keys(SHARED)]);
    for (const field of [...keys].sort()) {
      const rule = SEED_FIELD_POLICY[collection][field] ?? SHARED[field];
      if (rule.founderReview) out.push({ collection, field, role: rule.role, question: rule.founderReview });
    }
  }
  return out;
}
