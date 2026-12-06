/**
 * Organization slice of the intelligence graph: the published records around
 * one organization, with the edges between them and computed answers for the
 * four Phase I workflows. Internal: nothing here is routed publicly.
 *
 * The slice gathers records only along registry edges (provider, recipient,
 * sponsor, project, event, programme, finance links). A shared material is
 * never a path into the slice: controls that cover the same material are
 * listed apart in `materialContext`, labelled material-level.
 *
 * The slice never totals money. Amounts are copied as stated, one row at a
 * time; totals come only from totalCommitments in lib/capital-control.ts.
 */
import { BINDING_FINANCIAL_STATUSES, controlEndPassed, controlEntryOn, LISTED_NOT_SUMMED_ROLES } from "./capital-control";
import {
  financialStatusEntryOnWith,
  financialStatusEvidenceWith,
  legalStandingOf,
  nodeKey,
  sourcePublicDate,
  type GraphEdge,
  type GraphInputs,
  type GraphNode,
  type IntelligenceGraph,
} from "./intelligence-graph";
import { answersDigestOf, sliceDigestOf } from "./intelligence-digests";
import { recordDigest } from "./record-index";
import type { ControlMeasure, FinancialCommitment, Organization, Project, Source } from "./types";

export const ORGANIZATION_SLICE_SCHEMA = "stratellar-intelligence-graph-slice/0.2";

/** Statuses that settle a funding option. The taxonomy has no "exercised" status, so a payment, a withdrawal or a lapse is the recorded outcome. */
const OPTION_OUTCOMES: readonly string[] = ["partially_disbursed", "disbursed", "withdrawn", "lapsed"];
/** Statuses that record a payment: in full (disbursed) or in part (partially_disbursed). */
const PAYMENT_STATUSES: readonly string[] = ["partially_disbursed", "disbursed"];

const lex = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const uniqSorted = (xs: Iterable<string>) => [...new Set(xs)].sort(lex);

export type SliceOptions = {
  /** Date for financial statuses; defaults to the corpus release date. */
  capitalAsOf?: string;
  /** Date for control statuses; defaults to the corpus legal-status cutoff. */
  legalAsOf?: string;
};

