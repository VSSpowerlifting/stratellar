/**
 * Intelligence Atlas: where each record is drawn.
 *
 * One composition, computed and never simulated, so the same state always draws the same picture. The current
 * record sits at the centre of the records it has a served relationship with, placed around it in every
 * direction. A linked record can be expanded, which draws its own relationships outward from it, and any number
 * can be expanded at once. The trail is a path through that space: each step keeps the position it had when it
 * was a linked record, so stepping moves the view and leaves the records where they were.
 *
 * The opening is the same composition around one record of the release, with several linked records already
 * expanded.
 *
 * What a position means is limited and stated in the interface: records of one category sit on the same arc, and
 * distance means nothing. Two records have something established between them only where a line joins them, and
 * every line is one served relationship. A cap on what is drawn is always stated as a count.
 *
 * Pure and client-safe: it reads the relationship index and returns coordinates.
 */
import { connectionGroups, currentKey, isContextType, startTrail, typeOfKey, type EvidenceClass, type GraphIndex, type Trail } from "./graph";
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

export type NodeRole = "head" | "trail" | "via" | "neighbor" | "outer";
export type EdgeRole = "trail" | "via" | "link" | "outer" | "cross";
export type LabelSide = "right" | "left" | "below" | "above" | "none";

export type SceneNode = {
  key: string;
  type: string;
  bed: BedId;
  x: number;
  y: number;
  /** Mark radius. It follows the number of served relationships the record has, within a narrow range. */
  r: number;
  role: NodeRole;
  /** 1-based position on the trail. */
  step: number | null;
  /** The record this one is drawn as linked to. */
  anchor: string | null;
  /** The served relationships joining it to its anchor. Never empty for a linked record. */
  edges: string[];
  /** Where its name is written. */
  label: LabelSide;
};

/** `lane` separates two or more relationships between the same pair of records; it is 0 for a single one. */
export type SceneEdge = { id: string; a: string; b: string; evidenceClass: EvidenceClass; role: EdgeRole; lane: number };
/** Linked records left undrawn. `count` is exact. `bed` is null when the count spans every category. */
export type SceneMore = { id: string; bed: BedId | null; x: number; y: number; count: number; anchor: string; label: "right" | "left" };
export type Box = { x0: number; y0: number; x1: number; y1: number };

export type Scene = {
  mode: "opening" | "focus";
  /** Changes whenever the layout does, so a view can tell a new scene from a redraw. */
  id: string;
  /** The record at the centre. */
  head: string;
  nodes: SceneNode[];
  edges: SceneEdge[];
  more: SceneMore[];
  /** Linked records whose own relationships are drawn. */
  expanded: string[];
  bounds: Box;
  /** What the view frames at rest. */
  frame: Box;
  /** Relationships of the current record left out by the evidence-class filter. */
  hiddenByClass: number;
  /** Relationships of the current record that lead back to a record already on the trail. */
  onTrail: number;
};

export type FocusOptions = {
  show: ClassFilter;
  /** Draw one category only, and more of it. */
  bed: BedId | null;
  /** Linked records whose own relationships are drawn as well. */
  expand: readonly string[];
  compact: boolean;
};
export type OpeningOptions = { compact: boolean };

/** Most linked records drawn at once, most of an expanded record's, and how many the opening expands. */
export const FOCUS_CAP = { wide: 16, oneBed: 22, compact: 6, outer: 5, opening: 6 } as const;

const TAU = Math.PI * 2;
const LABEL_W = 200;
/** Where the first linked record goes when nothing leads in, and the arc kept clear around the way in. */
const START = -2.2;
const GAP = 0.44;
const VIA_ANGLE = 2.5;

const degree = (index: GraphIndex, key: string) => index.adjacency.get(key)?.length ?? 0;
const sized = (index: GraphIndex, key: string, lo = 4, hi = 8.5) => Math.min(hi, lo + Math.sqrt(degree(index, key)) * 0.7);
const cls = (index: GraphIndex, id: string): EvidenceClass => index.edges.get(id)?.evidenceClass ?? "structural_reference";
const passes = (show: ClassFilter, c: EvidenceClass) => show === "all" || (show === "evidenced") === (c === "evidenced_relationship");

