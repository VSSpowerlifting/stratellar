/**
 * Reference coverage: every field of a published record that holds a reference has one declared
 * treatment, so a new reference field cannot enter the corpus without a decision about it.
 *
 * Treatments, keyed by collection (lib/record-index.ts INDEXED keys) and normalized schema path
 * (lib/field-paths.ts: array indices written "[]"):
 *
 *   edge:<type>[+<type>]  the field is read into graph edges of those relationship types
 *                         (RELATIONSHIP_TYPES in lib/intelligence-graph.ts).
 *   reference_checked     the value must resolve (graph build, or the code check below) and is
 *                         deliberately not a graph edge.
 *   attribute             a code or classification kept as an attribute of the record.
 *   free_text             words as the source states them; never resolved to records.
 *
 * Detection has two arms, and an undeclared hit in either arm is an error:
 *   value-driven  a string value equal to the id of any published record, or to a jurisdiction code,
 *                 sits on a declared path.
 *   name-driven   a field whose final key ends in Id or Ids (sourceId, sourceIds, providerOrgIds,
 *                 ...) is declared even when its values match nothing, which catches a new
 *                 reference field that holds misspelled ids.
 * A record's own id and the values equal to it (a material's slug) are self-identity and excluded.
 *
 * A shared id value or a shared classification never creates a relationship. The edge entries are
 * tied to RELATIONSHIP_TYPES[*].field and to referenceFields() (the graph's own reference reader),
 * so the table, the registry and the builder cannot drift apart unnoticed.
 */
import { leaves } from "./field-paths";
import {
  referenceFields,
  RELATIONSHIP_TYPES,
  type GraphInputs,
  type GraphNodeType,
  type RelationshipType,
} from "./intelligence-graph";

export const COLLECTION_KEYS = [
  "events",
  "framing",
  "materials",
  "jurisdictions",
  "sources",
  "financialCommitments",
  "controlMeasures",
  "organizations",
  "projects",
  "programmes",
  "projectDesignations",
  "projectMilestones",
] as const;
export type CollectionKey = (typeof COLLECTION_KEYS)[number];

export const NODE_TYPE_OF_COLLECTION: Record<CollectionKey, GraphNodeType> = {
  events: "event",
  framing: "framing_claim",
  materials: "material",
  jurisdictions: "jurisdiction",
  sources: "source",
  financialCommitments: "financial_commitment",
  controlMeasures: "control_measure",
  organizations: "organization",
  projects: "project",
  programmes: "programme",
  projectDesignations: "project_designation",
  projectMilestones: "project_milestone",
};

const recordsOf = (input: GraphInputs, key: CollectionKey): readonly { id: string }[] =>
  ({
    events: input.events,
    framing: input.framing,
    materials: input.materials,
    jurisdictions: input.jurisdictions,
    sources: input.sources,
    financialCommitments: input.finances,
    controlMeasures: input.controls,
    organizations: input.organizations,
    projects: input.projects,
    programmes: input.programmes,
    projectDesignations: input.designations,
    projectMilestones: input.milestones,
  })[key];

export type Treatment = `edge:${string}` | "reference_checked" | "attribute" | "free_text";

const RC = "reference_checked" as const;
const ATTR = "attribute" as const;
const FREE = "free_text" as const;