export function buildOrganizationSlice(
  graph: IntelligenceGraph,
  input: GraphInputs,
  rootOrgId: string,
  options: SliceOptions = {},
) {
  if (graph.view.kind !== "current") throw new Error("slice: build from the current graph, not an as-of view");
  const capitalAsOf = options.capitalAsOf ?? graph.corpus?.releasedOn;
  const legalAsOf = options.legalAsOf ?? graph.corpus?.legalStatusAsOf;
  if (!capitalAsOf || !legalAsOf) throw new Error("slice: status dates are required when the graph has no corpus metadata");

  const orgs = new Map(input.organizations.map((o) => [o.id, o]));
  const root = orgs.get(rootOrgId);
  if (!root) throw new Error(`slice: unknown organization ${rootOrgId}`);
  const finances = new Map(input.finances.map((c) => [c.id, c]));
  const projectsById = new Map(input.projects.map((p) => [p.id, p]));
  const controlsById = new Map(input.controls.map((m) => [m.id, m]));
  const sourcesById = new Map(input.sources.map((s) => [s.id, s]));
  const source = (id: string): Source | undefined => sourcesById.get(id);

  // Family: the root and organizations with a recorded part_of path to it. established_by never counts.
  const family = new Set([rootOrgId]);
  for (let grew = true; grew; ) {
    grew = false;
    for (const o of input.organizations)
      if (!family.has(o.id) && o.parents.some((p) => p.relationship === "part_of" && family.has(p.organizationId))) {
        family.add(o.id);
        grew = true;
      }
  }

  const projects = input.projects.filter((p) => p.sponsorOrgIds.some((s) => family.has(s)));
  const projectIds = new Set(projects.map((p) => p.id));
  const rows = input.finances.filter(
    (c) =>
      c.providerOrgIds.some((o) => family.has(o)) ||
      c.recipientOrgIds.some((o) => family.has(o)) ||
      (c.projectId !== null && projectIds.has(c.projectId)) ||
      (c.associatedProjectIds ?? []).some((p) => projectIds.has(p)),
  );
  const rowIds = new Set(rows.map((c) => c.id));
  // Projects a row allocates to or is associated with that the family does not sponsor: shown as
  // context (node, sponsors, allocation and association edges) but never used to gather more rows.
  const contextProjects = uniqSorted(rows.flatMap((c) => [...(c.projectId ? [c.projectId] : []), ...(c.associatedProjectIds ?? [])]))
    .filter((id) => !projectIds.has(id))
    .map((id) => projectsById.get(id)!);
  // One hop up the finance links, so a row's parent authority is visible; siblings are counted, not shown.
  const parentRows = uniqSorted(rows.flatMap((c) => c.relationships.map((r) => r.commitmentId)).filter((id) => !rowIds.has(id)));
  const parentContext = parentRows.map((id) => {
    const children = input.finances.filter((c) => c.relationships.some((r) => r.commitmentId === id));
    return {
      commitmentId: id,
      linksShown: children.filter((c) => rowIds.has(c.id)).map((c) => c.id).sort(lex),
      otherRowsLinkedNotShown: children.filter((c) => !rowIds.has(c.id)).length,
    };
  });
  const designations = input.designations.filter((d) => projectIds.has(d.projectId));
  const milestones = input.milestones.filter((m) => projectIds.has(m.projectId));
  const eventIds = uniqSorted([...rows.map((c) => c.eventId), ...designations.map((d) => d.eventId)]);
  const eventSet = new Set(eventIds);
  const controls = input.controls.filter((m) => eventSet.has(m.eventId));
  const framing = input.framing.filter((f) => eventSet.has(f.eventId));
  const programmeIds = new Set([
    ...rows.flatMap((c) => (c.programmeId ? [c.programmeId] : [])),
    ...designations.map((d) => d.programmeId),
  ]);
  for (const g of input.programmes) if (programmeIds.has(g.id) && g.parentProgrammeId) programmeIds.add(g.parentProgrammeId);
  const programmes = input.programmes.filter((g) => programmeIds.has(g.id));
  const allRows = [...rows, ...parentRows.map((id) => finances.get(id)!)];

  const keys = new Set<string>();
  const addKeys = (type: Parameters<typeof nodeKey>[0], ids: Iterable<string>) => {
    for (const id of ids) keys.add(nodeKey(type, id));
  };
  addKeys("organization", family);
  addKeys("project", projectIds);
  addKeys("project", contextProjects.map((p) => p.id));
  addKeys("financial_commitment", allRows.map((c) => c.id));
  addKeys("project_designation", designations.map((d) => d.id));
  addKeys("project_milestone", milestones.map((m) => m.id));
  addKeys("event", eventIds);
  addKeys("control_measure", controls.map((m) => m.id));
  addKeys("framing_claim", framing.map((f) => f.id));
  addKeys("programme", programmes.map((g) => g.id));
  addKeys("organization", [
    ...allRows.flatMap((c) => [...c.providerOrgIds, ...c.recipientOrgIds]),
    ...projects.flatMap((p) => p.sponsorOrgIds),
    ...contextProjects.flatMap((p) => p.sponsorOrgIds),
    ...designations.flatMap((d) => d.holderOrgIds),
    ...programmes.flatMap((g) => g.administeringOrgIds),
  ]);
  // Reference nodes reached from the records above (never used to gather records).
  const refEdgeTypes = new Set(["finance_covers_material", "project_covers_material", "control_covers_material", "event_affects_material", "event_jurisdiction", "framing_stated_by"]);
  for (const e of graph.edges) if (refEdgeTypes.has(e.type) && keys.has(e.from)) keys.add(e.to);

  const edges = graph.edges.filter((e) => keys.has(e.from) && keys.has(e.to));
  for (const e of edges) for (const c of e.citations) keys.add(nodeKey("source", c.sourceId));
  const nodeByKey = new Map(graph.nodes.map((n) => [n.key, n]));
  const nodes = [...keys].sort(lex).map((k) => {
    const n = nodeByKey.get(k);
    if (!n) throw new Error(`slice: ${k} is not a node of the graph`);
    return n as GraphNode;
  });

  const records: Record<string, unknown> = {};
  const recordSources: Record<string, readonly { id: string }[]> = {
    event: input.events, framing_claim: input.framing, material: input.materials, jurisdiction: input.jurisdictions,
    source: input.sources, financial_commitment: input.finances, control_measure: input.controls,
    organization: input.organizations, project: input.projects, programme: input.programmes,
    project_designation: input.designations, project_milestone: input.milestones,
  };
  const lookup = new Map(Object.entries(recordSources).flatMap(([t, rs]) => rs.map((r): [string, { id: string }] => [`${t}:${r.id}`, r])));
  for (const n of nodes) {
    const r = lookup.get(n.key);
    if (!r || recordDigest(r) !== n.digest) throw new Error(`slice: ${n.key} does not match its graph digest`);
    records[n.key] = r;
  }

  const sliceKeys = new Set(nodes.map((n) => n.key));
  // One material scope for workflow A and materialContext: materials the root's own rows and the
  // projects in the slice name. Parent-context rows are outside it.
  const scopeKeys = new Set([
    ...rows.map((c) => nodeKey("financial_commitment", c.id)),
    ...[...projects, ...contextProjects].map((p) => nodeKey("project", p.id)),
  ]);
  const matContext = materialContext(edges, sliceKeys, scopeKeys, input, legalAsOf);
  const answers = {
    supplyChainExposure: supplyChainExposure(rootOrgId, edges, controlsById, legalAsOf, matContext),
    investmentStage: investmentStage(allRows, rowIds, capitalAsOf, source),
    opportunity: opportunity(projects, contextProjects, rows, designations.map((d) => d.projectId), milestones.map((m) => m.projectId)),
    integration: {
      nodeKeyRule: graph.identity.nodeKey,
      edgeIdRule: graph.identity.edgeId,
      corpus: graph.corpus,
      graphDigest: graph.graphDigest,
      howToSync:
        "Store the slice. On the next build compare sliceDigest, which covers every field of the slice except sliceDigest itself and answers.integration: nodes, edges, records, both clocks, gaps, limitations and every computed answer. If it changed, compare node digests (each equals the record's /api/v1/record-index sha256) and edge fingerprints by key, then answersDigest, which covers the clocks, parentContext, materialContext, gaps and every answer except answers.integration. A changed answersDigest with unchanged node digests and edge fingerprints means a status or gap reading changed, for example on a new clock date, or that parentContext or materialContext changed: they list records outside the slice's nodes. Recompute both digests from the stored slice before trusting them (lib/intelligence-digests.ts; docs/engineering/graph/consumer.mjs does so in plain JavaScript). An absent key is no longer served; the slice does not say why, and a change may be a correction or a real-world development.",
    },
  };

  const gaps = sliceGaps({ root, family, rows, projects, contextProjects, milestones, designations, framing, input, eventIds, capitalAsOf, edges, orgs, projectsById, finances, source });

  const body = {
    schema: ORGANIZATION_SLICE_SCHEMA,
    internal: true as const,
    root: nodeKey("organization", rootOrgId),
    clocks: {
      capitalAsOf,
      legalAsOf,
      rule: "Financial statuses are read on the corpus release date and control statuses on the legal-status cutoff, as the public API does. An undated financial-status entry is counted from its evidence boundary (statusBasis); that is when the corpus can show it, not a stated effective date.",
    },
    gatheredBy:
      "Provider, recipient and sponsor links from the root organization and organizations with a recorded part_of path to it; then each row's event, programme and project (projects the family does not sponsor appear as context, with their sponsors, but gather nothing further); designations and milestones of the projects the family sponsors; and one hop up each finance link. A parent-context row is shown with its provider and recipient organizations only: its event and programme are not gathered, so the parent's own controls and framing do not enter the slice. Shared materials never gather records.",
    family: [...family].sort(lex).map((id) => nodeKey("organization", id)),
    parentContext,
    counts: { nodes: nodes.length, edges: edges.length },
    nodes,
    edges,
    records,
    materialContext: matContext,
    answers,
    gaps,
    limitations: [
      "Registry links carry field-group evidence. When a list names several organizations, the cited sources support the list, not necessarily each name.",
      "Edges have no validity window; the record states none.",
      "The slice reflects the current corpus. The as-of view (buildIntelligenceGraph with asOf) is a source-evidence view, not what Stratellar had published on that date.",
      "Records are served as the public list endpoints serve them; the slice adds no unpublished field.",
    ],
  };
  // Digest rules: lib/intelligence-digests.ts. Both cover everything in the slice except the
  // fields the rule names, so a field added later is covered without a code change here.
  const answersDigest = answersDigestOf(body);
  const withAnswers = { ...body, answersDigest };
  return { ...withAnswers, sliceDigest: sliceDigestOf(withAnswers) };
}

