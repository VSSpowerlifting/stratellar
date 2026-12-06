/**
 * Intelligence Atlas: where each record is drawn.
 *
 * The atlas is a section through four beds. A record's bed is its kind and nothing else. Position never comes
 * from a simulation, a similarity measure or a ranking, so two marks that sit close together have nothing
 * established between them unless a served relationship is drawn joining them.
 *
 * - Survey: every record except sources. Across: the date the record was first evidenced, as the relationship
 *   document serves it. Down: bed, then kind. Context records carry no date and are set out in a row.
 * - Focus: one trail. Across: the order the records were read in, then the records linked to the current one.
 *   Down: bed. Each line drawn is one served relationship; a cap on what is drawn is always stated as a count.
 *
 * Pure and client-safe: it reads the relationship index and returns coordinates.
 */
import { connectionGroups, currentKey, typeOfKey, type EvidenceClass, type GraphIndex, type Trail } from "./graph";
import type { ClassFilter } from "./url";

export type BedId = "policy" | "capital" | "execution" | "context";

export const BEDS: readonly { id: BedId; label: string; types: readonly string[] }[] = [
  { id: "policy", label: "Policy", types: ["event", "control_measure", "framing_claim"] },
  { id: "capital", label: "Capital", types: ["financial_commitment", "programme"] },
  { id: "execution", label: "Execution", types: ["project", "organization", "project_designation", "project_milestone"] },
  { id: "context", label: "Context", types: ["material", "jurisdiction", "source"] },
];

const BED_OF = new Map<string, BedId>(BEDS.flatMap((b) => b.types.map((t) => [t, b.id] as const)));
export const bedOf = (type: string): BedId => BED_OF.get(type) ?? "context";

export type NodeRole = "field" | "trail" | "head" | "via" | "neighbor" | "peek";
export type EdgeRole = "trail" | "via" | "link" | "peek" | "route";

export type SceneNode = {
  key: string;
  type: string;
  bed: BedId;
  x: number;
  y: number;
  role: NodeRole;
  /** 1-based position on the trail, for trail records. */
  step: number | null;
  /** The record this one is drawn as linked to: the current record, or the record whose links are shown. */
  anchor: string | null;
  /** The served relationships joining it to its anchor. Never empty for a neighbour. */
  edges: string[];
  /** Worked investigations that pass through it (survey only). */
  routes: number[];
};

export type SceneEdge = { id: string; a: string; b: string; evidenceClass: EvidenceClass; role: EdgeRole; route: number | null };
/** Linked records left undrawn in one bed. `count` is exact. */
export type SceneMore = { id: string; bed: BedId; x: number; y: number; count: number; anchor: string };
export type SceneBed = { id: BedId; label: string; y0: number; y1: number; lanes: { type: string; y: number; count: number }[] };
export type SceneTick = { x: number; label: string; major: boolean };
export type SceneCaption = { x: number; y: number; kind: "linked" | "peek"; key: string };
export type Box = { x0: number; y0: number; x1: number; y1: number };

export type Scene = {
  mode: "survey" | "focus";
  /** Changes whenever the layout does, so a view can tell a new scene from a redraw. */
  id: string;
  nodes: SceneNode[];
  edges: SceneEdge[];
  more: SceneMore[];
  beds: SceneBed[];
  ticks: SceneTick[];
  captions: SceneCaption[];
  bounds: Box;
  /** Focus: the width of one step column. */
  colW: number;
  /** Links of the current record left out by the evidence-class lens. */
  hiddenByClass: number;
  /** Links of the current record that lead back to a record already on the trail. */
  onTrail: number;
};

/* ------------------------------------------------------------------------------------------------------------
 * Survey
 * ---------------------------------------------------------------------------------------------------------- */

const day = (iso: string) => Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10))) / 86_400_000;

/** The date scale. Most of the record dates from 2025, so the scale widens there; every tick is labelled. */
export const TIME_ANCHORS: readonly (readonly [string, number])[] = [
  ["2018-01-01", 0],
  ["2022-01-01", 110],
  ["2025-01-01", 520],
  ["2026-01-01", 1240],
  ["2027-01-01", 1960],
];
export const SURVEY_WIDTH = 1960;

export function timeX(date: string): number {
  const d = day(date);
  const first = TIME_ANCHORS[0];
  const last = TIME_ANCHORS[TIME_ANCHORS.length - 1];
  if (d <= day(first[0])) return first[1];
  for (let i = 1; i < TIME_ANCHORS.length; i++) {
    const [d1, x1] = [day(TIME_ANCHORS[i][0]), TIME_ANCHORS[i][1]];
    if (d <= d1) {
      const [d0, x0] = [day(TIME_ANCHORS[i - 1][0]), TIME_ANCHORS[i - 1][1]];
      return x0 + ((d - d0) / (d1 - d0)) * (x1 - x0);
    }
  }
  return last[1];
}