/** The declared treatment of every reference-bearing path. */
export const TREATMENTS: Record<CollectionKey, Record<string, Treatment>> = {
  events: {
    "sourceIds[]": RC,
    "affectedMaterialIds[]": "edge:event_affects_material",
    jurisdiction: "edge:event_jurisdiction",
    supersededByEventId: "edge:event_superseded_by",
  },
  framing: {
    sourceId: RC,
    eventId: "edge:framing_event",
    actor: "edge:framing_stated_by",
  },
  materials: {
    "eventIds[]": RC,
    "sourceIds[]": RC,
    slug: ATTR,
  },
  jurisdictions: {
    "eventIds[]": RC,
    "sourceIds[]": RC,
    code: ATTR,
  },
  sources: {
    url: ATTR,
  },
  financialCommitments: {
    eventId: "edge:event_finance",
    "evidence[].sourceId": RC,
    "financialAmountHistory[].sourceId": RC,
    "financialAmountHistory[].effectiveNotBeforeEvidence.sourceId": RC,
    "financialAmountHistory[].effectiveNoLaterThanEvidence.sourceId": RC,
    "financialStatusHistory[].sourceId": RC,
    "implementationStatusHistory[].sourceId": RC,
    "terms[].sourceId": RC,
    "outcomes[].sourceId": RC,
    "relationships[].sourceId": RC,
    "relationships[].commitmentId": "edge:finance_part_of+finance_drawn_from",
    providerJurisdiction: RC,
    "providerOrgIds[]": "edge:finance_provided_by",
    "recipientOrgIds[]": "edge:finance_received_by",
    projectId: "edge:allocative_finance_project",
    "associatedProjectIds[]": "edge:nonallocative_finance_project_association",
    programmeId: "edge:finance_under_programme",
    "materialIds[]": "edge:finance_covers_material",
    "locations[].countryCode": ATTR,
    "untrackedMaterialsAsStated[]": FREE,
  },
  controlMeasures: {
    eventId: "edge:event_control",
    "evidence[].sourceId": RC,
    "statusHistory[].sourceId": RC,
    "materialIds[]": "edge:control_covers_material",
    "legalBasisEventIds[]": "edge:control_legal_basis",
    "modifiesMeasureIds[]": "edge:control_modifies_control",
    "targetJurisdictions[]": RC,
    "modifiesExternalInstruments[]": FREE,
    legalBasisAsStated: FREE,
    "targetEntities[]": FREE,
    "untrackedMaterialsAsStated[]": FREE,
  },
  organizations: {
    "evidence[].sourceId": RC,
    "parents[].sourceId": RC,
    "parents[].organizationId": "edge:organization_part_of+organization_established_by",
    actor: RC,
    countryCode: ATTR,
  },
  projects: {
    "evidence[].sourceId": RC,
    "sponsorOrgIds[]": "edge:project_sponsored_by",
    "materialIds[]": "edge:project_covers_material",
    "locations[].countryCode": ATTR,
    "untrackedMaterialsAsStated[]": FREE,
  },
  programmes: {
    "evidence[].sourceId": RC,
    "administeringOrgIds[]": "edge:programme_administered_by",
    parentProgrammeId: "edge:programme_part_of",
    actor: RC,
  },
  projectDesignations: {
    eventId: "edge:event_designation",
    projectId: "edge:project_designation",
    programmeId: "edge:designation_under_programme",
    "holderOrgIds[]": "edge:designation_held_by",
    "evidence[].sourceId": RC,
    "statusHistory[].sourceId": RC,
    "materialIds[]": RC,
    "locations[].countryCode": ATTR,
    "untrackedMaterialsAsStated[]": FREE,
  },
  projectMilestones: {
    projectId: "edge:reviewed_project_milestone",
    sourceId: RC,
  },
};

/** The relationship types an `edge:` treatment names. */
export const edgeTypesOf = (t: Treatment): string[] => (t.startsWith("edge:") ? t.slice("edge:".length).split("+") : []);

/**
 * Reference-checked paths that hold a jurisdiction code (not an id), and so are not read by
 * referenceFields(). checkJurisdictionCodes validates them against the jurisdictions' codes.
 */
export const JURISDICTION_CODE_PATHS: readonly { collection: CollectionKey; path: string }[] = [
  { collection: "controlMeasures", path: "targetJurisdictions[]" },
];

const stripArrayMarks = (path: string) => path.replace(/(\[\])+$/, "");

/** The collection and normalized path a RELATIONSHIP_TYPES `field` names. */
export function relationshipFieldPath(field: string): { collection: CollectionKey; path: string } {
  const m = /^(\w+)\.(.+?)(?:\[(\w+)\])?$/.exec(field);
  if (!m) throw new Error(`reference coverage: unreadable relationship field ${field}`);
  const [, collection, name, verb] = m;
  if (!(COLLECTION_KEYS as readonly string[]).includes(collection)) throw new Error(`reference coverage: unknown collection in ${field}`);
  let path = name;
  if (verb) {
    if (name === "relationships") path = "relationships[].commitmentId";
    else if (name === "parents") path = "parents[].organizationId";
    else throw new Error(`reference coverage: unknown discriminated field ${field}`);
  }
  return { collection: collection as CollectionKey, path };
}

const finalKey = (path: string) => stripArrayMarks(path).split(".").pop()!.replace(/\[\]/g, "");
const NAME_ARM = (path: string) => {
  const key = finalKey(path);
  // A field named for an id, a jurisdiction, an actor or a key. The value arm catches values that
  // equal a published id or jurisdiction code; this arm catches a new field before its first value does.
  return /Ids?$/.test(key) || /(^j|J)urisdictions?$/.test(key) || /^actors?$/.test(key) || /Keys?$/.test(key);
};

/** The declared path for a leaf path: array marks on a scalar path are not distinguished (`sourceIds` and `sourceIds[]`). */
const declared = (collection: CollectionKey, path: string): Treatment | undefined => {
  const table = TREATMENTS[collection];
  return table[path] ?? table[stripArrayMarks(path)] ?? table[`${stripArrayMarks(path)}[]`];
};

export type ReferenceCoverageResult = {
  errors: string[];
  warnings: string[];
  stats: { collections: number; recordsScanned: number; leavesScanned: number; declaredPaths: number; edgePaths: number; referenceCheckedPaths: number };
};