export type OrganizationSlice = ReturnType<typeof buildOrganizationSlice>;

// --- Workflow A: exposure ----------------------------------------------------------------

/** Walk slice edges from the root without passing through a material, jurisdiction or source node. */
function entityReach(rootKey: string, edges: readonly GraphEdge[]) {
  const blocked = (k: string) => k.startsWith("material:") || k.startsWith("jurisdiction:") || k.startsWith("source:");
  const adj = new Map<string, string[]>();
  for (const e of edges) {
    if (blocked(e.from) || blocked(e.to)) continue;
    adj.set(e.from, [...(adj.get(e.from) ?? []), e.to]);
    adj.set(e.to, [...(adj.get(e.to) ?? []), e.from]);
  }
  const seen = new Set([rootKey]);
  const queue = [rootKey];
  while (queue.length)
    for (const n of adj.get(queue.shift()!) ?? [])
      if (!seen.has(n)) {
        seen.add(n);
        queue.push(n);
      }
  return seen;
}

function supplyChainExposure(
  rootOrgId: string,
  edges: readonly GraphEdge[],
  controls: Map<string, ControlMeasure>,
  legalAsOf: string,
  matContext: ReturnType<typeof materialContext>,
) {
  const reach = entityReach(nodeKey("organization", rootOrgId), edges);
  const entityControls = [...reach].filter((k) => k.startsWith("control_measure:")).sort(lex);
  const materialLevel = uniqSorted(matContext.materials.flatMap((m) => m.controls.map((c) => c.control)));
  return {
    question: "Which recorded controls reach this organization, and through what?",
    controlsReachedThroughRecordedLinks: entityControls.map((k) => {
      const m = controls.get(k.slice("control_measure:".length))!;
      return {
        control: k,
        reachedThrough: `event_control from ${nodeKey("event", m.eventId)}`,
        measureType: m.measureType,
        targetScopes: m.targetScopes,
        targetEntitiesAsStated: m.targetEntities,
        targetEndUsersAsStated: m.targetEndUsersAsStated,
        ...controlReading(m, legalAsOf),
      };
    }),
    controlsSharingATrackedMaterialOnly: materialLevel.length,
    answer:
      entityControls.length === 0
        ? `No recorded control clause links to this organization, its projects or its financing rows. ${materialLevel.length} clauses cover a material that the organization's own rows or the slice's projects name; that is material-level coverage, listed in materialContext, and does not establish company, project or transaction exposure.`
        : `${entityControls.length} control clauses are operative limbs of an instrument that also records this organization's financing; read each clause's own stated targets for whom it binds. ${materialLevel.length} further clauses only cover a material that the organization's own rows or the slice's projects name; they are listed apart in materialContext as material-level coverage.`,
    doesNotEstablish:
      "Shipment, licence or transaction exposure, or that a clause binds a party its own targets do not name. Stated targets are free text and are not resolved to organization records; a shared material establishes nothing about the organization.",
  };
}

