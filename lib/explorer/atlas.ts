/**
 * Intelligence Atlas: where each record is drawn.
 *
 * Two scenes, both computed and never simulated, so the same state always draws the same picture.
 *
 * - Opening: the worked investigations, each drawn as a chain of its records joined by the served relationship
 *   for each step, with a few of each record's other relationships around it.
 * - Focus: the current record at the centre and the records it has a served relationship with around it, grouped
 *   by category. The trail behind it and, on request, one linked record's own relationships are drawn as well.
 *
 * What a position means is limited and stated in the interface: side and order group records by category, and
 * distance means nothing. Two records have something established between them only where a line joins them, and
 * every line is one served relationship. A cap on what is drawn is always stated as a count.
 *
 * Pure and client-safe: it reads the relationship index and returns coordinates.
 */
import { connectionGroups, currentKey, isContextType, typeOfKey, type EvidenceClass, type GraphIndex, type Trail } from "./graph";
import type { ClassFilter } from "./url";

export type BedId = "policy" | "capital" | "execution" | "context";

/** The four categories. A record's category is its kind and nothing else. */
export const BEDS: readonly { id: BedId; label: string; types: readonly string[] }[] = [
  { id: "policy", label: "Policy", types: ["event", "control_measure", "framing_claim"] },
  { id: "capital", label: "Capital", types: ["financial_commitment", "programme"] },
  { id: "execution", label: "Execution", types: ["project", "organization", "project_designation", "project_milestone"] },
  { id: "context", label: "Context", types: ["material", "jurisdiction", "source"] },
];

const BED_OF = new Map<string, BedId>(BEDS.flatMap((b) => b.types.map((t) => [t, b.id] as const)));
export const bedOf = (type: string): BedId => BED_OF.get(type) ?? "context";

export type NodeRole = "figure" | "satellite" | "head" | "trail" | "via" | "neighbor" | "outer";
export type EdgeRole = "figure" | "satellite" | "trail" | "via" | "link" | "outer" | "cross";

export type SceneNode = {
  key: string;
  type: string;
  bed: BedId;
  x: number;
  y: number;
  /** Mark radius. It follows the number of served relationships the record has, within a narrow range. */
  r: number;
  role: NodeRole;
  /** 1-based position on the trail or in an investigation. */
  step: number | null;
  /** The record this one is drawn as linked to. */
  anchor: string | null;
  /** The served relationships joining it to its anchor. Never empty for a linked record. */
  edges: string[];
  /** The investigation it belongs to (opening only). */
  route: number | null;
  /** Where its name is written: to the right, to the left, beneath, or only on request. */
  label: "right" | "left" | "below" | "none";
};

export type SceneEdge = { id: string; a: string; b: string; evidenceClass: EvidenceClass; role: EdgeRole; route: number | null };
/** Linked records left undrawn. `count` is exact. `bed` is null when the count spans every category. */
export type SceneMore = { id: string; bed: BedId | null; x: number; y: number; count: number; anchor: string; label: "right" | "left" };
export type SceneHeading = { id: string; bed: BedId; x: number; y: number; label: "right" | "left"; count: number };
export type SceneCaption = { id: string; x: number; y: number; kind: "route" | "outer"; route: number | null; key: string | null };
export type Box = { x0: number; y0: number; x1: number; y1: number };

export type Scene = {
  mode: "opening" | "focus";
  layout: "figures" | "fan" | "orbit";
  /** Changes whenever the layout does, so a view can tell a new scene from a redraw. */
  id: string;
  nodes: SceneNode[];
  edges: SceneEdge[];
  more: SceneMore[];
  headings: SceneHeading[];
  captions: SceneCaption[];
  bounds: Box;
  /** What the view frames at rest. */
  frame: Box;
  /** Relationships of the current record left out by the evidence-class filter. */
  hiddenByClass: number;
  /** Relationships of the current record that lead back to a record already on the trail. */
  onTrail: number;
};

const LABEL_W = 250;
const degree = (index: GraphIndex, key: string) => index.adjacency.get(key)?.length ?? 0;
const sized = (index: GraphIndex, key: string, lo = 4.5, hi = 10) => Math.min(hi, lo + Math.sqrt(degree(index, key)) * 0.8);
const cls = (index: GraphIndex, id: string): EvidenceClass => index.edges.get(id)?.evidenceClass ?? "structural_reference";