/** Structural checks of the table itself against RELATIONSHIP_TYPES. Independent of any data. */
export function checkTreatmentTable(): string[] {
  const errors: string[] = [];
  const typeNames = Object.keys(RELATIONSHIP_TYPES);
  const claimed = new Map<string, string>();
  for (const collection of COLLECTION_KEYS) {
    for (const [path, treatment] of Object.entries(TREATMENTS[collection])) {
      for (const type of edgeTypesOf(treatment)) {
        if (!typeNames.includes(type)) {
          errors.push(`reference coverage: ${collection}.${path} names unknown relationship type ${type}`);
          continue;
        }
        const def = RELATIONSHIP_TYPES[type as RelationshipType];
        const at = relationshipFieldPath(def.field);
        if (at.collection !== collection || stripArrayMarks(at.path) !== stripArrayMarks(path))
          errors.push(`reference coverage: ${collection}.${path} declares edge:${type}, but the registry reads ${type} from ${def.field}`);
        claimed.set(type, `${collection}.${path}`);
      }
    }
  }
  for (const type of typeNames) if (!claimed.has(type)) errors.push(`reference coverage: relationship type ${type} (${RELATIONSHIP_TYPES[type as RelationshipType].field}) has no edge treatment`);
  return errors;
}

/** Validate paths that hold a jurisdiction code against the codes of the published jurisdictions. */
export function checkJurisdictionCodes(input: GraphInputs): string[] {
  const codes = new Set(input.jurisdictions.map((j) => j.code));
  const errors: string[] = [];
  for (const { collection, path } of JURISDICTION_CODE_PATHS)
    for (const r of recordsOf(input, collection))
      for (const l of leaves(r)) if (l.path === path && typeof l.value === "string" && !codes.has(l.value))
        errors.push(`reference coverage: ${collection}.${path} on ${r.id} holds ${l.value}, which is not a jurisdiction code`);
  return errors;
}

export function checkReferenceCoverage(input: GraphInputs): ReferenceCoverageResult {
  const errors = checkTreatmentTable();
  const warnings: string[] = [];
  const knownIds = new Set<string>();
  for (const c of COLLECTION_KEYS) for (const r of recordsOf(input, c)) knownIds.add(r.id);
  for (const j of input.jurisdictions) knownIds.add(j.code);

  let recordsScanned = 0;
  let leavesScanned = 0;
  const undeclared = new Map<string, { arm: Set<string>; count: number; example: string }>();
  const produced = new Set<string>();

  for (const collection of COLLECTION_KEYS) {
    const type = NODE_TYPE_OF_COLLECTION[collection];
    for (const r of recordsOf(input, collection)) {
      recordsScanned++;
      for (const l of leaves(r)) {
        leavesScanned++;
        if (l.path === "id" || (typeof l.value === "string" && l.value === r.id)) continue;
        const arms = [
          NAME_ARM(l.path) ? "name" : "",
          typeof l.value === "string" && knownIds.has(l.value) ? "value" : "",
        ].filter(Boolean);
        if (!arms.length || declared(collection, l.path)) continue;
        const key = `${collection}.${l.path}`;
        const e = undeclared.get(key) ?? { arm: new Set<string>(), count: 0, example: r.id };
        for (const a of arms) e.arm.add(a);
        e.count++;
        undeclared.set(key, e);
      }
      // Every path the graph's reference reader uses is declared as an edge or a checked reference.
      for (const [label, , want, path] of referenceFields(type, r)) {
        produced.add(`${collection}\u0000${stripArrayMarks(path)}`);
        const t = declared(collection, path);
        if (!t || !(t === RC || t.startsWith("edge:"))) {
          errors.push(`reference coverage: referenceFields reads ${collection}.${path} (${label}) on ${r.id}, which is not declared edge or reference_checked`);
          continue;
        }
        for (const edge of edgeTypesOf(t)) {
          const def = RELATIONSHIP_TYPES[edge as RelationshipType];
          if (!def) continue;
          const other = def.from === type ? def.to : def.from;
          if (other !== want) errors.push(`reference coverage: ${collection}.${path} resolves to ${want}, but edge:${edge} expects ${other}`);
        }
      }
    }
  }
  for (const [key, e] of [...undeclared].sort((a, b) => (a[0] < b[0] ? -1 : 1)))
    errors.push(`reference coverage: undeclared reference field ${key} (${[...e.arm].sort().join("+")}-driven, ${e.count} value${e.count === 1 ? "" : "s"}, first on ${e.example}); declare its treatment in lib/reference-coverage.ts`);
  errors.push(...checkJurisdictionCodes(input));

  for (const collection of COLLECTION_KEYS)
    for (const [path, t] of Object.entries(TREATMENTS[collection]))
      if (t.startsWith("edge:") && !produced.has(`${collection}\u0000${stripArrayMarks(path)}`))
        warnings.push(`reference coverage: ${collection}.${path} is declared ${t} but no record in this corpus holds a value there`);

  const all = COLLECTION_KEYS.flatMap((c) => Object.values(TREATMENTS[c]));
  return {
    errors,
    warnings,
    stats: {
      collections: COLLECTION_KEYS.length,
      recordsScanned,
      leavesScanned,
      declaredPaths: all.length,
      edgePaths: all.filter((t) => t.startsWith("edge:")).length,
      referenceCheckedPaths: all.filter((t) => t === RC).length,
    },
  };
}