/** A fixed fraction in [0, 1) for a key, so irregular spacing is the same on every draw. */
function fraction(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10007) / 10007;
}

/** A name is written on the side facing away from the record it is linked to. */
function sideOf(a: number): Exclude<LabelSide, "none"> {
  const c = Math.cos(a);
  return Math.abs(c) >= 0.5 ? (c > 0 ? "right" : "left") : Math.sin(a) > 0 ? "below" : "above";
}

function boundsOf(nodes: readonly SceneNode[], extra: readonly SceneMore[] = []): Box {
  const b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const take = (x0: number, y0: number, x1: number, y1: number) => {
    b.x0 = Math.min(b.x0, x0);
    b.y0 = Math.min(b.y0, y0);
    b.x1 = Math.max(b.x1, x1);
    b.y1 = Math.max(b.y1, y1);
  };
  for (const n of nodes) {
    const w = n.role === "outer" ? LABEL_W * 0.8 : LABEL_W;
    if (n.label === "right") take(n.x - 16, n.y - 20, n.x + w, n.y + 20);
    else if (n.label === "left") take(n.x - w, n.y - 20, n.x + 16, n.y + 20);
    else if (n.label === "below") take(n.x - w / 2, n.y - 16, n.x + w / 2, n.y + (n.role === "head" ? 78 : 48));
    else if (n.label === "above") take(n.x - w / 2, n.y - 48, n.x + w / 2, n.y + 16);
    else take(n.x - 14, n.y - 14, n.x + 14, n.y + 14);
  }
  for (const e of extra) take(e.label === "right" ? e.x - 10 : e.x - 110, e.y - 14, e.label === "right" ? e.x + 110 : e.x + 10, e.y + 14);
  if (!Number.isFinite(b.x0)) return { x0: -200, y0: -200, x1: 200, y1: 200 };
  return b;
}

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

type Point = readonly [number, number];
type Slot = { x: number; y: number; a: number } & ({ kind: "record"; bed: BedId; key: string; ids: string[] } | { kind: "more"; bed: BedId | null; count: number });
type Ring = { slots: Slot[]; shown: Map<string, string[]>; hidden: number; undrawn: Map<string, BedId> };
type RingOptions = { show: ClassFilter; bed: BedId | null; compact: boolean };

/**
 * The records linked to `head`, placed around it. Categories take consecutive arcs, in a fixed order, and each
 * takes one record in turn until the cap is met, so a small category is never crowded out by a large one. Order
 * within a category is the served order. The arc around `inbound` (the direction of the step before) stays clear.
 */