function boundsOf(nodes: readonly SceneNode[], extra: readonly { x: number; y: number; label: "right" | "left" }[] = []): Box {
  const b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const take = (x0: number, y0: number, x1: number, y1: number) => {
    b.x0 = Math.min(b.x0, x0);
    b.y0 = Math.min(b.y0, y0);
    b.x1 = Math.max(b.x1, x1);
    b.y1 = Math.max(b.y1, y1);
  };
  for (const n of nodes) {
    if (n.label === "right") take(n.x - 20, n.y - 22, n.x + LABEL_W + 20, n.y + 22);
    else if (n.label === "left") take(n.x - LABEL_W - 20, n.y - 22, n.x + 20, n.y + 22);
    else if (n.label === "below") take(n.x - 120, n.y - 30, n.x + 120, n.y + (n.role === "head" ? 86 : 64));
    else take(n.x - 14, n.y - 14, n.x + 14, n.y + 14);
  }
  for (const e of extra) take(e.label === "right" ? e.x - 10 : e.x - LABEL_W, e.y - 16, e.label === "right" ? e.x + LABEL_W : e.x + 10, e.y + 16);
  if (!Number.isFinite(b.x0)) return { x0: -200, y0: -200, x1: 200, y1: 200 };
  return b;
}

/* ------------------------------------------------------------------------------------------------------------
 * Opening
 * ---------------------------------------------------------------------------------------------------------- */

/** Each investigation's chain, as offsets per step. The shapes are composition only. */
const FIGURES: readonly { at: readonly [number, number]; steps: readonly (readonly [number, number])[] }[] = [
  { at: [150, 150], steps: [[0, 56], [236, 0], [478, 44], [716, -14], [952, 38]] },
  { at: [0, 432], steps: [[0, 0], [240, 58], [474, 4], [708, 64], [944, 12]] },
  { at: [236, 716], steps: [[0, 40], [246, -16], [494, 38], [740, -12], [984, 30]] },
];
export const SATELLITES = 4;

export type OpeningOptions = { compact: boolean };

export function openingScene(index: GraphIndex, routes: readonly Trail[], o: OpeningOptions): Scene {
  const nodes: SceneNode[] = [];
  const edges: SceneEdge[] = [];
  const captions: SceneCaption[] = [];
  const placed = new Set<string>(routes.flatMap((r) => r.keys));
  let frame: Box | null = null;

  routes.forEach((r, i) => {
    const fig = FIGURES[i % FIGURES.length];
    const at = (s: number): [number, number] =>
      o.compact ? [i * 470 + 12 * Math.sin(s * 1.3), s * 78] : [fig.at[0] + fig.steps[s % fig.steps.length][0], fig.at[1] + fig.steps[s % fig.steps.length][1] + Math.floor(i / FIGURES.length) * 860];
    const own: SceneNode[] = [];
    r.keys.forEach((key, s) => {
      const [x, y] = at(s);
      const type = typeOfKey(key);
      own.push({ key, type, bed: bedOf(type), x, y, r: 8.5, role: "figure", step: s + 1, anchor: s ? r.keys[s - 1] : null, edges: s ? [r.hops[s - 1]] : [], route: i, label: o.compact ? "right" : "below" });
      if (s) edges.push({ id: r.hops[s - 1], a: r.keys[s - 1], b: key, evidenceClass: cls(index, r.hops[s - 1]), role: "figure", route: i });
    });
    nodes.push(...own);
    const [x0, y0] = at(0);
    captions.push({ id: `route|${i}`, x: x0 - 10, y: o.compact ? y0 - 62 : y0 - 118, kind: "route", route: i, key: null });
    if (o.compact) {
      if (i === 0) frame = { x0: x0 - 26, y0: y0 - 92, x1: x0 + 330, y1: y0 + (r.keys.length - 1) * 78 + 34 };
      return;
    }
    // A few of each record's other served relationships, in served order. Context records are left out here:
    // one would sit beside a single record of the many that name it.
    const inRoute = new Set(r.keys);
    for (const n of own) {
      const picks: { key: string; ids: string[] }[] = [];
      for (const g of connectionGroups(index, n.key))
        for (const c of g.rows) {
          if (isContextType(typeOfKey(c.other))) continue;
          const hit = picks.find((p) => p.key === c.other);
          if (hit) hit.ids.push(c.edge.id);
          else if (!placed.has(c.other) && picks.length < SATELLITES) {
            picks.push({ key: c.other, ids: [c.edge.id] });
            placed.add(c.other);
          }
        }
      picks.forEach((p, j) => {
        const a = ((-90 + (j - (picks.length - 1) / 2) * 36) * Math.PI) / 180;
        const d = 62 + (j % 2) * 18;
        const type = typeOfKey(p.key);
        nodes.push({ key: p.key, type, bed: bedOf(type), x: n.x + d * Math.cos(a), y: n.y + d * Math.sin(a), r: 3.4, role: "satellite", step: null, anchor: n.key, edges: p.ids, route: i, label: "none" });
        for (const id of p.ids) edges.push({ id, a: n.key, b: p.key, evidenceClass: cls(index, id), role: "satellite", route: i });
        // Its served relationships with the other records of the same investigation are drawn too.
        for (const c of index.adjacency.get(p.key) ?? []) if (c.other !== n.key && inRoute.has(c.other)) edges.push({ id: c.edge.id, a: c.other, b: p.key, evidenceClass: c.edge.evidenceClass, role: "satellite", route: i });
      });
    }
  });

  const b = boundsOf(nodes);
  const bounds = { x0: b.x0 - 10, y0: b.y0 - (o.compact ? 70 : 100), x1: b.x1 + 10, y1: b.y1 + 10 };
  return { mode: "opening", layout: "figures", id: `opening|${routes.length}|${o.compact ? "c" : "w"}`, nodes, edges, more: [], headings: [], captions, bounds, frame: frame ?? bounds, hiddenByClass: 0, onTrail: 0 };
}

