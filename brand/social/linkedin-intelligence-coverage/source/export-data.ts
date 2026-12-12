/**
 * Derives every number and every mark in the LinkedIn intelligence-coverage visual
 * from the published intelligence graph and the published seed inputs.
 *
 *   npx tsx brand/social/linkedin-intelligence-coverage/source/export-data.ts <commit-sha>
 *
 * Writes two files beside this script:
 *   evidence.json      the figures the copy and captions cite (small, reviewable, committed)
 *   .render/data.json  the compact node, edge and citation lists the drawings are built from
 *
 * Nothing here totals money, converts currency or reads an amount. Counts are counts of
 * records; material counts are "records tagged with" a material and overlap by design.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildPublishedIntelligenceGraph, loadPublishedGraphInputs } from "../../../../lib/intelligence-graph-data";

const here = dirname(fileURLToPath(import.meta.url));
const commit = process.argv[2] ?? "not-recorded";

const graph = buildPublishedIntelligenceGraph();
const inputs = loadPublishedGraphInputs();

const tally = <T>(arr: readonly T[], fn: (x: T) => string | readonly string[]) => {
  const m: Record<string, number> = {};
  for (const x of arr) {
    const v = fn(x);
    for (const k of typeof v === "string" ? [v] : v) m[k] = (m[k] ?? 0) + 1;
  }
  return Object.fromEntries(Object.entries(m).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])));
};

// ---- graph-level facts -------------------------------------------------------------------
const citations = graph.edges.flatMap((e) => e.citations.map((c) => c.sourceId));
const recordNodes = graph.nodes.filter((n) => n.type !== "source");

// Connected components over records, using only edges whose evidence class is an
// evidenced relationship (structural references through shared materials or jurisdictions
// are left out, because a shared tag does not establish a link).
function components(edgeFilter: (e: (typeof graph.edges)[number]) => boolean, nodeFilter: (key: string) => boolean) {
  const adj = new Map<string, string[]>();
  for (const n of graph.nodes) if (nodeFilter(n.key)) adj.set(n.key, []);
  for (const e of graph.edges) {
    if (!edgeFilter(e) || !adj.has(e.from) || !adj.has(e.to)) continue;
    adj.get(e.from)!.push(e.to);
    adj.get(e.to)!.push(e.from);
  }
  const seen = new Set<string>();
  const sizes: number[] = [];
  for (const k of adj.keys()) {
    if (seen.has(k)) continue;
    let size = 0;
    const stack = [k];
    seen.add(k);
    while (stack.length) {
      const x = stack.pop()!;
      size++;
      for (const y of adj.get(x)!) {
        if (seen.has(y)) continue;
        seen.add(y);
        stack.push(y);
      }
    }
    sizes.push(size);
  }
  return sizes.sort((a, b) => b - a);
}
const notSource = (k: string) => !k.startsWith("source:");
const notHub = (k: string) => notSource(k) && !k.startsWith("material:") && !k.startsWith("jurisdiction:");
const compAll = components(() => true, notSource);
const compEvidenced = components((e) => e.evidenceClass === "evidenced_relationship", notSource);
const compEvidencedNoHubs = components((e) => e.evidenceClass === "evidenced_relationship", notHub);

// Distinct (source, record) pairs: a source evidences a record when it is cited on an edge
// that ends at that record.
const sourceRecordPairs = new Set<string>();
for (const e of graph.edges)
  for (const c of e.citations) for (const k of [e.from, e.to]) sourceRecordPairs.add(`source:${c.sourceId}|${k}`);

// ---- seed-level facts --------------------------------------------------------------------
const S = inputs.sources;
const P = inputs.projects;
const materials = inputs.materials.map((m) => ({ id: m.id, name: m.nameEn, grouping: (m as { grouping?: string }).grouping ?? null }));
const perMaterial = Object.fromEntries(
  materials.map((m) => [m.id, { name: m.name, events: 0, controls: 0, commitments: 0, projects: 0, designations: 0 }]),
);
const bump = (ids: readonly string[] | undefined, field: "events" | "controls" | "commitments" | "projects" | "designations") => {
  for (const id of ids ?? []) if (perMaterial[id]) perMaterial[id][field]++;
};
for (const e of inputs.events) bump(e.affectedMaterialIds, "events");
for (const c of inputs.controls) bump(c.materialIds, "controls");
for (const f of inputs.finances) bump(f.materialIds, "commitments");
for (const p of P) bump(p.materialIds, "projects");
for (const d of inputs.designations) bump(d.materialIds, "designations");

const projectCountries = tally(P, (p) => [...new Set((p.locations ?? []).map((l) => (l as { countryCode?: string }).countryCode ?? "").filter(Boolean))]);
const projectsWithACountry = P.filter((p) => (p.locations ?? []).some((l) => (l as { countryCode?: string }).countryCode)).length;

const evidence = {
  $comment:
    "Every figure in the LinkedIn intelligence-coverage visual and its copy, derived by export-data.ts from the published graph and seed. Material counts are records tagged with a material and overlap; never sum them. No money is read or totalled.",
  commit,
  graph: {
    schema: graph.schema,
    corpusDigest: graph.corpus?.corpusDigest ?? null,
    corpusVersion: graph.corpus?.version ?? null,
    corpusReleasedOn: graph.corpus?.releasedOn ?? null,
    legalStatusAsOf: graph.corpus?.legalStatusAsOf ?? null,
    graphDigest: graph.graphDigest,
    nodes: graph.nodes.length,
    nodesByType: graph.counts.nodes,
    records: recordNodes.length,
    edges: graph.edges.length,
    relationshipTypes: Object.keys(graph.counts.edges).length,
    edgesByEvidenceClass: tally(graph.edges, (e) => e.evidenceClass),
    edgesByAttestation: tally(graph.edges, (e) => e.attestation),
    edgesWithoutCitation: graph.edges.filter((e) => e.citations.length === 0).length,
    edgesCausalEffectNotAsserted: graph.edges.filter((e) => e.causalEffect === "not_asserted").length,
    citations: citations.length,
    sourcesCitedByEdges: new Set(citations).size,
    distinctSourceRecordPairs: sourceRecordPairs.size,
    components: {
      allEdgesExcludingSources: { count: compAll.length, largest: compAll[0], records: recordNodes.length },
      evidencedOnlyExcludingSources: { count: compEvidenced.length, largest: compEvidenced[0], top: compEvidenced.slice(0, 6) },
      evidencedOnlyExcludingSourcesMaterialsJurisdictions: {
        count: compEvidencedNoHubs.length,
        largest: compEvidencedNoHubs[0],
        top: compEvidencedNoHubs.slice(0, 8),
        singletons: compEvidencedNoHubs.filter((s) => s === 1).length,
      },
    },
    firstEvidenced: {
      dated: graph.nodes.filter((n) => n.firstEvidenced).length,
      byBasis: tally(graph.nodes.filter((n) => n.firstEvidenced), (n) => n.firstEvidenced!.basis),
      range: (() => {
        const d = graph.nodes.flatMap((n) => (n.firstEvidenced ? [n.firstEvidenced.date] : [])).sort();
        return [d[0], d.at(-1)];
      })(),
    },
  },
  sources: {
    count: S.length,
    publishers: new Set(S.map((s) => s.publisher)).size,
    byLanguage: tally(S, (s) => s.language),
    bySourceType: tally(S, (s) => s.sourceType),
    byConfidence: tally(S, (s) => s.confidence),
  },
  events: {
    count: inputs.events.length,
    byJurisdiction: tally(inputs.events, (e) => e.jurisdiction),
    jurisdictions: new Set(inputs.events.map((e) => e.jurisdiction)).size,
    byYear: tally(inputs.events, (e) => e.date.slice(0, 4)),
  },
  framing: { count: inputs.framing.length, byActor: tally(inputs.framing, (f) => f.actor) },
  controls: { count: inputs.controls.length },
  commitments: { count: inputs.finances.length, providerJurisdictions: tally(inputs.finances, (f) => f.providerJurisdiction ?? "not_stated") },
  organizations: { count: inputs.organizations.length },
  projects: { count: P.length, withARecordedCountry: projectsWithACountry, locationCountries: Object.keys(projectCountries).length, byCountry: projectCountries },
  programmes: { count: inputs.programmes.length },
  designations: { count: inputs.designations.length, byProgramme: tally(inputs.designations, (d) => d.programmeId) },
  milestones: {
    count: inputs.milestones.length,
    projects: new Set(inputs.milestones.map((m) => m.projectId)).size,
    byKind: tally(inputs.milestones, (m) => m.kind),
    dated: inputs.milestones.filter((m) => m.occurredOn).length,
  },
  materials: { count: materials.length, recordsTagged: perMaterial },
};

// ---- compact drawing data ----------------------------------------------------------------
const index = new Map(graph.nodes.map((n, i) => [n.key, i]));
const sourceById = new Map(S.map((s) => [s.id, s]));
const data = {
  nodes: graph.nodes.map((n) => {
    const s = n.type === "source" ? sourceById.get(n.id) : undefined;
    return {
      k: n.key,
      t: n.type,
      d: n.firstEvidenced?.date ?? null,
      b: n.firstEvidenced?.basis ?? null,
      ...(s ? { lang: s.language, st: s.sourceType, pub: s.publisher } : {}),
    };
  }),
  edges: graph.edges.map((e) => ({
    f: index.get(e.from)!,
    t: index.get(e.to)!,
    ty: e.type,
    ec: e.evidenceClass,
    c: e.citations.map((c) => index.get(`source:${c.sourceId}`) ?? -1),
  })),
  materials: materials.map((m) => ({ ...m, ...perMaterial[m.id] })),
};

mkdirSync(join(here, ".render"), { recursive: true });
writeFileSync(join(here, "evidence.json"), JSON.stringify(evidence, null, 2) + "\n");
writeFileSync(join(here, ".render", "data.json"), JSON.stringify(data));
console.log(
  `evidence.json: ${evidence.graph.nodes} nodes, ${evidence.graph.edges} edges, ${evidence.graph.citations} citations; corpus ${String(evidence.graph.corpusDigest).slice(0, 12)}; graph ${evidence.graph.graphDigest.slice(0, 12)}`,
);