const SWARM = 10;

/** Set marks along a lane at their dates, moving one aside (at most one column, about five days) when two meet. */
function swarm(items: { key: string; x: number }[]): { key: string; x: number; dy: number }[] {
  const placed: { key: string; x: number; dy: number }[] = [];
  for (const it of items) {
    let done = false;
    for (let k = 0; !done; k++) {
      for (const dy of k === 0 ? [0] : [k * SWARM, -k * SWARM]) {
        for (const dx of [0, SWARM, -SWARM]) {
          const x = it.x + dx;
          if (placed.every((p) => Math.abs(p.x - x) >= SWARM || Math.abs(p.dy - dy) >= SWARM)) {
            placed.push({ key: it.key, x, dy });
            done = true;
            break;
          }
        }
        if (done) break;
      }
    }
  }
  return placed;
}

/** `air` adds room between lanes and beds (wide screens); it never moves a mark along the date scale. */
export function surveyScene(index: GraphIndex, routes: readonly Trail[] = [], air = 0): Scene {
  const nodes: SceneNode[] = [];
  const beds: SceneBed[] = [];
  const onRoute = new Map<string, number[]>();
  routes.forEach((r, i) => r.keys.forEach((k) => onRoute.set(k, [...(onRoute.get(k) ?? []), i])));
  let y = 0;
  for (const bed of BEDS) {
    const y0 = y;
    y += 34;
    const lanes: SceneBed["lanes"] = [];
    if (bed.id === "context") {
      const rows = index.doc.nodes.filter((n) => n.type === "material" || n.type === "jurisdiction");
      rows.forEach((n, i) => {
        const x = 30 + (i / Math.max(1, rows.length - 1)) * (SURVEY_WIDTH - 60);
        nodes.push({ key: n.key, type: n.type, bed: bed.id, x, y: y + 14 + (i % 2) * 42, role: "field", step: null, anchor: null, edges: [], routes: onRoute.get(n.key) ?? [] });
      });
      lanes.push({ type: "material", y: y + 35, count: rows.length });
      y += 98;
    } else {
      for (const type of bed.types) {
        const dated = index.doc.nodes
          .filter((n) => n.type === type && n.firstEvidenced)
          .map((n) => ({ key: n.key, date: (n.firstEvidenced as { date: string }).date }))
          .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.key < b.key ? -1 : 1));
        if (!dated.length) continue;
        const placed = swarm(dated.map((n) => ({ key: n.key, x: timeX(n.date) })));
        const up = Math.max(0, ...placed.map((p) => -p.dy));
        const down = Math.max(0, ...placed.map((p) => p.dy));
        const mid = y + up + 8;
        for (const p of placed) nodes.push({ key: p.key, type, bed: bed.id, x: p.x, y: mid + p.dy, role: "field", step: null, anchor: null, edges: [], routes: onRoute.get(p.key) ?? [] });
        lanes.push({ type, y: mid, count: placed.length });
        y = mid + down + 8 + 22 + air;
      }
    }
    y += 12 + air;
    beds.push({ id: bed.id, label: bed.label, y0, y1: y, lanes });
  }
  const edges: SceneEdge[] = [];
  routes.forEach((r, i) =>
    r.hops.forEach((id, h) => {
      const e = index.edges.get(id);
      if (e) edges.push({ id, a: r.keys[h], b: r.keys[h + 1], evidenceClass: e.evidenceClass, role: "route", route: i });
    }),
  );
  const ticks: SceneTick[] = [];
  for (const year of [2018, 2020, 2022, 2023, 2024, 2025, 2026]) ticks.push({ x: timeX(`${year}-01-01`), label: String(year), major: true });
  for (const year of [2025, 2026]) for (const [m, label] of [["04", "Apr"], ["07", "Jul"], ["10", "Oct"]]) ticks.push({ x: timeX(`${year}-${m}-01`), label, major: false });
  return {
    mode: "survey",
    id: `survey|${routes.length}|${air}`,
    nodes,
    edges,
    more: [],
    beds,
    ticks,
    captions: [],
    bounds: { x0: -200, y0: -34, x1: SURVEY_WIDTH + 24, y1: y + 10 },
    colW: 0,
    hiddenByClass: 0,
    onTrail: 0,
  };
}

/* ------------------------------------------------------------------------------------------------------------
 * Focus
 * ---------------------------------------------------------------------------------------------------------- */