/**
 * A clause's status on the legal clock, read with the public API's rule. The selected entry's stated
 * `until` is reported, and `endPassed` is true only when that end is earlier than the date (`until`
 * is inclusive) and nothing later is recorded. A passed end records no operative status; it is not
 * a renewal or an expiry.
 */
function controlReading(m: ControlMeasure, legalAsOf: string) {
  const entry = controlEntryOn(m, legalAsOf);
  return { statusOnLegalCutoff: entry?.status ?? null, statedUntil: entry?.until ?? null, endPassed: controlEndPassed(m, legalAsOf) };
}

function materialContext(edges: readonly GraphEdge[], sliceKeys: Set<string>, scopeKeys: Set<string>, input: GraphInputs, legalAsOf: string) {
  const materialEdges = edges.filter((e) => (e.type === "finance_covers_material" || e.type === "project_covers_material") && scopeKeys.has(e.from));
  const byMaterial = new Map<string, string[]>();
  for (const e of materialEdges) byMaterial.set(e.to, [...(byMaterial.get(e.to) ?? []), e.id]);
  return {
    relation: "shares_tracked_material_only" as const,
    scope: "Materials named by the root organization's own rows and by the slice's projects; parent-context rows are outside the scope.",
    entityExposure: "not_established" as const,
    statusClock: legalAsOf,
    materials: [...byMaterial.keys()].sort(lex).map((materialKey) => {
      const materialId = materialKey.slice("material:".length);
      const clauses = input.controls
        .filter((m) => !sliceKeys.has(nodeKey("control_measure", m.id)) && m.materialIds.includes(materialId))
        .sort((a, b) => lex(a.id, b.id));
      return {
        material: materialKey,
        reachedBy: byMaterial.get(materialKey)!.sort(lex),
        controls: clauses.map((m) => ({
          control: nodeKey("control_measure", m.id),
          pathEdge: `control_covers_material|${nodeKey("control_measure", m.id)}|${materialKey}`,
          ...controlReading(m, legalAsOf),
        })),
      };
    }),
  };
}

