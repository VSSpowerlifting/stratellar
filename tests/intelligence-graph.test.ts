/**
 * Intelligence graph, Phase I: integrity, identity, clocks and the ten
 * negative cases the brief requires. Fixtures are the published corpus,
 * cloned and mutated per case, so every failure mode is tested against real
 * record shapes rather than hand-made stubs.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  ATTESTATIONS,
  buildIntelligenceGraph,
  diffGraphs,
  EVIDENCE_CLASSES,
  GRAPH_NODE_TYPES,
  GraphIntegrityError,
  RELATIONSHIP_TYPES,
  RELATIONSHIP_TYPE_NAMES,
  type GraphInputs,
  type IntelligenceGraph,
} from "@/lib/intelligence-graph";
import { buildPublishedIntelligenceGraph, loadPublishedGraphInputs } from "@/lib/intelligence-graph-data";
import { buildOrganizationSlice } from "@/lib/intelligence-graph-slice";
import { auditEvidencePathways, PATHWAY_EDGE_KINDS } from "@/lib/evidence-pathway-contract";
import { buildRecordIndex } from "@/lib/record-index";
import { controlEndPassed, controlStatusOn } from "@/lib/capital-control";
import { answersDigestOf, envelopeDigestOf, sliceDigestOf } from "@/lib/intelligence-digests";
import { identityRedirects, loadLifecycleRegistry, type LifecycleRegistry } from "@/lib/lifecycle";
import {
  controlReadingOn,
  financialStatusEvidenceWith,
  publicFinancialEvidence,
  type ControlStatusReading,
} from "@/lib/intelligence-graph";
import type { ControlMeasure, FinancialCommitment, Source } from "@/lib/types";
import { exposure, investmentStage, opportunities, recomputeAnswersDigest, recomputeSliceDigest, syncPlan } from "../docs/engineering/graph/consumer.mjs";

type MutableInputs = { -readonly [K in keyof GraphInputs]: GraphInputs[K][number][] };
const corpus = (): MutableInputs => structuredClone(loadPublishedGraphInputs()) as MutableInputs;
const build = (input: GraphInputs = corpus(), asOf: string | null = null) => buildIntelligenceGraph(input, { asOf });
const published = buildPublishedIntelligenceGraph();
const node = (g: IntelligenceGraph, key: string) => g.nodes.find((n) => n.key === key);
const MP = "org-mp-materials";
const BANK = "fin-us-dod-mp-2025-bank-financing";
const EQUITY = "fin-us-dod-mp-2025-preferred-equity";
const CASH = "fin-us-dod-mp-2025-company-cash";
const mpSlice = buildOrganizationSlice(published, loadPublishedGraphInputs(), MP);

const throwsIntegrity = (fn: () => unknown, pattern: RegExp) =>
  assert.throws(fn, (e: unknown) => e instanceof GraphIntegrityError && pattern.test(e.message));

// --- Structure ---------------------------------------------------------------------------

test("graph: every published record is a node whose digest equals its record-index digest", () => {
  const index = buildRecordIndex();
  const typeOf: Record<string, string> = {
    events: "event", framing: "framing_claim", materials: "material", jurisdictions: "jurisdiction",
    sources: "source", financialCommitments: "financial_commitment", controlMeasures: "control_measure",
    organizations: "organization", projects: "project", programmes: "programme",
    projectDesignations: "project_designation", projectMilestones: "project_milestone",
  };
  let total = 0;
  for (const c of index.collections) {
    for (const r of c.records) assert.equal(node(published, `${typeOf[c.key]}:${r.id}`)?.digest, r.sha256, `${c.key} ${r.id}`);
    total += c.count;
  }
  assert.equal(published.nodes.length, total);
  assert.equal(published.corpus?.corpusDigest, index.corpusDigest);
  assert.equal(published.internal, true);
});

test("graph: the nine F5-0 kinds are reproduced exactly, citations included", () => {
  const f5 = auditEvidencePathways(loadPublishedGraphInputs());
  const typeOfEnd: Record<string, [string, string]> = {};
  for (const kind of PATHWAY_EDGE_KINDS) {
    const def = RELATIONSHIP_TYPES[kind];
    typeOfEnd[kind] = [def.from, def.to];
  }
  const expected = new Map(f5.edges.map((e) => {
    const [from, to] = typeOfEnd[e.kind];
    return [`${e.kind}|${from}:${e.fromId}|${to}:${e.toId}`, { citations: e.evidence, money: e.moneyAllocation }];
  }));
  const actual = published.edges.filter((e) => (PATHWAY_EDGE_KINDS as readonly string[]).includes(e.type));
  assert.equal(actual.length, expected.size);
  for (const e of actual) {
    const f = expected.get(e.id);
    assert.ok(f, `graph edge not in F5: ${e.id}`);
    assert.deepEqual(e.citations, f.citations, e.id);
    assert.equal(e.moneyAllocation, f.money, e.id);
  }
});

test("graph: the registry is closed and consistent", () => {
  for (const name of RELATIONSHIP_TYPE_NAMES) {
    const def = RELATIONSHIP_TYPES[name];
    assert.ok((GRAPH_NODE_TYPES as readonly string[]).includes(def.from), name);
    assert.ok((GRAPH_NODE_TYPES as readonly string[]).includes(def.to), name);
    assert.ok(def.evidenceClass === "structural_reference" || def.evidenceClass === "evidenced_relationship", `${name} must not be derived or hypothetical in Phase I`);
    assert.ok(def.meaning && def.doesNotMean, name);
    if (def.granularity === "field_group") assert.ok(def.supportsKey, `${name} needs a supports key`);
  }
  for (const e of published.edges) {
    assert.ok(e.citations.length > 0, e.id);
    assert.equal(e.validity, "not_stated");
    assert.equal(e.causalEffect, "not_asserted");
  }
});

test("graph: deterministic and independent of input order", () => {
  const a = build();
  const shuffled = corpus();
  for (const key of Object.keys(shuffled) as (keyof GraphInputs)[]) shuffled[key].reverse();
  const b = build(shuffled);
  assert.equal(a.graphDigest, b.graphDigest);
  assert.deepEqual(a.edges.map((e) => e.id), b.edges.map((e) => e.id));
  assert.equal(JSON.stringify(build()), JSON.stringify(a));
});

// --- The ten negative cases ---------------------------------------------------------------------

test("negative 1: no causal, impact or co-occurrence edge exists or can be injected", () => {
  for (const e of published.edges) assert.equal(e.causalEffect, "not_asserted");
  assert.ok(!EVIDENCE_CLASSES.slice(2).some((c) => published.edges.some((e) => e.evidenceClass === c)));
  // No relationship type connects a control clause to a company, project or financing row directly.
  for (const name of RELATIONSHIP_TYPE_NAMES) {
    const { from, to } = RELATIONSHIP_TYPES[name];
    if (from === "control_measure") assert.ok(["material", "event", "control_measure"].includes(to), name);
  }
  // A shared material never links two records: the only edges into a material node start from the record that names it.
  const input = corpus();
  const named = new Set([
    ...input.finances.flatMap((c) => c.materialIds.map((m) => `financial_commitment:${c.id}>material:${m}`)),
    ...input.controls.flatMap((c) => c.materialIds.map((m) => `control_measure:${c.id}>material:${m}`)),
    ...input.projects.flatMap((p) => p.materialIds.map((m) => `project:${p.id}>material:${m}`)),
    ...input.events.flatMap((e) => e.affectedMaterialIds.map((m) => `event:${e.id}>material:${m}`)),
  ]);
  for (const e of published.edges.filter((x) => x.to.startsWith("material:"))) assert.ok(named.has(`${e.from}>${e.to}`), e.id);
  // An unknown financial relationship verb fails closed.
  const bad = corpus();
  (bad.finances[0].relationships as unknown[]).push({ relationship: "caused_by", commitmentId: bad.finances[1].id, sourceId: bad.sources[0].id, locator: "x" });
  throwsIntegrity(() => build(bad), /unsupported financial relationship: caused_by/);
});

test("negative 2: a dangling record or source reference fails closed", () => {
  const a = corpus();
  a.finances.find((c) => c.id === BANK)!.projectId = "prj-does-not-exist";
  throwsIntegrity(() => build(a), /projectId names prj-does-not-exist, which is not a published project/);
  const b = corpus();
  b.controls[0].evidence[0].sourceId = "src-does-not-exist";
  throwsIntegrity(() => build(b), /evidence names src-does-not-exist, which is not a published source/);
  const c = corpus();
  c.organizations.find((o) => o.parents.length)!.parents[0].organizationId = "org-missing";
  throwsIntegrity(() => build(c), /parents.organizationId names org-missing/);
});

test("negative 3: duplicate or conflicting ids fail closed", () => {
  const a = corpus();
  a.events.push(structuredClone(a.events[0]));
  throwsIntegrity(() => build(a), /duplicate event id/);
  const b = corpus();
  b.projects[0].id = b.organizations[0].id;
  throwsIntegrity(() => build(b), /is used by both organization and project/);
  const c = corpus();
  const row = c.finances.find((x) => x.id === CASH)!;
  row.projectId = row.associatedProjectIds![0];
  throwsIntegrity(() => build(c), /both allocated and only associated/);
});

test("negative 4: an invalid relationship type fails closed", () => {
  const a = corpus();
  (a.organizations.find((o) => o.parents.length)!.parents[0] as { relationship: string }).relationship = "subsidiary_of";
  throwsIntegrity(() => build(a), /unsupported organization link: subsidiary_of/);
  assert.ok(!RELATIONSHIP_TYPE_NAMES.includes("coannounced_in_event" as never));
  assert.deepEqual(new Set(published.edges.map((e) => e.type)), new Set(RELATIONSHIP_TYPE_NAMES.filter((t) => published.counts.edges[t] > 0)));
});

test("negative 5: unpublished candidate records never enter the graph", () => {
  const a = corpus();
  a.finances.push({ ...structuredClone(a.finances[0]), id: "cand-fin-draft" });
  throwsIntegrity(() => build(a), /unpublished candidate id in published input: cand-fin-draft/);
  assert.ok(!published.nodes.some((n) => n.id.startsWith("cand-")));
  for (const file of ["lib/intelligence-graph.ts", "lib/intelligence-graph-data.ts", "lib/intelligence-graph-slice.ts"]) {
    const imports = readFileSync(file, "utf8").split("\n").filter((l) => /^\s*(import|export) .* from /.test(l) || /require\(|readFileSync|readdirSync/.test(l));
    for (const l of imports) assert.ok(!/candidate|market/i.test(l), `${file} must not load candidates or markets: ${l}`);
  }
});

test("negative 6: the as-of view does not leak later knowledge", () => {
  const sept = build(corpus(), "2025-09-01");
  const bank = node(sept, `financial_commitment:${BANK}`)!;
  // The record dates the lapse 26 August 2025, but its source was published 7 November 2025.
  assert.equal(bank.financialStatus?.recordSaysOn, "lapsed");
  assert.equal(bank.financialStatus?.publiclyEvidencedOn, "decided");
  for (const e of sept.edges) for (const c of e.citations) assert.ok((c.sourcePublishedOn ?? c.sourceAccessedOn) <= "2025-09-01", e.id);
  for (const n of sept.nodes) if (n.firstEvidenced) assert.ok(n.firstEvidenced.date <= "2025-09-01", n.key);
  // Before the 8-K was public there is no MP row at all.
  const before = build(corpus(), "2025-07-08");
  assert.ok(!before.nodes.some((n) => n.key.startsWith("financial_commitment:fin-us-dod-mp-")));
  assert.equal(sept.view.kind, "source_evidence_as_of");
});

test("negative 7: an announced or contracted row is never shown as disbursed", () => {
  const july = build(corpus(), "2025-07-10");
  const equity = node(july, `financial_commitment:${EQUITY}`)!;
  assert.equal(equity.financialStatus?.recordSaysOn, "contracted");
  assert.equal(equity.financialStatus?.publiclyEvidencedOn, "contracted");
  const rows = investmentStage(mpSlice);
  const input = loadPublishedGraphInputs();
  for (const r of rows) {
    const history = input.finances.find((c) => r.key.endsWith(c.id))!.financialStatusHistory;
    assert.equal(r.paymentRecorded, history.some((e) => e.status === "disbursed" || e.status === "partially_disbursed"), r.key);
    assert.equal(r.fullDisbursementRecorded, history.some((e) => e.status === "disbursed"), r.key);
  }
  const cash = rows.find((r: { key: string }) => r.key.endsWith(CASH))!;
  assert.equal(cash.stage, "decided");
  assert.equal(cash.paymentRecorded, false);
  // Partial payment is recorded as payment, never as full disbursement.
  const partial = input.finances.find((c) => c.financialStatusHistory.some((e) => e.status === "partially_disbursed") && !c.financialStatusHistory.some((e) => e.status === "disbursed"));
  assert.ok(partial, "the corpus has a partially disbursed row");
  {
    const org = (partial!.recipientOrgIds ?? [])[0] ?? (partial!.providerOrgIds ?? [])[0];
    const row = buildOrganizationSlice(published, input, org!).answers.investmentStage.rows.find((r) => r.commitment === `financial_commitment:${partial!.id}`)!;
    assert.equal(row.paymentRecorded, true);
    assert.equal(row.fullDisbursementRecorded, false);
  }
  // The undated disbursement takes effect on its source's publication date, and says so.
  const eq = mpSlice.answers.investmentStage.rows.find((r) => r.commitment.endsWith(EQUITY))!;
  assert.deepEqual(eq.statusBasis, { date: "2026-08-07", basis: "source_published" });
});

test("negative 8: a reported milestone is never presented as independent verification", () => {
  const milestones = published.edges.filter((e) => e.type === "reviewed_project_milestone");
  assert.equal(milestones.length, loadPublishedGraphInputs().milestones.length);
  for (const e of milestones) assert.equal(e.attestation, "publisher_statement_reviewed");
  assert.ok(!(ATTESTATIONS as readonly string[]).some((a) => /independ|verified/.test(a)));
  assert.match(RELATIONSHIP_TYPES.reviewed_project_milestone.doesNotMean, /Independent/);
  const a = corpus();
  a.milestones[0].reviewedBy = " ";
  throwsIntegrity(() => build(a), /milestone lacks a human reviewer/);
});

test("negative 9: shared financing is never allocated or summed", () => {
  const shared = published.edges.filter((e) => e.from === `financial_commitment:${CASH}`);
  const assoc = shared.filter((e) => e.type === "nonallocative_finance_project_association");
  assert.equal(assoc.length, 4);
  for (const e of assoc) assert.equal(e.moneyAllocation, "nonallocative");
  assert.ok(!shared.some((e) => e.type === "allocative_finance_project"));
  assert.equal(typeof mpSlice.answers.investmentStage.totals, "string");
  assert.ok(!JSON.stringify(mpSlice).match(/"(total|sum|grandTotal)\w*":\s*\d/i));
  const cash = investmentStage(mpSlice).find((r: { key: string }) => r.key.endsWith(CASH))!;
  assert.ok(cash.caveats.some((c: string) => c.includes("unsplit amount across 4 projects")));
});

test("negative 10: material-level control coverage is never presented as entity exposure", () => {
  const input = loadPublishedGraphInputs();
  const chinaEvents = new Set(input.events.filter((e) => e.jurisdiction === "china").map((e) => e.id));
  const linked = exposure(mpSlice).linkedClauses.map((c: { key: string }) => c.key);
  assert.deepEqual(linked, ["control_measure:ctl-us-dod-mp-2025-ownership-covenants", "control_measure:ctl-us-dod-mp-2025-restricted-buyers"]);
  for (const key of linked) assert.ok(!chinaEvents.has(input.controls.find((m) => `control_measure:${m.id}` === key)!.eventId));
  const context = mpSlice.materialContext;
  assert.equal(context.relation, "shares_tracked_material_only");
  assert.equal(context.entityExposure, "not_established");
  const chinaClauses = context.materials.flatMap((m) => m.controls).filter((c) => chinaEvents.has(input.controls.find((m) => `control_measure:${m.id}` === c.control)!.eventId));
  assert.ok(chinaClauses.length > 0, "the corpus has China clauses on MP's materials; they must appear only as material context");
  for (const c of chinaClauses) assert.ok(!mpSlice.nodes.some((n) => n.key === c.control), c.control);
});

// --- Lifecycle, governance and the consumer ----------------------------------------------------------

test("lifecycle: diffGraphs reports additions, changes and removals by stable key", () => {
  const prev = build();
  const changed = corpus();
  changed.finances.find((c) => c.id === BANK)!.notes = "edited";
  const removed = corpus();
  removed.milestones.splice(0, 1);
  const d1 = diffGraphs(prev, build(changed));
  assert.deepEqual(d1.changedNodes, [`financial_commitment:${BANK}`]);
  assert.deepEqual([d1.addedNodes, d1.removedNodes, d1.addedEdges, d1.removedEdges], [[], [], [], []]);
  const d2 = diffGraphs(prev, build(removed));
  assert.equal(d2.removedNodes.length, 1);
  assert.ok(d2.removedEdges.length >= 1 && d2.removedEdges.every((e) => e.endpointRemoved));
  assert.match(d2.note, /correction/);
  assert.equal(diffGraphs(prev, prev).changedNodes.length, 0);
});

test("governance: supersession has no cycles and framing actors match their event", () => {
  const input = loadPublishedGraphInputs();
  const next = new Map(input.events.filter((e) => e.supersededByEventId).map((e) => [e.id, e.supersededByEventId!]));
  for (const start of next.keys()) {
    const seen = new Set<string>();
    for (let at: string | undefined = start; at; at = next.get(at)) {
      assert.ok(!seen.has(at), `supersession cycle through ${at}`);
      seen.add(at);
    }
  }
  const jurisdictionOf = new Map(input.events.map((e) => [e.id, e.jurisdiction]));
  for (const f of input.framing) assert.equal(f.actor, jurisdictionOf.get(f.eventId), f.id);
});

test("lifecycle: supersession must agree with status, point forward and never loop", () => {
  const a = corpus();
  const old = a.events.find((e) => e.supersededByEventId)!;
  old.policyStatus = "active";
  throwsIntegrity(() => build(a), /disagrees with supersededByEventId/);
  const b = corpus();
  const later = b.events.find((e) => e.supersededByEventId)!;
  const successor = b.events.find((e) => e.id === later.supersededByEventId)!;
  successor.date = "2000-01-01";
  throwsIntegrity(() => build(b), /superseded by an older event/);
  const c = corpus();
  const first = c.events.find((e) => e.supersededByEventId)!;
  const second = c.events.find((e) => e.id === first.supersededByEventId)!;
  second.supersededByEventId = first.id;
  second.policyStatus = "superseded";
  second.date = first.date;
  throwsIntegrity(() => build(c), /supersession cycle/);
});

test("lifecycle: no two organizations share a name or alias", () => {
  const a = corpus();
  const [x, y] = a.organizations;
  y.aliases = [...y.aliases, ` ${x.name.toUpperCase()} `];
  throwsIntegrity(() => build(a), /names both/);
});

test("slice: verification is read from verificationStatus, and a missing date is reported apart", () => {
  assert.deepEqual(mpSlice.gaps.eventsNotVerified, []);
  assert.deepEqual(mpSlice.gaps.eventsWithoutRecordedVerificationDate.map((g) => g.event), ["event:evt-us-dod-mp-2025"]);
  const own = mpSlice.gaps.latestOwnRecordSourceDate!;
  const cited = mpSlice.gaps.latestCitedSourceDate!;
  assert.ok(own.date <= cited.date);
  for (const d of [own, cited]) {
    const src = loadPublishedGraphInputs().sources.find((x) => x.id === d.sourceId)!;
    assert.equal(d.date, src.datePublished ?? src.dateAccessed, d.sourceId);
    assert.equal(d.basis, src.datePublished ? "source_published" : "source_accessed");
  }
  const a = corpus();
  a.events.find((e) => e.id === "evt-us-dod-mp-2025")!.verificationStatus = "provisional";
  const s = buildOrganizationSlice(build(a), a, MP, { capitalAsOf: published.corpus!.releasedOn, legalAsOf: published.corpus!.legalStatusAsOf });
  assert.deepEqual(s.gaps.eventsNotVerified, ["event:evt-us-dod-mp-2025"]);
});

test("slice: MP Materials slice is complete, cited and deterministic", () => {
  const again = buildOrganizationSlice(buildPublishedIntelligenceGraph(), loadPublishedGraphInputs(), MP);
  assert.equal(again.sliceDigest, mpSlice.sliceDigest);
  assert.equal(mpSlice.internal, true);
  const keys = new Set(mpSlice.nodes.map((n) => n.key));
  for (const e of mpSlice.edges) assert.ok(keys.has(e.from) && keys.has(e.to), e.id);
  for (const e of mpSlice.edges) for (const c of e.citations) assert.ok(keys.has(`source:${c.sourceId}`), c.sourceId);
  assert.ok(mpSlice.gaps.organizationsWithoutRecordedParent.some((g) => g.organization === "organization:org-mp-10x-development"));
  assert.deepEqual(mpSlice.gaps.fundingOptionsWithoutRecordedOutcome, ["financial_commitment:fin-us-dod-mp-2025-additional-preferred-option"]);
  assert.equal(mpSlice.gaps.projectsWithoutReviewedMilestones.length, 4);
  assert.throws(() => buildOrganizationSlice(build(corpus(), "2026-01-01"), loadPublishedGraphInputs(), MP), /current graph/);
});

test("consumer: the documented example answers all four workflows from the slice", () => {
  const ex = exposure(mpSlice);
  assert.deepEqual(
    ex.linkedClauses.map((c: { key: string }) => c.key),
    mpSlice.answers.supplyChainExposure.controlsReachedThroughRecordedLinks.map((c) => c.control),
  );
  const stages = investmentStage(mpSlice);
  assert.equal(stages.length, 7);
  assert.equal(stages.find((r: { key: string }) => r.key.endsWith(BANK)).stage, "lapsed");
  const opp = opportunities(mpSlice);
  assert.equal(opp.length, 4);
  assert.ok(opp.every((p: { executionEvidence: string }) => p.executionEvidence === "none recorded"));
  assert.deepEqual(syncPlan(mpSlice, mpSlice), { unchanged: true, added: [], removed: [], changed: [], answersChanged: false });
  // A consumer that edits a node must also recompute the digests; one that does not is an integrity failure.
  const edited = structuredClone(mpSlice);
  edited.nodes[0] = { ...edited.nodes[0], digest: "changed" };
  assert.equal(syncPlan(mpSlice, edited).integrityFailure, true);
  edited.sliceDigest = recomputeSliceDigest(edited);
  const plan = syncPlan(mpSlice, edited);
  assert.deepEqual(plan.changed, [mpSlice.nodes[0].key]);
  assert.equal(plan.answersChanged, false);
});

// --- Regressions from the adversarial review ------------------------------------------------------

test("review: every id-bearing field resolves, including fields that never become edges", () => {
  const cases: [string, (a: MutableInputs) => void, RegExp][] = [
    ["designation material", (a) => { a.designations[0].materialIds = ["mat-missing"]; }, /materialIds names mat-missing/],
    ["material event", (a) => { a.materials[0].eventIds = ["evt-missing"]; }, /eventIds names evt-missing/],
    ["status-history source", (a) => { a.finances[0].financialStatusHistory[0].sourceId = "src-missing"; }, /financialStatusHistory names src-missing/],
    ["candidate in a status history", (a) => { a.controls[0].statusHistory[0].sourceId = "cand-src-draft"; }, /unpublished candidate id cand-src-draft/],
  ];
  for (const [name, mutate, pattern] of cases) {
    const a = corpus();
    mutate(a);
    assert.throws(() => build(a), (e: unknown) => e instanceof GraphIntegrityError && pattern.test(e.message), name);
  }
  const t = corpus();
  const withTerm = t.finances.find((c) => (c.terms ?? []).length)!;
  withTerm.terms![0].sourceId = "src-missing";
  throwsIntegrity(() => build(t), /terms names src-missing/);
});

test("review: a node with no citation fails closed", () => {
  const a = corpus();
  a.organizations[0].evidence = [];
  throwsIntegrity(() => build(a), /uncited organization node/);
});

test("review: as-of views report derived changes and keep children with their parent event", () => {
  const oct = build(corpus(), "2025-10-15");
  const nov = build(corpus(), "2026-11-15");
  assert.ok(diffGraphs(oct, nov).derivedChangedNodes.length > 0);
  for (const g of [build(corpus(), "2025-01-01"), oct]) {
    const keys = new Set(g.nodes.map((n) => n.key));
    const input = loadPublishedGraphInputs();
    for (const n of g.nodes) {
      const row = n.type === "financial_commitment" ? input.finances.find((c) => c.id === n.id)
        : n.type === "control_measure" ? input.controls.find((c) => c.id === n.id)
        : n.type === "project_designation" ? input.designations.find((c) => c.id === n.id) : undefined;
      if (row) assert.ok(keys.has(`event:${row.eventId}`), `${n.key} without its event`);
    }
  }
  assert.ok(!build(corpus(), "2025-01-01").nodes.some((n) => n.key === "financial_commitment:fin-ebrd-2025-sarytogan-equity"));
});

test("review: supersession edges cite the successor and do not predate it", () => {
  for (const e of published.edges.filter((x) => x.type === "event_superseded_by")) {
    const successor = node(published, e.to)!;
    for (const c of e.citations) assert.ok((c.sourcePublishedOn ?? c.sourceAccessedOn) >= successor.firstEvidenced!.date, e.id);
  }
});

test("review: an undated control entry follows the public control-status rule", async () => {
  const cc = await import("@/lib/capital-control");
  const g = build(corpus(), "2025-10-20");
  const clause = node(g, "control_measure:ctl-cn-ree-2025-10-prohibited-end-uses");
  const input = loadPublishedGraphInputs();
  const m = input.controls.find((c) => c.id === "ctl-cn-ree-2025-10-prohibited-end-uses")!;
  // The first entry is undated; its source (MOFCOM No. 61) was published 2025-10-09. The public rule
  // counts an undated entry only after an earlier dated one, so the graph reads no status here.
  assert.equal(m.statusHistory[0].date, null);
  assert.equal(clause?.controlStatus?.recordSaysOn, cc.controlStatusOn(m, "2025-10-20"));
  assert.equal(clause?.controlStatus?.recordSaysOn, null);
});

test("review: the graph's status rule matches capital-control over the published corpus", async () => {
  const cc = await import("@/lib/capital-control");
  const { financialStatusEntryOnWith, financialStatusEvidenceWith } = await import("@/lib/intelligence-graph");
  const input = loadPublishedGraphInputs();
  const source = (id: string) => input.sources.find((s) => s.id === id);
  for (const date of ["2025-01-01", "2025-09-01", "2026-03-01", "2026-12-01"])
    for (const c of input.finances) {
      assert.deepEqual(financialStatusEntryOnWith(c, date, source), cc.financialStatusEntryOn(c, date), `${c.id} ${date}`);
      for (const e of c.financialStatusHistory) assert.deepEqual(financialStatusEvidenceWith(c, e, source), cc.financialStatusEvidence(c, e), c.id);
    }
});

test("review: one material scope, context projects and clock-sensitive digests", () => {
  const input = loadPublishedGraphInputs();
  for (const org of [MP, "org-au-disr"]) {
    const s = buildOrganizationSlice(published, input, org);
    const distinct = new Set(s.materialContext.materials.flatMap((m) => m.controls.map((c) => c.control)));
    assert.equal(s.answers.supplyChainExposure.controlsSharingATrackedMaterialOnly, distinct.size, org);
  }
  const funders = [...new Set(input.finances.filter((c) => c.projectId).flatMap((c) => c.providerOrgIds ?? []))];
  const withContext = funders.map((o) => buildOrganizationSlice(published, input, o)).find((s) => s.answers.opportunity.projects.some((p) => p.reachedThrough === "financing"));
  assert.ok(withContext, "a funder's slice shows the projects its rows finance");
  const other = buildOrganizationSlice(published, input, MP, { capitalAsOf: "2025-09-01" });
  assert.notEqual(other.sliceDigest, mpSlice.sliceDigest);
  assert.notEqual(other.answersDigest, mpSlice.answersDigest);
});

test("review: the consumer reads the row's unsplit count, not the slice's edges", () => {
  const input = loadPublishedGraphInputs();
  const row = input.finances.find((c) => c.id === "fin-jp-jare-lynas-2023-equity");
  assert.ok(row && (row.associatedProjectIds ?? []).length > 1);
  const org = (row!.providerOrgIds ?? [])[0];
  const s = buildOrganizationSlice(published, input, org);
  const r = investmentStage(s).find((x: { key: string }) => x.key.endsWith(row!.id))!;
  assert.ok(r.caveats.some((c: string) => c.includes(`unsplit amount across ${row!.associatedProjectIds!.length} projects`)));
});

// --- Phase II-A: clocks, coverage, identity and digests ---------------------------------------------

const sourceById = new Map(loadPublishedGraphInputs().sources.map((x) => [x.id, x]));
const lookup = (id: string): Source | undefined => sourceById.get(id);
const dayAfter = (d: string) => new Date(Date.parse(d + "T00:00:00Z") + 86_400_000).toISOString().slice(0, 10);

test("temporal: the graph's control clock equals the public capital-control API on every day for every measure", () => {
  const measures = loadPublishedGraphInputs().controls;
  assert.ok(measures.length >= 54);
  const started = performance.now();
  let days = 0;
  let checks = 0;
  const mismatches: string[] = [];
  for (let d = "2018-01-01"; d <= "2027-12-31"; d = dayAfter(d)) {
    days++;
    for (const m of measures) {
      const r = controlReadingOn(m, d, lookup);
      checks++;
      if (r.recordSaysOn !== controlStatusOn(m, d)) mismatches.push(`${m.id} ${d} status ${r.recordSaysOn} vs ${controlStatusOn(m, d)}`);
      if (r.endPassed.recordSaysOn !== controlEndPassed(m, d)) mismatches.push(`${m.id} ${d} endPassed ${r.endPassed.recordSaysOn} vs ${controlEndPassed(m, d)}`);
    }
  }
  const ms = Math.round(performance.now() - started);
  console.log(`# parity sweep: ${days} days x ${measures.length} measures = ${checks} readings in ${ms} ms`);
  assert.equal(days, 3652);
  assert.deepEqual(mismatches.slice(0, 5), []);
});

test("temporal: the as-of view carries the same control reading as controlReadingOn", () => {
  const input = loadPublishedGraphInputs();
  for (const date of ["2022-11-02", "2025-10-09", "2026-11-12"]) {
    const g = build(corpus(), date);
    let seen = 0;
    for (const m of input.controls) {
      const n = node(g, `control_measure:${m.id}`); // a measure whose sources were not public by the date is not in the view
      if (!n) continue;
      seen++;
      assert.deepEqual(n.controlStatus, controlReadingOn(m, date, lookup), `${m.id} ${date}`);
    }
    assert.ok(seen > 0, date);
  }
});

test("temporal: a stated until is inclusive, so the end has passed only the day after", () => {
  const real = loadPublishedGraphInputs().controls.find((m) => m.statusHistory.length > 0)!;
  const src = real.statusHistory[0].sourceId;
  const m: ControlMeasure = {
    ...structuredClone(real),
    statusHistory: [{ status: "in_force", date: "2026-01-01", until: "2026-06-30", sourceId: src, note: "synthetic" }],
  };
  const r = (d: string): ControlStatusReading => controlReadingOn(m, d, lookup);
  assert.equal(r("2026-06-30").endPassed.recordSaysOn, false);
  assert.equal(r("2026-07-01").endPassed.recordSaysOn, true);
  assert.equal(r("2026-06-30").statedUntil.recordSaysOn, "2026-06-30");
  assert.equal(controlEndPassed(m, "2026-06-30"), false);
  assert.equal(controlEndPassed(m, "2026-07-01"), true);
  assert.equal(r("2025-12-31").recordSaysOn, null);
  assert.equal(r("2025-12-31").endPassed.recordSaysOn, false);
});

test("temporal: a scheduled later entry keeps an earlier end from reading as passed", () => {
  const real = loadPublishedGraphInputs().controls.find((m) => m.statusHistory.length > 0)!;
  const src = real.statusHistory[0].sourceId;
  const m: ControlMeasure = {
    ...structuredClone(real),
    statusHistory: [
      { status: "suspended", date: "2026-01-01", until: "2026-06-30", sourceId: src, note: "synthetic" },
      { status: "suspended", date: "2026-07-05", until: "2026-12-31", sourceId: src, note: "synthetic continuation" },
    ],
  };
  assert.equal(controlReadingOn(m, "2026-07-02", lookup).endPassed.recordSaysOn, controlEndPassed(m, "2026-07-02"));
  assert.equal(controlReadingOn(m, "2026-07-02", lookup).endPassed.recordSaysOn, false);
});

test("financial clock: the public clock never counts a review date; the record clock may", () => {
  const real = loadPublishedGraphInputs().finances.find((c) => c.id === EQUITY)!;
  const c: FinancialCommitment = { ...structuredClone(real), lifecycleReview: { ...real.lifecycleReview!, financialStatusCheckedAt: "2026-09-01" } };
  const undated = c.financialStatusHistory.find((e) => e.date === null)!;
  const synthetic: Source = { ...structuredClone(sourceById.get(undated.sourceId)!), datePublished: null, dateAccessed: "2026-10-03" };
  const src = (id: string) => (id === synthetic.id ? synthetic : sourceById.get(id));

  assert.deepEqual(financialStatusEvidenceWith(c, undated, src), { date: "2026-09-01", basis: "review_checked" });
  const pub = publicFinancialEvidence(undated, src);
  assert.deepEqual(pub, { date: "2026-10-03", basis: "source_accessed" });
  assert.notEqual(pub?.basis, "review_checked");

  // Through a build: the record clock reads the entry from the review date, the public clock not before the access date.
  const input = corpus();
  input.finances = input.finances.map((x) => (x.id === c.id ? c : x));
  input.sources = input.sources.map((x) => (x.id === synthetic.id ? synthetic : x));
  const at = (d: string) => node(build(input, d), `financial_commitment:${c.id}`)!.financialStatus!;
  const mid = at("2026-09-15");
  assert.equal(mid.recordSaysOn, "disbursed");
  assert.equal(mid.evidenceBasis.recordSaysOn?.basis, "review_checked");
  assert.equal(mid.publiclyEvidencedOn, "contracted", "the undated entry's source was not public by the review date");
  const late = at("2026-10-03");
  assert.equal(late.recordSaysOn, "disbursed");
  assert.equal(late.evidenceBasis.recordSaysOn?.basis, "review_checked");
  assert.equal(late.evidenceBasis.recordSaysOn?.date, "2026-09-01");
  assert.equal(late.publiclyEvidencedOn, "disbursed");
  assert.equal(late.evidenceBasis.publiclyEvidencedOn?.basis, "source_accessed");
  assert.equal(late.evidenceBasis.publiclyEvidencedOn?.date, "2026-10-03");
  for (const d of ["2026-09-15", "2026-10-03", "2026-12-01"]) {
    const b = at(d).evidenceBasis.publiclyEvidencedOn;
    assert.ok(b === null || b.basis !== "review_checked", d);
  }
});

test("coverage: implementationStatus is not_recorded for an empty history and counts add up", () => {
  const input = loadPublishedGraphInputs();
  const g = build(corpus(), "2026-11-12");
  let empty = 0;
  for (const c of input.finances) {
    const n = node(g, `financial_commitment:${c.id}`)!;
    if (c.implementationStatusHistory.length === 0) {
      empty++;
      assert.equal(n.implementationStatus?.recordSaysOn, "not_recorded", c.id);
      assert.equal(n.implementationStatus?.publiclyEvidencedOn, "not_recorded", c.id);
      assert.equal(n.implementationStatus?.evidenceBasis.recordSaysOn, null);
    } else assert.notEqual(n.implementationStatus?.recordSaysOn, "not_recorded", c.id);
  }
  assert.ok(empty > 0 && empty < input.finances.length);
  for (const view of [published, g]) {
    const f = view.coverage.financialCommitments;
    assert.equal(f.total, input.finances.length);
    assert.equal(f.total, view.counts.nodes.financial_commitment);
    assert.equal(f.implementationStatusNotRecorded, empty);
    assert.equal(f.implementationStatusNotRecorded + f.implementationStatusRecorded, f.total);
    assert.equal(f.withUndatedFinancialStatusEntry, input.finances.filter((c) => c.financialStatusHistory.some((e) => e.date === null)).length);
    const k = view.coverage.controlMeasures;
    assert.equal(k.total, input.controls.length);
    assert.equal(k.total, view.counts.nodes.control_measure);
    assert.equal(k.withStatedUntil, input.controls.filter((m) => m.statusHistory.some((e) => e.until)).length);
    assert.equal(k.withUndatedStatusEntry, input.controls.filter((m) => m.statusHistory.some((e) => e.date === null)).length);
    assert.ok(k.withStatedUntil <= k.total && k.withUndatedStatusEntry <= k.total);
  }
});

test("view: an as-of view is not a release and reports whether it is after the corpus cutoff", () => {
  assert.equal(published.view.kind, "current");
  assert.equal("notARelease" in published.view, false);
  const releasedOn = published.corpus!.releasedOn;
  const withCorpus = (asOf: string) => buildIntelligenceGraph(corpus(), { asOf, corpus: published.corpus });
  const after = withCorpus("2027-06-01").view;
  const before = withCorpus("2025-09-01").view;
  const on = withCorpus(releasedOn).view;
  assert.ok(after.kind === "source_evidence_as_of" && before.kind === "source_evidence_as_of" && on.kind === "source_evidence_as_of");
  assert.equal(after.notARelease, true);
  assert.equal(before.notARelease, true);
  assert.equal(after.afterCorpusCutoff, true);
  assert.equal(before.afterCorpusCutoff, false);
  assert.equal(on.afterCorpusCutoff, false);
  assert.match(after.releases, /data\/releases\//);
  const noCorpus = build(corpus(), "2025-09-01").view;
  assert.ok(noCorpus.kind === "source_evidence_as_of" && noCorpus.afterCorpusCutoff === null);
});

test("identity: redirects come from the lifecycle registry and a withdrawn id is not a node", () => {
  const registry = loadLifecycleRegistry();
  assert.deepEqual(published.identity.redirects, identityRedirects(registry));
  const interos = published.identity.redirects.find((r) => r.fromId === "src-interos-graphite-2023");
  assert.ok(interos);
  assert.equal(interos.kind, "withdrawn");
  assert.equal(interos.collection, "sources");
  assert.deepEqual(interos.toIds, []);
  assert.equal(interos.reviewStatus, "pending_maintainer");
  assert.equal(node(published, "source:src-interos-graphite-2023"), undefined);
  assert.equal(published.nodes.some((n) => n.id === "src-interos-graphite-2023"), false);
  // A different registry gives different redirects: they are read, not hard-coded.
  const empty: LifecycleRegistry = { schema: registry.schema, entries: [] };
  assert.deepEqual(buildIntelligenceGraph(corpus(), { registry: empty }).identity.redirects, []);
});

test("identity: two organizations sharing a name fail unless one name_disambiguation entry lists both", () => {
  const input = corpus();
  const proto = input.organizations[0];
  const mk = (id: string) => ({ ...structuredClone(proto), id, name: "Zeta Synthetic Holdings", aliases: [] });
  const a = mk("org-test-zeta-a");
  const b = mk("org-test-zeta-b");
  input.organizations = [...input.organizations, a, b];
  const none: LifecycleRegistry = { schema: "stratellar-lifecycle-registry/1", entries: [] };
  throwsIntegrity(() => buildIntelligenceGraph(input, { registry: none }), /organization name or alias "zeta synthetic holdings" names both org-test-zeta-a and org-test-zeta-b/);
  const entry = (ids: string[]): LifecycleRegistry => ({
    schema: "stratellar-lifecycle-registry/1",
    entries: [{ kind: "name_disambiguation", collection: "organizations", ids, review: { status: "pending_maintainer", basis: "maintainer_decision", preparedBy: "automated" } }],
  });
  assert.doesNotThrow(() => buildIntelligenceGraph(input, { registry: entry([a.id, b.id]) }));
  // An entry for a different pair does not excuse this one, and a third namesake needs its own listing.
  throwsIntegrity(() => buildIntelligenceGraph(input, { registry: entry([a.id, "org-other"]) }), /names both/);
  input.organizations = [...input.organizations, mk("org-test-zeta-c")];
  throwsIntegrity(() => buildIntelligenceGraph(input, { registry: entry([a.id, b.id]) }), /org-test-zeta-c/);
  assert.doesNotThrow(() => buildIntelligenceGraph(input, { registry: entry([a.id, b.id, "org-test-zeta-c"]) }));
});

test("digests: the envelope digest recomputes and covers every field", () => {
  assert.equal(envelopeDigestOf(published as unknown as Record<string, unknown>), published.envelopeDigest);
  assert.notEqual(envelopeDigestOf({ ...published, newField: true } as unknown as Record<string, unknown>), published.envelopeDigest);
  assert.notEqual(envelopeDigestOf({ ...published, coverage: { ...published.coverage, extra: 1 } } as unknown as Record<string, unknown>), published.envelopeDigest);
  assert.deepEqual(Object.keys(published).at(-1), "envelopeDigest");
});

test("digests: the slice digest covers a new top-level field; answers.integration is outside both digests", () => {
  const slice = JSON.parse(JSON.stringify(mpSlice)) as typeof mpSlice & Record<string, unknown>;
  assert.equal(sliceDigestOf(slice), slice.sliceDigest);
  assert.equal(answersDigestOf(slice), slice.answersDigest);
  assert.notEqual(sliceDigestOf({ ...slice, addedLater: { x: 1 } }), slice.sliceDigest, "a new field is covered automatically");
  assert.notEqual(sliceDigestOf({ ...slice, limitations: [...(slice.limitations as string[]), "x"] }), slice.sliceDigest);

  const integration = (slice.answers as Record<string, unknown>).integration;
  assert.ok(integration !== undefined, "the slice carries answers.integration");
  const changed = { ...slice, answers: { ...slice.answers, integration: { changed: true } } };
  assert.equal(sliceDigestOf(changed), slice.sliceDigest);
  assert.equal(answersDigestOf(changed), slice.answersDigest);

  const other = { ...slice, answers: { ...slice.answers, zzNewAnswer: 1 } };
  assert.notEqual(sliceDigestOf(other), slice.sliceDigest);
  assert.notEqual(answersDigestOf(other), slice.answersDigest);
});

test("digests: the consumer's recomputation equals the TypeScript digests for the MP Materials slice", () => {
  const slice = JSON.parse(JSON.stringify(mpSlice));
  assert.equal(recomputeSliceDigest(slice), sliceDigestOf(mpSlice));
  assert.equal(recomputeAnswersDigest(slice), answersDigestOf(mpSlice));
  assert.equal(recomputeSliceDigest(slice), slice.sliceDigest);
  assert.equal(recomputeAnswersDigest(slice), slice.answersDigest);
  const tampered = { ...slice, limitations: [...slice.limitations, "x"] };
  assert.notEqual(recomputeSliceDigest(tampered), slice.sliceDigest);
});

test("slice: a control reading reports the stated until and whether that end has passed (until inclusive)", () => {
  const read = (legalAsOf: string) => {
    const s = buildOrganizationSlice(published, loadPublishedGraphInputs(), MP, { capitalAsOf: published.corpus!.releasedOn, legalAsOf });
    const all = s.materialContext.materials.flatMap((m) => m.controls);
    return all.find((c) => c.control === "control_measure:ctl-cn-56-2025-customs-declaration")!;
  };
  const onEnd = read("2027-01-10");
  assert.deepEqual([onEnd.statusOnLegalCutoff, onEnd.statedUntil, onEnd.endPassed], ["suspended", "2027-01-10", false]);
  const after = read("2027-02-15");
  assert.deepEqual([after.statusOnLegalCutoff, after.statedUntil, after.endPassed], ["suspended", "2027-01-10", true]);
});