export type FocusOptions = {
  show: ClassFilter;
  /** A linked record whose own links are drawn as well. */
  peek: string | null;
  /** Most linked records drawn per bed, and how many columns they fill. */
  perBed: number;
  cols: number;
  colW: number;
  rowH: number;
  /** The least height the beds share. A sparse scene opens its beds to it; position still reads as kind only. */
  minH: number;
};
export const FOCUS_WIDE: Omit<FocusOptions, "show" | "peek"> = { perBed: 12, cols: 2, colW: 260, rowH: 38, minH: 820 };
export const FOCUS_COMPACT: Omit<FocusOptions, "show" | "peek"> = { perBed: 5, cols: 1, colW: 200, rowH: 42, minH: 0 };

const passes = (show: ClassFilter, cls: EvidenceClass) => show === "all" || (show === "evidenced") === (cls === "evidenced_relationship");

/** The records linked to `key`, one entry per record, in the order the relationship list gives them. */
function linked(index: GraphIndex, key: string, show: ClassFilter): { shown: Map<string, string[]>; hidden: number } {
  const shown = new Map<string, string[]>();
  let hidden = 0;
  for (const g of connectionGroups(index, key))
    for (const c of g.rows) {
      if (!passes(show, c.edge.evidenceClass)) {
        hidden += 1;
        continue;
      }
      const list = shown.get(c.other);
      if (list) list.push(c.edge.id);
      else shown.set(c.other, [c.edge.id]);
    }
  return { shown, hidden };
}

