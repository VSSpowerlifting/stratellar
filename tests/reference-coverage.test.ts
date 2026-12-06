/**
 * Reference coverage (lib/reference-coverage.ts): every declared path is exercised against the
 * published corpus, cloned and mutated, so a declaration is shown to matter and not merely to exist.
 */
import test from "node:test";
import assert from "node:assert/strict";

import {
  buildIntelligenceGraph,
  referenceFields,
  RELATIONSHIP_TYPES,
  RELATIONSHIP_TYPE_NAMES,
  type GraphInputs,
} from "@/lib/intelligence-graph";
import { loadPublishedGraphInputs } from "@/lib/intelligence-graph-data";
import { leaves } from "@/lib/field-paths";
import {
  checkJurisdictionCodes,
  checkReferenceCoverage,
  checkTreatmentTable,
  COLLECTION_KEYS,
  edgeTypesOf,
  JURISDICTION_CODE_PATHS,
  NODE_TYPE_OF_COLLECTION,
  relationshipFieldPath,
  TREATMENTS,
  type CollectionKey,
} from "@/lib/reference-coverage";

const base = loadPublishedGraphInputs();
type Rec = { id: string } & Record<string, unknown>;

const INPUT_KEY: Record<CollectionKey, keyof GraphInputs> = {
  events: "events", framing: "framing", materials: "materials", jurisdictions: "jurisdictions", sources: "sources",
  financialCommitments: "finances", controlMeasures: "controls", organizations: "organizations", projects: "projects",
  programmes: "programmes", projectDesignations: "designations", projectMilestones: "milestones",
};
const rows = (c: CollectionKey) => base[INPUT_KEY[c]] as readonly Rec[];
const withRecord = (c: CollectionKey, replacement: Rec): GraphInputs => ({
  ...base,
  [INPUT_KEY[c]]: rows(c).map((r) => (r.id === replacement.id ? replacement : r)),
});

const strip = (p: string) => p.replace(/(\[\])+$/, "");

/** Apply `fn(parent, key)` at the final key of a normalized path, in every element along the way. */
function atPath(value: unknown, path: string, fn: (parent: Record<string, unknown>, key: string) => void) {
  const segs = path.split(".");
  const walk = (v: unknown, i: number) => {
    if (v === null || typeof v !== "object") return;
    const seg = segs[i];
    const key = seg.replace(/(\[\])+$/, "");
    const o = v as Record<string, unknown>;
    if (i === segs.length - 1) {
      if (key in o) fn(o, key);
      return;
    }
    const next = o[key];
    if (Array.isArray(next)) for (const x of next) walk(x, i + 1);
    else walk(next, i + 1);
  };
  walk(value, 0);
}

/** The first record of a collection holding a non-empty string at the path that is not its own id. */
function holder(c: CollectionKey, path: string): Rec | null {
  for (const r of rows(c))
    for (const l of leaves(r)) if (l.path === path && typeof l.value === "string" && l.value !== "" && l.value !== r.id) return r;
  return null;
}

const KNOWN_ID = base.sources[0].id;
const declaredPaths = COLLECTION_KEYS.flatMap((c) => Object.entries(TREATMENTS[c]).map(([path, t]) => ({ c, path, t })));

const undeclaredErrors = (errors: string[], c: CollectionKey, path?: string) =>
  errors.filter((e) => e.includes("undeclared reference field " + c + (path ? "." + path : ".")));

test("coverage: the published corpus has no errors or warnings, and the table matches the registry", () => {
  const r = checkReferenceCoverage(base);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings, [], "every edge path is held by at least one record");
  assert.deepEqual(checkTreatmentTable(), []);
  assert.equal(r.stats.collections, 12);
  assert.equal(r.stats.declaredPaths, declaredPaths.length);
  assert.ok(r.stats.edgePaths > 0 && r.stats.referenceCheckedPaths > 0);
});

test("coverage: every referenceFields path of every record is declared edge or reference_checked", () => {
  let reads = 0;
  for (const c of COLLECTION_KEYS)
    for (const rec of rows(c))
      for (const [, , want, path] of referenceFields(NODE_TYPE_OF_COLLECTION[c], rec)) {
        reads++;
        const t = TREATMENTS[c][path] ?? TREATMENTS[c][strip(path)] ?? TREATMENTS[c][strip(path) + "[]"];
        assert.ok(t === "reference_checked" || t?.startsWith("edge:"), `${c}.${path} (${want}) on ${rec.id}`);
      }
  assert.ok(reads > 1000);
});

test("coverage: every edge treatment is produced by a record, so no path is a known empty path", () => {
  const produced = new Set<string>();
  for (const c of COLLECTION_KEYS)
    for (const rec of rows(c))
      for (const [, , , path] of referenceFields(NODE_TYPE_OF_COLLECTION[c], rec)) produced.add(`${c}\u0000${strip(path)}`);
  const empty = declaredPaths.filter((d) => d.t.startsWith("edge:") && !produced.has(`${d.c}\u0000${strip(d.path)}`)).map((d) => `${d.c}.${d.path}`);
  assert.deepEqual(empty, [], "an edge path that no record holds would be an untested declaration");
});