// --- Workflow B: investment stage ---------------------------------------------------------------

function investmentStage(allRows: readonly FinancialCommitment[], inSlice: Set<string>, capitalAsOf: string, source: (id: string) => Source | undefined) {
  return {
    question: "At what stage is each financing row, on the record's own dates?",
    totals: "none: amounts are listed per row as stated and never added here. Use totalCommitments (capital-intelligence summary) for counted totals.",
    rows: [...allRows].sort((a, b) => lex(a.id, b.id)).map((c) => {
      const entry = financialStatusEntryOnWith(c, capitalAsOf, source);
      const evidence = entry ? financialStatusEvidenceWith(c, entry, source) : null;
      const latest = c.financialStatusHistory[c.financialStatusHistory.length - 1];
      return {
        commitment: nodeKey("financial_commitment", c.id),
        role: inSlice.has(c.id) ? ("row" as const) : ("parent_context" as const),
        instrument: c.instrument,
        valueRole: c.valueRole,
        capitalSource: c.capitalSource,
        amount: c.amount ? { value: c.amount.value, currency: c.amount.currency, qualifier: c.amount.qualifier, amountAsStated: c.amount.amountAsStated } : null,
        listedNotSummed: (LISTED_NOT_SUMMED_ROLES as readonly string[]).includes(c.valueRole),
        statusOn: entry?.status ?? null,
        statusBasis: evidence ? { date: evidence.date, basis: evidence.basis } : null,
        legalStandingOn: legalStandingOf(entry?.status ?? null),
        binding: entry ? (BINDING_FINANCIAL_STATUSES as readonly string[]).includes(entry.status) : false,
        paymentRecorded: c.financialStatusHistory.some((e) => PAYMENT_STATUSES.includes(e.status)),
        fullDisbursementRecorded: c.financialStatusHistory.some((e) => e.status === "disbursed"),
        unsplitAcrossProjects: (c.associatedProjectIds ?? []).length,
        latestEntryUndated: latest?.date === null,
        optionEndNotRecorded: c.valueRole === "funding_option" && !c.financialStatusHistory.some((e) => OPTION_OUTCOMES.includes(e.status)),
        history: c.financialStatusHistory.map((e) => ({ status: e.status, date: e.date, sourceId: e.sourceId })),
      };
    }),
    readAs:
      "Decided, contracted and disbursed are different facts. paymentRecorded is true when the history has a disbursed or partially_disbursed entry; partially_disbursed records some payment, not full payment (fullDisbursementRecorded). A row with neither has no recorded payment. unsplitAcrossProjects > 0 means one amount supports that many projects and no project's share is stated. A funding option is not backing; a lapsed or withdrawn row backs nothing.",
  };
}