export function focusScene(index: GraphIndex, trail: Trail, o: FocusOptions): Scene {
  const head = currentKey(trail) as string;
  const rowsPerCol = Math.max(1, Math.ceil(o.perBed / o.cols));
  const headX = (trail.keys.length - 1) * o.colW;
  const x0 = headX + o.colW;

  // What is linked to the current record, by bed.
  const { shown, hidden } = linked(index, head, o.show);
  const onTrail = [...shown.keys()].filter((k) => trail.keys.includes(k)).length;
  const fan = new Map<BedId, string[]>(BEDS.map((b) => [b.id, []]));
  for (const k of shown.keys()) if (!trail.keys.includes(k) && k !== trail.via) fan.get(bedOf(typeOfKey(k)))?.push(k);
  const drawn = new Map<BedId, string[]>(BEDS.map((b) => [b.id, (fan.get(b.id) ?? []).slice(0, o.perBed)]));
  const colsUsed = Math.max(1, ...[...drawn.values()].map((l) => Math.ceil(l.length / rowsPerCol)));

  // The links of one linked record, when asked for.
  const inScene = new Set<string>([...trail.keys, ...[...drawn.values()].flat(), ...(trail.via ? [trail.via] : [])]);
  const peek = o.peek && [...drawn.values()].some((l) => l.includes(o.peek as string)) ? o.peek : null;
  const peekLinks = peek ? linked(index, peek, o.show).shown : new Map<string, string[]>();
  const peekFan = new Map<BedId, string[]>(BEDS.map((b) => [b.id, []]));
  for (const k of peekLinks.keys()) if (!inScene.has(k)) peekFan.get(bedOf(typeOfKey(k)))?.push(k);
  const xPeek = x0 + colsUsed * o.colW + 30;

  // Bed heights follow what each bed holds.
  const beds: SceneBed[] = [];
  const rowY = new Map<BedId, number>();
  const rowsOf = (b: BedId) => {
    const n = drawn.get(b)?.length ?? 0;
    const extra = (fan.get(b)?.length ?? 0) > n ? 1 : 0;
    const p = peekFan.get(b)?.length ?? 0;
    const hasTrail = trail.keys.some((k) => bedOf(typeOfKey(k)) === b) || (trail.via && b === "context");
    return Math.max(hasTrail ? 2 : 1, Math.min(rowsPerCol, n) + (n >= rowsPerCol * colsUsed ? extra : 0), Math.min(rowsPerCol, p) + (p > rowsPerCol ? 1 : 0), n < rowsPerCol && extra ? n + 1 : 0);
  };
  const natural = BEDS.reduce((sum, b) => sum + 104 + (rowsOf(b.id) - 1) * o.rowH, 0);
  const air = Math.max(0, (o.minH - natural) / BEDS.length);
  let y = 0;
  for (const b of BEDS) {
    rowY.set(b.id, y + 66 + air / 2);
    const y1 = y + 104 + (rowsOf(b.id) - 1) * o.rowH + air;
    beds.push({ id: b.id, label: b.label, y0: y, y1, lanes: [] });
    y = y1;
  }
  const at = (bed: BedId, row: number) => (rowY.get(bed) as number) + row * o.rowH;

  const nodes: SceneNode[] = [];
  const edges: SceneEdge[] = [];
  const more: SceneMore[] = [];
  const cls = (id: string) => index.edges.get(id)?.evidenceClass ?? "structural_reference";

  trail.keys.forEach((key, i) => {
    const type = typeOfKey(key);
    nodes.push({ key, type, bed: bedOf(type), x: i * o.colW, y: at(bedOf(type), 0), role: i === trail.keys.length - 1 ? "head" : "trail", step: i + 1, anchor: null, edges: i ? [trail.hops[i - 1]] : [], routes: [] });
    if (i) edges.push({ id: trail.hops[i - 1], a: trail.keys[i - 1], b: key, evidenceClass: cls(trail.hops[i - 1]), role: "trail", route: null });
  });
  if (trail.via) {
    const c = (index.adjacency.get(trail.via) ?? []).find((x) => x.other === trail.keys[0]);
    nodes.push({ key: trail.via, type: typeOfKey(trail.via), bed: "context", x: -0.7 * o.colW, y: at("context", 0), role: "via", step: null, anchor: trail.keys[0], edges: c ? [c.edge.id] : [], routes: [] });
    if (c) edges.push({ id: c.edge.id, a: trail.via, b: trail.keys[0], evidenceClass: c.edge.evidenceClass, role: "via", route: null });
  }
  for (const b of BEDS) {
    const list = drawn.get(b.id) ?? [];
    list.forEach((key, i) => {
      const ids = shown.get(key) as string[];
      nodes.push({ key, type: typeOfKey(key), bed: b.id, x: x0 + Math.floor(i / rowsPerCol) * o.colW, y: at(b.id, i % rowsPerCol), role: "neighbor", step: null, anchor: head, edges: ids, routes: [] });
      for (const id of ids) edges.push({ id, a: head, b: key, evidenceClass: cls(id), role: "link", route: null });
    });
    const rest = (fan.get(b.id)?.length ?? 0) - list.length;
    if (rest > 0) {
      const i = list.length;
      const full = i >= rowsPerCol * colsUsed;
      more.push({ id: `more|${head}|${b.id}`, bed: b.id, x: full ? x0 + (colsUsed - 1) * o.colW : x0 + Math.floor(i / rowsPerCol) * o.colW, y: full ? at(b.id, rowsPerCol) : at(b.id, i % rowsPerCol), count: rest, anchor: head });
    }
    if (!peek) continue;
    const pl = peekFan.get(b.id) ?? [];
    pl.slice(0, rowsPerCol).forEach((key, i) => {
      const ids = peekLinks.get(key) as string[];
      nodes.push({ key, type: typeOfKey(key), bed: b.id, x: xPeek, y: at(b.id, i), role: "peek", step: null, anchor: peek, edges: ids, routes: [] });
      for (const id of ids) edges.push({ id, a: peek, b: key, evidenceClass: cls(id), role: "peek", route: null });
    });
    if (pl.length > rowsPerCol) more.push({ id: `more|${peek}|${b.id}`, bed: b.id, x: xPeek, y: at(b.id, rowsPerCol), count: pl.length - rowsPerCol, anchor: peek });
  }
  // The peeked record's links to records already drawn (the current record aside) are served links too.
  if (peek) for (const [k, ids] of peekLinks) if (inScene.has(k) && k !== head && k !== peek) for (const id of ids) edges.push({ id, a: peek, b: k, evidenceClass: cls(id), role: "peek", route: null });

  const captions: SceneCaption[] = [];
  if (nodes.some((n) => n.role === "neighbor")) captions.push({ x: x0, y: -16, kind: "linked", key: head });
  if (peek && nodes.some((n) => n.role === "peek")) captions.push({ x: xPeek, y: -16, kind: "peek", key: peek });
  const right = Math.max(headX + o.colW * 0.6, ...nodes.filter((n) => n.role === "neighbor" || n.role === "peek").map((n) => n.x + o.colW * 0.92));
  return {
    mode: "focus",
    id: `focus|${trail.keys.join("~")}|${trail.via ?? ""}|${o.show}|${peek ?? ""}|${o.perBed}`,
    nodes,
    edges,
    more,
    beds,
    ticks: [],
    captions,
    bounds: { x0: (trail.via ? -0.7 * o.colW : 0) - o.colW * 0.5, y0: -40, x1: right, y1: y + 10 },
    colW: o.colW,
    hiddenByClass: hidden,
    onTrail,
  };
}