/* ------------------------------------------------------------------------------------------------------------
 * Focus
 * ---------------------------------------------------------------------------------------------------------- */

export type FocusOptions = {
  show: ClassFilter;
  /** Draw one category only, and more of it. */
  bed: BedId | null;
  /** A linked record whose own relationships are drawn as well. */
  peek: string | null;
  compact: boolean;
};

/** Most linked records drawn at once, and most of a second record's. */
export const FOCUS_CAP = { wide: 20, oneBed: 26, compact: 5, outer: 8 } as const;

const passes = (show: ClassFilter, c: EvidenceClass) => show === "all" || (show === "evidenced") === (c === "evidenced_relationship");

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

type Row = { kind: "heading"; bed: BedId; count: number } | { kind: "record"; bed: BedId; key: string } | { kind: "more"; bed: BedId | null; count: number };

export function focusScene(index: GraphIndex, trail: Trail, o: FocusOptions): Scene {
  const head = currentKey(trail) as string;
  const { shown, hidden } = linked(index, head, o.show);
  const onTrail = [...shown.keys()].filter((k) => trail.keys.includes(k)).length;
  const fan = new Map<BedId, string[]>(BEDS.map((b) => [b.id, []]));
  for (const k of shown.keys()) if (!trail.keys.includes(k) && k !== trail.via) fan.get(bedOf(typeOfKey(k)))?.push(k);

  // Which records are drawn: every category in turn takes one until the cap is met, so a small group is never
  // crowded out by a large one. Order within a category is the served order.
  const beds = BEDS.map((b) => b.id).filter((b) => (o.bed ? b === o.bed : true) && (fan.get(b)?.length ?? 0) > 0);
  const cap = o.compact ? FOCUS_CAP.compact : o.bed ? FOCUS_CAP.oneBed : FOCUS_CAP.wide;
  const take = new Map<BedId, number>(beds.map((b) => [b, 0]));
  for (let left = cap, moved = true; left > 0 && moved; ) {
    moved = false;
    for (const b of beds) {
      const n = take.get(b) as number;
      if (left > 0 && n < (fan.get(b) as string[]).length) {
        take.set(b, n + 1);
        left -= 1;
        moved = true;
      }
    }
  }
  const drawn = new Map<BedId, string[]>(beds.map((b) => [b, (fan.get(b) as string[]).slice(0, take.get(b))]));
  const groups: Row[][] = [];
  if (o.compact) {
    const rows: Row[] = beds.flatMap((b) => (drawn.get(b) as string[]).map((key) => ({ kind: "record" as const, bed: b, key })));
    const rest = [...fan.values()].reduce((n, l) => n + l.length, 0) - rows.length;
    if (rest > 0) rows.push({ kind: "more", bed: null, count: rest });
    if (rows.length) groups.push(rows);
  } else
    for (const b of beds) {
      const all = fan.get(b) as string[];
      const list = drawn.get(b) as string[];
      const rows: Row[] = [{ kind: "heading", bed: b, count: all.length }, ...list.map((key) => ({ kind: "record" as const, bed: b, key }))];
      if (all.length > list.length) rows.push({ kind: "more", bed: b, count: all.length - list.length });
      groups.push(rows);
    }
  const total = groups.reduce((n, g) => n + g.length, 0);
  const orbit = !o.compact && total > 11;

  // Right and left columns. Whole categories go to one side where that balances; a long one is divided.
  let right: Row[] = groups.flat();
  let left: Row[] = [];
  if (orbit) {
    let best = { at: 1, diff: Infinity };
    for (let i = 1, n = 0; i < groups.length; i++) {
      n += groups[i - 1].length;
      const diff = Math.abs(total - 2 * n);
      if (diff < best.diff) best = { at: i, diff };
    }
    const rn = groups.slice(0, best.at).reduce((n, g) => n + g.length, 0);
    if (groups.length > 1 && Math.max(rn, total - rn) <= 15) {
      right = groups.slice(0, best.at).flat();
      left = groups.slice(best.at).reverse().flat();
    } else {
      const flat = groups.flat();
      const cut = Math.ceil(total / 2);
      right = flat.slice(0, cut);
      const tail = flat.slice(cut);
      const first = tail[0];
      // A divided category is named again where it continues.
      if (first && first.kind !== "heading" && first.bed) tail.unshift({ kind: "heading", bed: first.bed, count: (fan.get(first.bed) as string[]).length });
      const regroup: Row[][] = [];
      for (const r of tail) {
        if (r.kind === "heading") regroup.push([r]);
        else regroup[regroup.length - 1].push(r);
      }
      left = regroup.reverse().flat();
    }
  }

  const gap = o.compact ? 44 : 46;
  const half = (Math.max(right.length, left.length, 1) - 1) * gap * 0.5;
  const reach = o.compact ? 132 : orbit ? 268 : 250;
  const bow = Math.min(o.compact ? 26 : 84, half * 0.34);
  const colX = (y: number) => reach - bow * (half ? (y / half) ** 2 : 0);

  const nodes: SceneNode[] = [];
  const edges: SceneEdge[] = [];
  const more: SceneMore[] = [];
  const headings: SceneHeading[] = [];
  const captions: SceneCaption[] = [];

  const lay = (rows: Row[], side: 1 | -1) =>
    rows.forEach((row, i) => {
      // On a narrow field the column sits above the current record, clear of its name.
      const lift = o.compact ? -half : 0;
      const y = (i - (rows.length - 1) / 2) * gap + lift;
      const x = side * colX(y - lift);
      const label = side === 1 ? "right" : "left";
      if (row.kind === "heading") headings.push({ id: `h|${row.bed}|${side}`, bed: row.bed, x, y, label, count: row.count });
      else if (row.kind === "more") more.push({ id: `more|${head}|${row.bed ?? "all"}`, bed: row.bed, x, y, count: row.count, anchor: head, label });
      else {
        const ids = shown.get(row.key) as string[];
        const type = typeOfKey(row.key);
        nodes.push({ key: row.key, type, bed: row.bed, x, y, r: sized(index, row.key), role: "neighbor", step: null, anchor: head, edges: ids, route: null, label });
        for (const id of ids) edges.push({ id, a: head, b: row.key, evidenceClass: cls(index, id), role: "link", route: null });
      }
    });
  lay(right, 1);
  lay(left, -1);

  // The trail behind the current record. A fan lets it run to the west; an orbit brings it in from above.
  const last = trail.keys.length - 1;
  const behind = (j: number): [number, number] => (o.compact ? [0, -(2 * half + 74) - (j - 1) * 64] : orbit ? [-(j - 1) * 64, -(half + 104) - (j - 1) * 46] : [-j * 262, j === 1 ? 0 : -(j - 1) * 14]);
  trail.keys.forEach((key, i) => {
    const type = typeOfKey(key);
    const j = last - i;
    const [x, y] = j ? behind(j) : [0, 0];
    const label = j === 0 ? "below" : o.compact || orbit ? (j === 1 ? "right" : "none") : "below";
    nodes.push({ key, type, bed: bedOf(type), x, y, r: j ? 7 : 14, role: j ? "trail" : "head", step: i + 1, anchor: i ? trail.keys[i - 1] : null, edges: i ? [trail.hops[i - 1]] : [], route: null, label });
    if (i) edges.push({ id: trail.hops[i - 1], a: trail.keys[i - 1], b: key, evidenceClass: cls(index, trail.hops[i - 1]), role: "trail", route: null });
  });
  if (trail.via) {
    const first = trail.keys[0];
    const c = (index.adjacency.get(trail.via) ?? []).find((x) => x.other === first);
    const f = nodes.find((n) => n.key === first) as SceneNode;
    const [x, y] = o.compact ? [f.x - 4, f.y - 64] : orbit ? (last ? [f.x - 64, f.y - 46] : [0, half + 104]) : [f.x - 150, f.y + 138];
    nodes.push({ key: trail.via, type: typeOfKey(trail.via), bed: "context", x, y, r: 5.5, role: "via", step: null, anchor: first, edges: c ? [c.edge.id] : [], route: null, label: o.compact || orbit ? (last && orbit ? "none" : "right") : "below" });
    if (c) edges.push({ id: c.edge.id, a: trail.via, b: first, evidenceClass: c.edge.evidenceClass, role: "via", route: null });
  }

  // One linked record's own relationships, when asked for: an outer column beyond it.
  const inScene = new Set(nodes.map((n) => n.key));
  const at = o.peek && !o.compact ? nodes.find((n) => n.key === o.peek && n.role === "neighbor") : undefined;
  if (at) {
    const links = linked(index, at.key, o.show).shown;
    const out = [...links.keys()].filter((k) => !inScene.has(k));
    const list = out.slice(0, FOCUS_CAP.outer);
    const side = at.label === "left" ? -1 : 1;
    const rows = list.length + (out.length > list.length ? 1 : 0);
    const x = at.x + side * 356;
    const y0 = at.y - ((rows - 1) * 38) / 2;
    list.forEach((key, i) => {
      const ids = links.get(key) as string[];
      const type = typeOfKey(key);
      nodes.push({ key, type, bed: bedOf(type), x: x - side * 14 * Math.abs(i - (rows - 1) / 2), y: y0 + i * 38, r: sized(index, key, 3.5, 7), role: "outer", step: null, anchor: at.key, edges: ids, route: null, label: at.label === "left" ? "left" : "right" });
      for (const id of ids) edges.push({ id, a: at.key, b: key, evidenceClass: cls(index, id), role: "outer", route: null });
    });
    if (out.length > list.length) more.push({ id: `more|${at.key}|all`, bed: null, x: x - side * 14 * ((rows - 1) / 2), y: y0 + list.length * 38, count: out.length - list.length, anchor: at.key, label: at.label === "left" ? "left" : "right" });
    // Its served relationships with records already drawn (the current record aside) are relationships too.
    for (const [k, ids] of links) if (inScene.has(k) && k !== head) for (const id of ids) edges.push({ id, a: at.key, b: k, evidenceClass: cls(index, id), role: "cross", route: null });
    if (rows) captions.push({ id: `outer|${at.key}`, x, y: y0 - 36, kind: "outer", route: null, key: at.key });
  }

  const framed = nodes.filter((n) => n.label !== "none");
  const b = boundsOf(framed, [...more, ...headings]);
  const bounds = { x0: b.x0 - 24, y0: b.y0 - 24, x1: b.x1 + 24, y1: b.y1 + 24 };
  // The view rests on the current record, its linked records and the step before it. Earlier steps stay on the
  // field to the west and in the trail bar.
  const near = framed.filter((n) => n.role !== "via" && (n.role !== "trail" || n.step === last));
  const f = boundsOf(near.length > 1 ? near : framed, [...more, ...headings]);
  const frame = { x0: f.x0 - 24, y0: f.y0 - 40, x1: f.x1 + 24, y1: f.y1 + 40 };
  return {
    mode: "focus",
    layout: orbit ? "orbit" : "fan",
    id: `focus|${trail.keys.join("~")}|${trail.via ?? ""}|${o.show}|${o.bed ?? ""}|${at?.key ?? ""}|${o.compact ? "c" : "w"}`,
    nodes,
    edges,
    more,
    headings,
    captions,
    bounds,
    frame,
    hiddenByClass: hidden,
    onTrail,
  };
}