function ring(index: GraphIndex, head: string, at: Point, inbound: number | null, skip: ReadonlySet<string>, avoid: readonly Point[], o: RingOptions): Ring {
  const { shown, hidden } = linked(index, head, o.show);
  const fan = new Map<BedId, string[]>(BEDS.map((b) => [b.id, []]));
  for (const k of shown.keys()) if (!skip.has(k)) fan.get(bedOf(typeOfKey(k)))?.push(k);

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

  type Item = { w: number; gap: number } & ({ kind: "record"; bed: BedId; key: string } | { kind: "more"; bed: BedId | null; count: number });
  const items: Item[] = [];
  const undrawn = new Map<string, BedId>();
  let rest = 0;
  beds.forEach((b, bi) => {
    const all = fan.get(b) as string[];
    const n = take.get(b) as number;
    all.slice(0, n).forEach((key, i) => items.push({ kind: "record", bed: b, key, w: 1, gap: i === 0 && bi > 0 ? 0.55 : 0 }));
    all.slice(n).forEach((key) => undrawn.set(key, b));
    if (all.length > n) {
      if (o.compact) rest += all.length - n;
      else items.push({ kind: "more", bed: b, count: all.length - n, w: 0.7, gap: 0 });
    }
  });
  if (o.bed) for (const b of BEDS) if (b.id !== o.bed) (fan.get(b.id) as string[]).forEach((key) => undrawn.set(key, b.id));
  if (rest > 0) items.push({ kind: "more", bed: null, count: rest, w: 0.7, gap: 0.3 });

  const n = items.length;
  const closing = inbound === null && beds.length > 1 ? 0.55 : 0;
  const total = items.reduce((s, it) => s + it.w + it.gap, 0) + closing;
  const start = inbound === null ? START : inbound + GAP;
  const span = inbound === null ? TAU : TAU - 2 * GAP;
  const tiers = n <= 6 ? [0, 0.6] : n <= 12 ? [0, 1, 0.4] : [0, 1.15, 2.1, 0.55, 1.65];
  const reach = o.compact ? 128 : n > 12 ? 214 : 204;
  const step = o.compact ? 50 : 76;
  const [sx, sy] = o.compact ? [0.68, 1.1] : [1, 1];

  const slots: Slot[] = [];
  let cum = 0;
  items.forEach((it, i) => {
    cum += it.gap;
    const name = it.kind === "record" ? it.key : `${head}|${it.bed ?? "all"}`;
    const a = start + ((cum + it.w / 2) / total) * span + (fraction(name) - 0.5) * 0.16 * (span / Math.max(total, 4));
    cum += it.w;
    let r = reach + tiers[i % tiers.length] * step + (fraction(`r${name}`) - 0.5) * 24;
    if (it.kind === "more") r = reach + step * 0.2;
    let x = at[0] + sx * r * Math.cos(a);
    let y = at[1] + sy * r * Math.sin(a);
    // A step already on the trail keeps its place; a linked record that would land on it moves outward.
    for (let tries = 0; tries < 3 && avoid.some((p) => Math.hypot(p[0] - x, p[1] - y) < 84); tries++) {
      r += step;
      x = at[0] + sx * r * Math.cos(a);
      y = at[1] + sy * r * Math.sin(a);
    }
    if (it.kind === "record") slots.push({ kind: "record", bed: it.bed, key: it.key, ids: shown.get(it.key) as string[], x, y, a });
    else slots.push({ kind: "more", bed: it.bed, count: it.count, x, y, a });
  });
  return { slots, shown, hidden, undrawn };
}

/** Where a record linked to the ring's centre is drawn: its own place, or the count that stands for it. */
function placeIn(r: Ring, key: string, at: Point, inbound: number | null): Point {
  const own = r.slots.find((s) => s.kind === "record" && s.key === key);
  if (own) return [own.x, own.y];
  const bed = r.undrawn.get(key);
  const stand = r.slots.find((s) => s.kind === "more" && (s.bed === bed || s.bed === null));
  if (stand) return [stand.x, stand.y];
  const a = (inbound ?? START) + Math.PI;
  return [at[0] + 250 * Math.cos(a), at[1] + 250 * Math.sin(a)];
}