test("coverage: every RELATIONSHIP_TYPES field is claimed by exactly the declared edge treatment", () => {
  const claimedBy = new Map<string, string[]>();
  for (const { c, path, t } of declaredPaths) for (const e of edgeTypesOf(t)) claimedBy.set(e, [...(claimedBy.get(e) ?? []), `${c}.${path}`]);
  for (const type of RELATIONSHIP_TYPE_NAMES) {
    const def = RELATIONSHIP_TYPES[type];
    const at = relationshipFieldPath(def.field);
    assert.ok((COLLECTION_KEYS as readonly string[]).includes(at.collection), type);
    assert.equal(claimedBy.get(type)?.length, 1, `${type} is claimed by one path`);
    assert.equal(strip(claimedBy.get(type)![0].split(".").slice(1).join(".")), strip(at.path), type);
    assert.ok(claimedBy.get(type)![0].startsWith(at.collection + "."), type);
  }
  assert.equal(relationshipFieldPath("financialCommitments.relationships[part_of]").path, "relationships[].commitmentId");
  assert.equal(relationshipFieldPath("organizations.parents[established_by]").path, "parents[].organizationId");
  assert.throws(() => relationshipFieldPath("nonsense"), /unreadable/);
  assert.throws(() => relationshipFieldPath("widgets.id"), /unknown collection/);
  assert.throws(() => relationshipFieldPath("events.sourceIds[x]"), /unknown discriminated field/);
});

test("coverage: a RELATIONSHIP_TYPES field that no path claims fails the table check, and so does a wrong claim", () => {
  const table = TREATMENTS.events;
  const original = table.jurisdiction;
  try {
    delete table.jurisdiction;
    assert.ok(checkTreatmentTable().some((e) => /event_jurisdiction .* has no edge treatment/.test(e)));
    table.jurisdiction = "edge:event_finance";
    assert.ok(checkTreatmentTable().some((e) => /declares edge:event_finance, but the registry reads event_finance from financialCommitments\.eventId/.test(e)));
    table.jurisdiction = "edge:event_nonexistent";
    assert.ok(checkTreatmentTable().some((e) => /unknown relationship type event_nonexistent/.test(e)));
  } finally {
    table.jurisdiction = original;
  }
  assert.deepEqual(checkTreatmentTable(), []);
});

test("coverage: a declared edge path whose resolved type disagrees with the edge's endpoint fails", () => {
  const table = TREATMENTS.framing;
  const original = table.actor;
  try {
    // framing.actor resolves to a jurisdiction; claim an edge whose other end is a material.
    table.actor = "edge:event_affects_material";
    const errors = checkReferenceCoverage(base).errors;
    assert.ok(errors.some((e) => /framing\.actor resolves to jurisdiction, but edge:event_affects_material expects/.test(e)), errors.join("\n"));
  } finally {
    table.actor = original;
  }
});

