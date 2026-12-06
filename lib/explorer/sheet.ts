/**
 * Intelligence Explorer: the trail sheet and the worked examples.
 *
 * A trail sheet restates a trail as something a colleague can check: each step with the served meaning of its
 * relationship type, what that type does not mean, the sources cited for it and the date that evidence became
 * public, followed by the release the trail was read on. Every sentence about a relationship is the served
 * text; nothing here interprets a step.
 */
import { formatDate } from "@/lib/format";
import type { Source } from "@/lib/types";
import {
  ATTESTATION_LABELS,
  EVIDENCE_CLASS_LABELS,
  GRANULARITY_LABELS,
  humanize,
  isContextType,
  nodeTypeLabel,
  relationshipPhrase,
  startTrail,
  stepTrail,
  trailCountLine,
  trailCounts,
  typeOfKey,
  type GraphEdge,
  type GraphIndex,
  type Trail,
} from "./graph";
import type { Bundle } from "./load";
import { summarize } from "./describe";

export type CitationView = {
  sourceId: string;
  title: string;
  publisher: string | null;
  url: string | null;
  published: string | null;
  accessed: string | null;
  locator: string | null;
};

export type EdgeView = {
  edge: GraphEdge;
  fromTitle: string;
  toTitle: string;
  phrase: string;
  classLabel: string;
  classRule: string;
  attestation: string;
  attestationRule: string;
  granularity: string;
  granularityRule: string;
  meaning: string;
  doesNotMean: string;
  moneyAllocation: string | null;
  boundary: string | null;
  boundaryRule: string;
  citations: CitationView[];
};

export function citationViews(b: Bundle, edge: GraphEdge): CitationView[] {
  return edge.citations.map((c) => {
    const s = b.records.get(`source:${c.sourceId}`) as Source | undefined;
    return {
      sourceId: c.sourceId,
      title: s?.title ?? c.sourceId,
      publisher: s?.publisher ?? null,
      url: s?.url ?? null,
      published: c.sourcePublishedOn,
      accessed: c.sourceAccessedOn,
      locator: c.locator,
    };
  });
}

export function edgeView(b: Bundle, edge: GraphEdge): EdgeView {
  const def = b.index.types.get(edge.type);
  const rules = b.index.doc.rules;
  const money = edge.moneyAllocation && edge.moneyAllocation !== "not_applicable" ? humanize(edge.moneyAllocation) : null;
  return {
    edge,
    fromTitle: summarize(b, edge.from).title,
    toTitle: summarize(b, edge.to).title,
    phrase: relationshipPhrase(edge.type, "out"),
    classLabel: EVIDENCE_CLASS_LABELS[edge.evidenceClass] ?? humanize(edge.evidenceClass),
    classRule: rules.evidenceClasses?.[edge.evidenceClass] ?? "",
    attestation: ATTESTATION_LABELS[edge.attestation] ?? humanize(edge.attestation),
    attestationRule: rules.attestations?.[edge.attestation] ?? "",
    granularity: GRANULARITY_LABELS[edge.granularity] ?? humanize(edge.granularity),
    granularityRule: rules.granularities?.[edge.granularity] ?? "",
    meaning: def?.meaning ?? "",
    doesNotMean: def?.doesNotMean ?? "",
    moneyAllocation: money,
    boundary: edge.evidenceBoundary?.date ?? null,
    boundaryRule: rules.edgeFields?.evidenceBoundary ?? "",
    citations: citationViews(b, edge),
  };
}

export type SheetStep = { n: number; fromKey: string; toKey: string; direction: "out" | "in"; phrase: string; view: EdgeView };

export function sheetSteps(b: Bundle, trail: Trail): SheetStep[] {
  const steps: SheetStep[] = [];
  trail.hops.forEach((id, i) => {
    const edge = b.index.edges.get(id);
    if (!edge) return;
    const direction = edge.from === trail.keys[i] ? "out" : "in";
    steps.push({ n: i + 1, fromKey: trail.keys[i], toKey: trail.keys[i + 1], direction, phrase: relationshipPhrase(edge.type, direction), view: edgeView(b, edge) });
  });
  return steps;
}

/** What any trail does and does not establish. Fixed wording, shown on every sheet. */
export const TRAIL_LIMITS: readonly string[] = [
  "Each step is one recorded link between two records. The trail is the order the records were read in.",
  "A trail does not establish a relationship between its first and last records, and it asserts no cause.",
  "An evidence date is when the cited evidence became public. It is not when a relationship began, and no validity period is stated.",
  "A link that is absent from the corpus is not evidence that no relationship exists. Coverage is selective.",
  "Amounts, legal status and milestone dates are read from each record. Follow the record link to check them.",
];

export function releaseLines(b: Bundle): string[] {
  const { corpus, graph } = b.index.doc;
  return [
    `Corpus ${corpus.version}, released ${formatDate(corpus.releasedOn)}. Legal status through ${formatDate(corpus.legalStatusAsOf)}.`,
    `Corpus digest ${corpus.corpusDigest}`,
    `Graph digest ${graph.graphDigest}`,
  ];
}