function network(index: GraphIndex, trail: Trail, o: FocusOptions, mode: Scene["mode"]): Scene {
  const head = currentKey(trail) as string;
  const last = trail.keys.length - 1;
  const base: RingOptions = { show: "all", bed: null, compact: o.compact };

  // The trail's path. Each step sits where it was drawn as a linked record of the step before it.
  const pos: Point[] = [[0, 0]];
  const inbound: (number | null)[] = [trail.via ? VIA_ANGLE : null];
  for (let i = 1; i <= last; i++) {
    const skip = new Set(trail.keys.slice(0, i));
    if (trail.via) skip.add(trail.via);
    const p = placeIn(ring(index, trail.keys[i - 1], pos[i - 1], inbound[i - 1], skip, pos.slice(0, i - 1), base), trail.keys[i], pos[i - 1], inbound[i - 1]);
    pos.push(p);
    inbound.push(Math.atan2(pos[i - 1][1] - p[1], pos[i - 1][0] - p[0]));
  }

  const nodes: SceneNode[] = [];
  const edges: SceneEdge[] = [];
  const more: SceneMore[] = [];
  const drawnEdges = new Set<string>();
  const link = (id: string, a: string, b: string, role: EdgeRole) => {
    if (drawnEdges.has(id)) return;
    drawnEdges.add(id);
    edges.push({ id, a, b, evidenceClass: cls(index, id), role, lane: 0 });
  };

  trail.keys.forEach((key, i) => {
    const type = typeOfKey(key);
    const next = pos[i + 1];
    const label: LabelSide = i === last ? "below" : sideOf(Math.atan2(pos[i][1] - next[1], pos[i][0] - next[0]));
    nodes.push({ key, type, bed: bedOf(type), x: pos[i][0], y: pos[i][1], r: i === last ? 12 : 6, role: i === last ? "head" : "trail", step: mode === "opening" ? null : i + 1, anchor: i ? trail.keys[i - 1] : null, edges: i ? [trail.hops[i - 1]] : [], label });
    if (i) link(trail.hops[i - 1], trail.keys[i - 1], key, "trail");
  });
  if (trail.via) {
    const first = trail.keys[0];
    const c = (index.adjacency.get(trail.via) ?? []).find((x) => x.other === first);
    const d = o.compact ? 96 : 150;
    nodes.push({ key: trail.via, type: typeOfKey(trail.via), bed: "context", x: d * Math.cos(VIA_ANGLE), y: d * Math.sin(VIA_ANGLE), r: 5, role: "via", step: null, anchor: first, edges: c ? [c.edge.id] : [], label: sideOf(VIA_ANGLE) });
    if (c) link(c.edge.id, trail.via, first, "via");
  }

  const skip = new Set(trail.keys);
  if (trail.via) skip.add(trail.via);
  const here = pos[last];
  const around = ring(index, head, here, inbound[last], skip, pos.slice(0, last), { show: o.show, bed: o.bed, compact: o.compact });
  const angle = new Map<string, number>();
  for (const s of around.slots) {
    if (s.kind === "more") {
      more.push({ id: `more|${head}|${s.bed ?? "all"}`, bed: s.bed, x: s.x, y: s.y, count: s.count, anchor: head, label: Math.cos(s.a) >= 0 ? "right" : "left" });
      continue;
    }
    const type = typeOfKey(s.key);
    angle.set(s.key, s.a);
    nodes.push({ key: s.key, type, bed: s.bed, x: s.x, y: s.y, r: sized(index, s.key), role: "neighbor", step: null, anchor: head, edges: s.ids, label: sideOf(s.a) });
    for (const id of s.ids) link(id, head, s.key, "link");
  }
  const onTrail = [...around.shown.keys()].filter((k) => trail.keys.includes(k)).length;

  // Expanded records: each one's own relationships, drawn outward from it and away from the centre.
  const inScene = new Set(nodes.map((n) => n.key));
  const expanded: string[] = [];
  if (!o.compact)
    for (const key of o.expand) {
      const at = nodes.find((n) => n.key === key && n.role === "neighbor");
      if (!at || expanded.includes(key)) continue;
      const links = linked(index, key, o.show).shown;
      const out = [...links.keys()].filter((k) => !inScene.has(k));
      const list = out.slice(0, FOCUS_CAP.outer);
      const rows = list.length + (out.length > list.length ? 1 : 0);
      const theta = angle.get(key) as number;
      const span = Math.min(2.2, 0.52 * (rows - 1));
      const place = (j: number, name: string): [number, number, number] => {
        const a = theta + (rows > 1 ? -span / 2 + (span * j) / (rows - 1) : 0);
        let d = 124 + (j % 2) * 50 + fraction(name) * 18;
        let x = at.x + d * Math.cos(a);
        let y = at.y + d * Math.sin(a);
        for (let tries = 0; tries < 3 && nodes.some((n) => Math.hypot(n.x - x, n.y - y) < 46); tries++) {
          d += 46;
          x = at.x + d * Math.cos(a);
          y = at.y + d * Math.sin(a);
        }
        return [x, y, a];
      };
      list.forEach((k, j) => {
        const ids = links.get(k) as string[];
        const type = typeOfKey(k);
        const [x, y, a] = place(j, k);
        nodes.push({ key: k, type, bed: bedOf(type), x, y, r: sized(index, k, 3, 5.5), role: "outer", step: null, anchor: key, edges: ids, label: sideOf(a) });
        inScene.add(k);
        for (const id of ids) link(id, key, k, "outer");
      });
      if (out.length > list.length) {
        const [x, y, a] = place(list.length, `${key}|more`);
        more.push({ id: `more|${key}|all`, bed: null, x, y, count: out.length - list.length, anchor: key, label: Math.cos(a) >= 0 ? "right" : "left" });
      }
      expanded.push(key);
    }

  // Every other served relationship between two records already drawn is a relationship too. A context record
  // is drawn against the one record it was reached from: a shared classification does not link records.
  for (const n of nodes) {
    if (isContextType(n.type)) continue;
    for (const c of index.adjacency.get(n.key) ?? []) {
      if (!inScene.has(c.other) || isContextType(typeOfKey(c.other)) || !passes(o.show, c.edge.evidenceClass)) continue;
      link(c.edge.id, c.edge.from, c.edge.to, "cross");
    }
  }
  const pairs = new Map<string, SceneEdge[]>();
  for (const e of edges) {
    const k = e.a < e.b ? `${e.a}|${e.b}` : `${e.b}|${e.a}`;
    const list = pairs.get(k);
    if (list) list.push(e);
    else pairs.set(k, [e]);
  }
  for (const list of pairs.values()) if (list.length > 1) list.forEach((e, i) => (e.lane = (i - (list.length - 1) / 2) * (e.a < e.b ? 1 : -1)));

  const b = boundsOf(nodes, more);
  const bounds = { x0: b.x0 - 24, y0: b.y0 - 24, x1: b.x1 + 24, y1: b.y1 + 24 };
  // The view rests on the current record, what is drawn around it and the step before it. Earlier steps stay
  // where they were, on the field and in the trail bar.
  const near = nodes.filter((n) => n.role !== "trail" || n.step === last);
  const f = boundsOf(near, more);
  const frame = { x0: f.x0 - 20, y0: f.y0 - 28, x1: f.x1 + 20, y1: f.y1 + 28 };
  return {
    mode,
    id: `${mode}|${trail.keys.join("~")}|${trail.via ?? ""}|${o.show}|${o.bed ?? ""}|${expanded.join(",")}|${o.compact ? "c" : "w"}`,
    head,
    nodes,
    edges,
    more,
    expanded,
    bounds,
    frame,
    hiddenByClass: around.hidden,
    onTrail,
  };
}

/** The current record, the records linked to it, the expanded ones' own relationships and the trail behind. */
export const focusScene = (index: GraphIndex, trail: Trail, o: FocusOptions): Scene => network(index, trail, o, "focus");

/**
 * The opening: the same composition around one record, before any investigation has begun. Linked records with
 * relationships of their own are expanded, spread evenly around the centre, up to a stated number.
 */
export function openingScene(index: GraphIndex, focal: string, o: OpeningOptions): Scene {
  const trail = startTrail(focal);
  const first = ring(index, focal, [0, 0], null, new Set([focal]), [], { show: "all", bed: null, compact: o.compact });
  const drawn = new Set<string>([focal, ...first.slots.flatMap((s) => (s.kind === "record" ? [s.key] : []))]);
  const open = first.slots.flatMap((s) => (s.kind === "record" && !isContextType(typeOfKey(s.key)) && (index.adjacency.get(s.key) ?? []).some((c) => !drawn.has(c.other)) ? [s.key] : []));
  const n = Math.min(open.length, FOCUS_CAP.opening);
  const expand = Array.from({ length: n }, (_, i) => open[Math.floor((i * open.length) / n)]);
  return network(index, trail, { show: "all", bed: null, expand, compact: o.compact }, "opening");
}