// --- Workflow C: opportunity ---------------------------------------------------------------------

function opportunity(
  projects: readonly Project[],
  contextProjects: readonly Project[],
  rows: readonly FinancialCommitment[],
  designated: string[],
  milestoned: string[],
) {
  const sponsored = new Set(projects.map((p) => p.id));
  return {
    question: "Which projects carry recorded commercial terms, recognition or reviewed execution evidence?",
    projects: [...projects, ...contextProjects].sort((a, b) => lex(a.id, b.id)).map((p) => ({
      project: nodeKey("project", p.id),
      reachedThrough: sponsored.has(p.id) ? ("sponsorship" as const) : ("financing" as const),
      stages: p.stages,
      allocatedRows: rows.filter((c) => c.projectId === p.id).map((c) => nodeKey("financial_commitment", c.id)).sort(lex),
      associatedUnsplitRows: rows.filter((c) => (c.associatedProjectIds ?? []).includes(p.id)).map((c) => nodeKey("financial_commitment", c.id)).sort(lex),
      offtakeRows: rows.filter((c) => c.projectId === p.id && c.instrument === "offtake").map((c) => nodeKey("financial_commitment", c.id)).sort(lex),
      // Designations and milestones are gathered for sponsored projects only; null means not gathered, not none.
      designations: sponsored.has(p.id) ? designated.filter((id) => id === p.id).length : null,
      reviewedMilestones: sponsored.has(p.id) ? milestoned.filter((id) => id === p.id).length : null,
    })),
    readAs:
      "An offtake row records a buyer's stated commitment, not output or spare supply. Capacity figures in a source are a sponsor's plan, not available supply. An announcement is not a purchasing mandate. Without reviewed milestones the graph holds no execution evidence for a project.",
  };
}

// --- Gaps -----------------------------------------------------------------------------------------

