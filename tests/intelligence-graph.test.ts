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
import { exposure, investmentStage, opportunities, syncPlan } from "../docs/engineering/graph/consumer.mjs";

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
  assert.ok(mpSlice.gaps.latestOwnRecordSourceDate! <= mpSlice.gaps.latestCitedSourceDate!);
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
  assert.deepEqual(syncPlan(mpSlice, mpSlice), { unchanged: true, added: [], removed: [], changed: [] });
  const edited = structuredClone(mpSlice);
  edited.sliceDigest = "x";
  edited.nodes[0] = { ...edited.nodes[0], digest: "changed" };
  assert.deepEqual(syncPlan(mpSlice, edited).changed, [mpSlice.nodes[0].key]);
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

test("review: an undated control entry is counted from its source's public date", () => {
  const g = build(corpus(), "2025-10-20");
  const clause = node(g, "control_measure:ctl-cn-ree-2025-10-prohibited-end-uses");
  const input = loadPublishedGraphInputs();
  const m = input.controls.find((c) => c.id === "ctl-cn-ree-2025-10-prohibited-end-uses")!;
  // The first entry is undated; its source (MOFCOM No. 61) was published 2025-10-09.
  assert.equal(m.statusHistory[0].date, null);
  assert.equal(clause?.controlStatus?.recordSaysOn, "not_stated");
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