test("coverage: every declared path matters, by name arm (renamed to an undeclared Ids field)", () => {
  const checked: string[] = [];
  for (const { c, path, t } of declaredPaths) {
    if (t !== "reference_checked" && !t.startsWith("edge:")) continue;
    const rec = holder(c, path);
    if (!rec) continue; // jurisdictions/materials self-identity paths are covered by the value arm below
    const mutated = structuredClone(rec);
    atPath(mutated, path, (o, key) => {
      o["zzLegacyRefIds"] = o[key];
      delete o[key];
    });
    const parent = path.includes(".") ? path.slice(0, path.lastIndexOf(".") + 1) : "";
    const errors = checkReferenceCoverage(withRecord(c, mutated)).errors;
    assert.ok(
      errors.some((e) => e.includes(`undeclared reference field ${c}.${parent}zzLegacyRefIds`) && /\(name(\+value)?-driven/.test(e)),
      `${c}.${path}: ${errors.slice(0, 3).join(" | ")}`,
    );
    checked.push(`${c}.${path}`);
  }
  assert.ok(checked.length >= 40, `only ${checked.length} reference paths were mutated`);
});

test("coverage: every declared path matters, by value arm (a published id in an undeclared field)", () => {
  const checked: string[] = [];
  for (const { c, path } of declaredPaths) {
    const rec = holder(c, path);
    if (!rec) continue;
    const known = rec.id === KNOWN_ID ? base.sources[1].id : KNOWN_ID;
    const mutated = structuredClone(rec);
    atPath(mutated, path, (o, key) => {
      const v = o[key];
      o["zzNote"] = Array.isArray(v) ? v.map(() => known) : known;
      delete o[key];
    });
    const parent = path.includes(".") ? path.slice(0, path.lastIndexOf(".") + 1) : "";
    const errors = checkReferenceCoverage(withRecord(c, mutated)).errors;
    assert.ok(
      errors.some((e) => e.includes(`undeclared reference field ${c}.${parent}zzNote`) && /(name\+)?value-driven/.test(e)),
      `${c}.${path}: ${errors.slice(0, 3).join(" | ")}`,
    );
    checked.push(`${c}.${path}`);
  }
  assert.ok(checked.length >= 40, `only ${checked.length} paths were mutated`);
});

test("coverage: a published id or jurisdiction code inside a declared free_text or attribute field is accepted", () => {
  let n = 0;
  for (const { c, path, t } of declaredPaths) {
    if (t !== "free_text" && t !== "attribute") continue;
    const rec = rows(c).find((r) => leaves(r).some((l) => l.path === path && typeof l.value === "string" && l.value !== r.id));
    if (!rec) continue;
    const known = rec.id === KNOWN_ID ? base.sources[1].id : KNOWN_ID;
    const mutated = structuredClone(rec);
    atPath(mutated, path, (o, key) => {
      const v = o[key];
      o[key] = Array.isArray(v) ? v.map(() => known) : known;
    });
    // An attribute path is still declared, so no undeclared-field error arises from the value.
    assert.deepEqual(undeclaredErrors(checkReferenceCoverage(withRecord(c, mutated)).errors, c, path), [], `${c}.${path}`);
    n++;
  }
  assert.ok(n >= 3);
});

test("coverage: matching ids in free_text fields never create a graph edge", () => {
  const before = buildIntelligenceGraph(structuredClone(base) as GraphInputs);
  const input = structuredClone(base) as { -readonly [K in keyof GraphInputs]: GraphInputs[K][number][] };
  const someOrg = input.organizations[0].id;
  const someProject = input.projects[0].id;
  const someEvent = input.events[0].id;
  const code = input.jurisdictions[0].code;
  const fin = input.finances.find((f) => f.untrackedMaterialsAsStated !== undefined)!;
  fin.untrackedMaterialsAsStated = [someOrg, someProject, code];
  const ctl = input.controls[0];
  ctl.legalBasisAsStated = someEvent;
  ctl.targetEntities = [someOrg, code];
  ctl.modifiesExternalInstruments = [someEvent];
  const proj = input.projects[0];
  proj.untrackedMaterialsAsStated = [someEvent, code];
  const after = buildIntelligenceGraph(input);
  assert.deepEqual(after.edges.map((e) => e.id), before.edges.map((e) => e.id));
  assert.deepEqual(after.counts, before.counts);
  assert.deepEqual(checkReferenceCoverage(input).errors, []);
});

test("coverage: an undeclared Ids-named field fails even when its values match nothing", () => {
  const rec = structuredClone(base.events[0]) as unknown as Rec;
  rec.zzMisspeltIds = ["src-does-not-exist"];
  const errors = checkReferenceCoverage(withRecord("events", rec)).errors;
  assert.ok(errors.some((e) => e.includes("undeclared reference field events.zzMisspeltIds[] (name-driven")), errors.join("\n"));
  const rec2 = structuredClone(base.events[0]) as unknown as Rec;
  rec2.zzFreeNote = KNOWN_ID;
  assert.ok(checkReferenceCoverage(withRecord("events", rec2)).errors.some((e) => e.includes("events.zzFreeNote") && e.includes("value-driven")));
  const rec3 = structuredClone(base.events[0]) as unknown as Rec;
  rec3.zzFreeNote = "words that name no record";
  assert.deepEqual(undeclaredErrors(checkReferenceCoverage(withRecord("events", rec3)).errors, "events"), []);
});

test("coverage: a jurisdiction code in an undeclared field fails by the value arm", () => {
  const rec = structuredClone(base.events[0]) as unknown as Rec;
  rec.zzRegion = base.jurisdictions[0].code;
  assert.ok(checkReferenceCoverage(withRecord("events", rec)).errors.some((e) => e.includes("events.zzRegion") && e.includes("value-driven")));
});

test("coverage: a bad targetJurisdictions code fails checkJurisdictionCodes", () => {
  assert.deepEqual(checkJurisdictionCodes(base), []);
  assert.deepEqual(JURISDICTION_CODE_PATHS.map((p) => `${p.collection}.${p.path}`), ["controlMeasures.targetJurisdictions[]"]);
  const ctl = structuredClone(base.controls.find((m) => m.targetJurisdictions.length > 0)!) as unknown as Rec;
  (ctl.targetJurisdictions as string[]).push("XX");
  const input = withRecord("controlMeasures", ctl);
  const errors = checkJurisdictionCodes(input);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /holds XX, which is not a jurisdiction code/);
  assert.ok(checkReferenceCoverage(input).errors.some((e) => e.includes("holds XX")));
});

test("coverage: undeclared jurisdiction-, actor- and key-named fields fail before any value matches", () => {
  for (const [field, value] of [
    ["hostJurisdiction", "XX"],
    ["jurisdictions", ["XX"]],
    ["actor", "nobody"],
    ["parentKey", "nothing"],
  ] as const) {
    const rec = structuredClone(base.events[0]) as unknown as Rec;
    rec[field] = value as never;
    const errors = checkReferenceCoverage(withRecord("events", rec)).errors;
    assert.ok(errors.some((e) => e.includes(`undeclared reference field events.${field}`) && e.includes("name-driven")), `${field}: ${errors.join("\n")}`);
  }
});