function sliceGaps(x: {
  root: Organization;
  family: Set<string>;
  rows: readonly FinancialCommitment[];
  projects: readonly Project[];
  contextProjects: readonly Project[];
  milestones: readonly { projectId: string }[];
  designations: readonly { projectId: string }[];
  framing: readonly { id: string; sourceId: string }[];
  input: GraphInputs;
  eventIds: string[];
  capitalAsOf: string;
  edges: readonly GraphEdge[];
  orgs: Map<string, Organization>;
  projectsById: Map<string, Project>;
  finances: Map<string, FinancialCommitment>;
  source: (id: string) => Source | undefined;
}) {
  const sources = new Map(x.input.sources.map((s) => [s.id, s]));
  const outside = uniqSorted([
    ...x.rows.flatMap((c) => c.recipientOrgIds),
    ...x.projects.flatMap((p) => p.sponsorOrgIds),
  ]).filter((o) => !x.family.has(o));
  const cited = uniqSorted(x.edges.flatMap((e) => e.citations.map((c) => c.sourceId)));
  // The latest public date among cited sources, with its basis: a source without a publication date
  // counts from its access date and says so. Ties go to the last source id, so the choice is stable.
  const latestOf = (ids: string[]) =>
    ids
      .map((id) => ({ sourceId: id, ...sourcePublicDate(sources.get(id)!) }))
      .sort((a, b) => lex(a.date, b.date) || lex(a.sourceId, b.sourceId))
      .pop() ?? null;
  const latest = latestOf(cited);
  const ownCited = uniqSorted([
    ...[...x.family].flatMap((o) => (x.orgs.get(o)?.evidence ?? []).map((e) => e.sourceId)),
    ...x.rows.flatMap((c) => [
      ...c.evidence, ...c.financialStatusHistory, ...c.implementationStatusHistory, ...c.terms, ...c.outcomes, ...c.relationships,
      ...(c.financialAmountHistory ?? []),
    ].map((e) => e.sourceId)),
    ...x.projects.flatMap((p) => p.evidence.map((e) => e.sourceId)),
  ]);
  const ownLatest = latestOf(ownCited);
  return {
    organizationsWithoutRecordedParent: uniqSorted(outside.filter((o) => !x.orgs.get(o)?.parents.length)).map((o) => ({
      organization: nodeKey("organization", o),
      note: `No part_of link to ${x.root.id} is recorded; the slice does not treat it as a subsidiary or roll its rows up.`,
    })),
    projectsWithoutReviewedMilestones: x.projects.filter((p) => !x.milestones.some((m) => m.projectId === p.id)).map((p) => nodeKey("project", p.id)).sort(lex),
    projectsReachedOnlyThroughFinancing: x.contextProjects.map((p) => ({
      project: nodeKey("project", p.id),
      note: "A row in the slice allocates to or is associated with this project, but the family is not a recorded sponsor. Its designations and milestones are not gathered.",
    })),
    projectsWithoutDesignations: x.projects.filter((p) => !x.designations.some((d) => d.projectId === p.id)).map((p) => nodeKey("project", p.id)).sort(lex),
    undatedStatusEntries: x.rows.flatMap((c) =>
      c.financialStatusHistory.filter((e) => e.date === null).map((e) => ({ commitment: nodeKey("financial_commitment", c.id), status: e.status, sourceId: e.sourceId, evidenceBoundary: financialStatusEvidenceWith(c, e, x.source) })),
    ),
    rowsWithoutStatedAmount: x.rows.filter((c) => !c.amount).map((c) => nodeKey("financial_commitment", c.id)).sort(lex),
    fundingOptionsWithoutRecordedOutcome: x.rows
      .filter((c) => c.valueRole === "funding_option" && !c.financialStatusHistory.some((e) => OPTION_OUTCOMES.includes(e.status)))
      .map((c) => nodeKey("financial_commitment", c.id)),
    legacyImplementationStatusRows: x.rows.filter((c) => c.implementationStatusHistory.length > 0).map((c) => nodeKey("financial_commitment", c.id)).sort(lex),
    eventsNotVerified: x.input.events.filter((e) => x.eventIds.includes(e.id) && e.verificationStatus !== "verified").map((e) => nodeKey("event", e.id)),
    eventsWithoutRecordedVerificationDate: x.input.events
      .filter((e) => x.eventIds.includes(e.id) && e.verificationStatus === "verified" && !e.lifecycle.verifiedAt)
      .map((e) => ({ event: nodeKey("event", e.id), note: "Verified, but the record gives no verification date." })),
    framingSourceConfidence: x.framing.map((f) => ({ framing: nodeKey("framing_claim", f.id), sourceId: f.sourceId, confidence: sources.get(f.sourceId)?.confidence ?? null })),
    /** Latest public source date cited anywhere in the slice, including control clauses and material context: `{ date, basis, sourceId }`. */
    latestCitedSourceDate: latest,
    /** The same, for the sources cited by the organization family's own records: the organizations, their financing rows and their projects. */
    latestOwnRecordSourceDate: ownLatest,
  };
}