/** The sheet as plain text, for pasting into a memo or a ticket. */
export function sheetText(b: Bundle, trail: Trail, url: string): string {
  const out: string[] = [];
  const t = (k: string) => summarize(b, k).title;
  out.push("Stratellar Intelligence Atlas: trail sheet", "");
  out.push(`Starts at: ${t(trail.keys[0])} (${nodeTypeLabel(typeOfKey(trail.keys[0]))}, ${trail.keys[0]})`);
  if (trail.via) out.push(`Found through the context record ${t(trail.via)}. That is not a step.`);
  out.push(trailCountLine(trailCounts(b.index, trail)), "");
  for (const s of sheetSteps(b, trail)) {
    out.push(`${s.n}. ${t(s.fromKey)}`, `   ${s.phrase}: ${t(s.toKey)} (${nodeTypeLabel(typeOfKey(s.toKey))}, ${s.toKey})`);
    out.push(`   ${s.view.classLabel} relationship. ${s.view.attestation}. ${s.view.granularity}.`);
    if (s.view.meaning) out.push(`   Means: ${s.view.meaning}`);
    if (s.view.doesNotMean) out.push(`   Does not mean: ${s.view.doesNotMean}`);
    if (s.view.boundary) out.push(`   Evidence public from ${formatDate(s.view.boundary)}.`);
    for (const c of s.view.citations) {
      const dates = [c.published ? `published ${formatDate(c.published)}` : "publication date not stated", c.accessed ? `accessed ${formatDate(c.accessed)}` : ""].filter(Boolean).join(", ");
      out.push(`   Source: ${c.title}${c.publisher ? `, ${c.publisher}` : ""} (${dates})${c.locator ? `, ${c.locator}` : ""}${c.url ? ` ${c.url}` : ""}`);
    }
    out.push("");
  }
  out.push("Reading this trail", ...TRAIL_LIMITS.map((l) => `- ${l}`), "");
  out.push(...releaseLines(b), "");
  out.push(`Link: ${url}`, `${b.index.doc.license.name}. ${b.index.doc.license.statement}`);
  return out.join("\n");
}

/* ------------------------------------------------------------------------------------------------------------
 * Worked examples
 * ---------------------------------------------------------------------------------------------------------- */

/**
 * `label` and `intro` are the plain-language name and question a first-time reader sees before opening an
 * investigation; `question` is the precise analytical question shown once it is open.
 */
export type Example = { id: string; kind: string; label: string; intro: string; question: string; path: string; via: string | null; keys: readonly string[] };

/** The prescribed tooltips for the Atlas actions, applied as title attributes. */
export const ACTION_HINTS = {
  follow: "Continue your investigation through this connection.",
  expand: "Reveal further connections without leaving your current record.",
  collapse: "Hide the additional connections.",
  evidence: "Examine the evidence supporting this relationship.",
  fit: "Bring the visible network into view.",
  reset: "Return to the opening view.",
} as const;

/**
 * Three investigations the Explorer is built to carry, each a sequence of records in the public corpus. They are
 * resolved against the loaded document, so an example is offered only while every step is still a served edge.
 */
export const EXAMPLES: readonly Example[] = [
  {
    id: "regulatory",
    kind: "Regulatory",
    label: "Policy",
    intro: "How have China’s rare-earth export restrictions changed?",
    question: "What has modified the October 2025 re-export licensing clause?",
    path: "Policy action, its clause, the suspension, the continued suspension",
    via: "material:rare-earth-elements",
    keys: [
      "event:china-rare-earth-expansion-2025-10",
      "control_measure:ctl-cn-ree-2025-10-origin-reexport-licensing",
      "control_measure:ctl-cn-ree-2025-11-suspension",
      "control_measure:ctl-cn-ree-2026-11-suspension-continuation",
      "event:china-rare-earth-suspension-extension-2026-11",
    ],
  },
  {
    id: "financing",
    kind: "Financing",
    label: "Financing",
    intro: "How is the United States financing domestic magnet production?",
    question: "Which project does one component of the CHIPS award to USA Rare Earth sit against?",
    path: "Award, package, component, project, reviewed milestone",
    via: null,
    keys: [
      "event:evt-us-chips-usar-2026",
      "financial_commitment:fin-us-chips-usar-2026-direct-funding",
      "financial_commitment:fin-us-chips-usar-2026-stillwater-magnet-direct-funding",
      "project:prj-us-usar-stillwater-magnet",
      "project_milestone:mil-us-usar-stillwater-phase1a-commissioning-started",
    ],
  },
  {
    id: "organizational",
    kind: "Organizational",
    label: "International partnerships",
    intro: "How is Japan supporting rare-earth projects through its partnership with Lynas?",
    question: "What documented relationships connect JOGMEC and Lynas?",
    path: "Organization, joint vehicle, unsplit equity amount, project",
    via: null,
    keys: ["organization:org-jp-jogmec", "organization:org-jare", "financial_commitment:fin-jp-jare-lynas-2023-equity", "project:prj-lynas-hre-separation"],
  },
];

/** Resolve a key sequence to a trail, using the one served edge between each consecutive pair. */
export function resolveKeys(index: GraphIndex, keys: readonly string[], via: string | null = null): Trail | null {
  if (!keys.length || !index.nodes.has(keys[0])) return null;
  let trail = startTrail(keys[0], via && index.nodes.has(via) && isContextType(typeOfKey(via)) ? via : null);
  for (let i = 1; i < keys.length; i++) {
    const here = keys[i - 1];
    const between = (index.adjacency.get(here) ?? []).filter((c) => c.other === keys[i]);
    if (between.length !== 1) return null;
    const next = stepTrail(index, trail, between[0].edge.id);
    if (!next || next.keys.length !== i + 1) return null;
    trail = next;
  }
  return trail;
}
