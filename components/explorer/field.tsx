"use client";

/**
 * The atlas field: one canvas that draws a scene from `lib/explorer/atlas` and lets the reader move through it.
 *
 * It draws only what the scene holds. Every line is one served relationship, solid for an evidenced one and
 * broken for a structural one; colour names a record's category. Nothing here places, ranks or joins records.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { BedId, Scene, SceneEdge, SceneMore, SceneNode } from "@/lib/explorer/atlas";
import { summarize } from "@/lib/explorer/describe";
import { EVIDENCE_CLASS_LABELS, nodeTypeLabel, relationshipPhrase } from "@/lib/explorer/graph";
import type { Bundle } from "@/lib/explorer/load";
import { ACTION_HINTS } from "@/lib/explorer/sheet";
import { formatDate } from "@/lib/format";
import { ClassMark } from "./panels";

export type FieldPad = { l: number; r: number; t: number; b: number };

export type FieldProps = {
  bundle: Bundle;
  scene: Scene;
  compact: boolean;
  pad: FieldPad;
  /** The relationship whose evidence is open. */
  evidence: string | null;
  /** Whether a linked record's own relationships can be drawn and put away here. */
  canExpand: boolean;
  onActivate: (node: SceneNode) => void;
  onEdge: (edge: SceneEdge) => void;
  onExpand: (key: string) => void;
  onMore: (more: SceneMore) => void;
  say: (text: string) => void;
};

type P = { x: number; y: number };
type View = { k: number; x: number; y: number };
type Rect = { x0: number; y0: number; x1: number; y1: number };
type Card = { scene: string; x: number; y: number; up: boolean } & ({ kind: "node"; key: string; pinned: boolean } | { kind: "edge"; id: string });

// The site's plaster ground, graphite ink and malachite accent (app/globals.css); the stage background in atlas.css matches `ground`.
const INK = { ground: "#f6f5f1", text: "#1b1e21", soft: "#3a3f44", muted: "#555b61", note: "#555b61", faint: "#61666c", line: "#1b1e21", accent: "#1f5c4d", hot: "#143f35" };
export const BED_TONE: Record<BedId, string> = { policy: "#3562ad", capital: "#8a5e0e", execution: "#7d3d83", context: "#5f656b" };

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const rgba = (hex: string, a: number) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;

/** The line drawn for a relationship, as points, so drawing and hit-testing agree. */
function arc(a: P, b: P, off: number): P[] {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const d = Math.hypot(dx, dy) || 1;
  const c = { x: (a.x + b.x) / 2 - (dy / d) * off, y: (a.y + b.y) / 2 + (dx / d) * off };
  const pts: P[] = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const u = 1 - t;
    pts.push({ x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y });
  }
  return pts;
}

function nearLine(pts: P[], x: number, y: number): number {
  let best = Infinity;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    const [dx, dy] = [b.x - a.x, b.y - a.y];
    const t = clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    best = Math.min(best, Math.hypot(x - (a.x + t * dx), y - (a.y + t * dy)));
  }
  return best;
}

type Mutable = {
  view: View;
  from: View | null;
  to: View | null;
  t0: number;
  dur: number;
  prev: Map<string, P>;
  pos: Map<string, P>;
  scr: Map<string, P>;
  boxes: Map<string, Rect>;
  lines: { edge: SceneEdge; pts: P[] }[];
  mores: { more: SceneMore; box: Rect }[];
  w: number;
  h: number;
  moved: boolean;
  hover: string | null;
  hoverEdge: string | null;
  cursor: string | null;
  raf: number;
  text: string;
  serif: string;
  cut: Map<string, string[]>;
  pointers: Map<number, P>;
  down: { x: number; y: number; drag: boolean; pinch: number } | null;
};

const fresh = (): Mutable => ({
  view: { k: 1, x: 0, y: 0 },
  from: null,
  to: null,
  t0: 0,
  dur: 0,
  prev: new Map(),
  pos: new Map(),
  scr: new Map(),
  boxes: new Map(),
  lines: [],
  mores: [],
  w: 0,
  h: 0,
  moved: false,
  hover: null,
  hoverEdge: null,
  cursor: null,
  raf: 0,
  text: "sans-serif",
  serif: "serif",
  cut: new Map(),
  pointers: new Map(),
  down: null,
});

/**
 * The room a record's name is expected to take around its mark, in screen units. An estimate from the length of
 * the name: names are measured when they are drawn, and the view is framed before that.
 */
function reach(n: SceneNode, len: number, compact: boolean): { l: number; r: number; t: number; b: number } {
  const head = n.role === "head";
  const widest = head ? (compact ? 190 : 260) : n.role === "outer" ? (compact ? 120 : 210) : compact ? 132 : 260;
  const w = n.label === "none" ? 0 : Math.min(widest, Math.max(head ? 120 : 104, len * (head ? 8.8 : 7))) * 1.06;
  const gap = n.r + (head ? 17 : 8);
  const tall = head ? 58 : 34;
  if (n.label === "right") return { l: n.r + 4, r: gap + w, t: tall / 2, b: tall / 2 };
  if (n.label === "left") return { l: gap + w, r: n.r + 4, t: tall / 2, b: tall / 2 };
  if (n.label === "below") return { l: w / 2, r: w / 2, t: n.r + 4, b: gap + tall };
  if (n.label === "above") return { l: w / 2, r: w / 2, t: gap + tall, b: n.r + 4 };
  return { l: n.r + 4, r: n.r + 4, t: n.r + 4, b: n.r + 4 };
}

/**
 * Where the view rests for a scene. The scale is the largest at which the records and their names fill the room
 * the panels leave. A trail short enough to read whole is framed whole; a longer one is framed on the current
 * record and what is drawn around it.
 */
function rest(scene: Scene, w: number, h: number, pad: FieldPad, compact: boolean, nameLength: (key: string) => number): View {
  const [aw, ah] = [Math.max(80, w - pad.l - pad.r), Math.max(80, h - pad.t - pad.b)];
  const edge = compact ? 6 : 14;
  const [least, most] = compact ? [0.62, 1.3] : [0.5, 1.45];
  const frameOn = (box: Scene["frame"]): View => {
    const within = (x: number, y: number) => x >= box.x0 && x <= box.x1 && y >= box.y0 && y <= box.y1;
    const marks = scene.nodes.filter((n) => within(n.x, n.y)).map((n) => ({ n, e: reach(n, nameLength(n.key), compact) }));
    const counts = scene.more.filter((m) => within(m.x, m.y));
    const span = (k: number): Rect => {
      const r = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
      for (const { n, e } of marks) {
        r.x0 = Math.min(r.x0, n.x * k - e.l);
        r.x1 = Math.max(r.x1, n.x * k + e.r);
        r.y0 = Math.min(r.y0, n.y * k - e.t);
        r.y1 = Math.max(r.y1, n.y * k + e.b);
      }
      for (const m of counts) {
        r.x0 = Math.min(r.x0, m.x * k - (m.label === "left" ? 96 : 8));
        r.x1 = Math.max(r.x1, m.x * k + (m.label === "left" ? 8 : 96));
        r.y0 = Math.min(r.y0, m.y * k - 12);
        r.y1 = Math.max(r.y1, m.y * k + 12);
      }
      return r;
    };
    if (!marks.length) return { k: 1, x: pad.l + aw / 2 - ((box.x0 + box.x1) / 2), y: pad.t + ah / 2 - ((box.y0 + box.y1) / 2) };
    const fits = (k: number) => {
      const r = span(k);
      return r.x1 - r.x0 <= aw - edge * 2 && r.y1 - r.y0 <= ah - edge * 2;
    };
    let [lo, hi] = [least, most];
    if (fits(hi)) lo = hi;
    else for (let i = 0; i < 16; i++) {
      const mid = (lo + hi) / 2;
      if (fits(mid)) lo = mid;
      else hi = mid;
    }
    const r = span(lo);
    return { k: lo, x: pad.l + aw / 2 - (r.x0 + r.x1) / 2, y: pad.t + ah / 2 - (r.y0 + r.y1) / 2 };
  };
  const whole = frameOn(scene.bounds);
  return whole.k >= 0.8 ? whole : frameOn(scene.frame);
}

export function Field(props: FieldProps) {
  const { bundle, scene, compact, pad, evidence, canExpand, onActivate, onEdge, onExpand, onMore, say } = props;
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef(props);
  const mut = useRef<Mutable | null>(null);
  const hideTimer = useRef(0);
  const [card, setCard] = useState<Card | null>(null);

  const M = () => (mut.current ??= fresh());
  const nameLength = (key: string) => summarize(live.current.bundle, key).title.length;

  const drawRef = useRef<(now: number) => void>(() => {});
  const draw = useCallback((now: number) => {
    const s = mut.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!s || !cv || !ctx || !s.w) return;
    s.raf = 0;
    const p = live.current;
    const sc = p.scene;
    const idx = p.bundle.index;
    const dpr = window.devicePixelRatio || 1;

    let e = 1;
    if (s.dur > 0) {
      const t = Math.min(1, (now - s.t0) / s.dur);
      e = 1 - Math.pow(1 - t, 3);
      if (s.from && s.to) s.view = { k: mix(s.from.k, s.to.k, e), x: mix(s.from.x, s.to.x, e), y: mix(s.from.y, s.to.y, e) };
      if (t >= 1) {
        s.dur = 0;
        if (s.to) s.view = s.to;
        s.from = s.to = null;
        e = 1;
      }
    }
    const { k, x: vx, y: vy } = s.view;
    const [W, H] = [s.w, s.h];
    const X = (wx: number) => wx * k + vx;
    const Y = (wy: number) => wy * k + vy;
    const ts = clamp(k, 0.84, 1.12);
    const rk = clamp(k, 0.72, 1.2);

    const F = (px: number, weight = 400) => `${weight} ${(px * ts).toFixed(2)}px ${s.text}`;
    // Record names are set in the publication serif; kinds, relationships and counts stay in the compact interface face.
    const N = (px: number, weight = 400) => `${weight} ${(px * ts).toFixed(2)}px ${s.serif}`;
    const spaced = (em: number) => {
      (ctx as unknown as { letterSpacing?: string }).letterSpacing = `${em}em`;
    };
    /** A title cut to fit `max`, on one or two lines. */
    const fit = (id: string, text: string, font: string, max: number, lines: 1 | 2): string[] => {
      const key = `${font}|${Math.round(max / 4)}|${lines}|${id}`;
      const hit = s.cut.get(key);
      if (hit) return hit;
      ctx.font = font;
      const cutTo = (t: string) => {
        if (ctx.measureText(t).width <= max) return t;
        let [lo, hi] = [0, t.length];
        while (lo < hi) {
          const mid = (lo + hi + 1) >> 1;
          if (ctx.measureText(`${t.slice(0, mid).trimEnd()}…`).width <= max) lo = mid;
          else hi = mid - 1;
        }
        return lo > 2 ? `${t.slice(0, lo).trimEnd()}…` : "";
      };
      let out: string[];
      if (lines === 1 || ctx.measureText(text).width <= max) out = [cutTo(text)];
      else {
        const words = text.split(" ");
        let first = "";
        let i = 0;
        for (; i < words.length; i++) {
          const next = first ? `${first} ${words[i]}` : words[i];
          if (ctx.measureText(next).width > max) break;
          first = next;
        }
        out = first ? [first, cutTo(words.slice(i).join(" "))] : [cutTo(text)];
      }
      if (s.cut.size > 5000) s.cut.clear();
      s.cut.set(key, out);
      return out;
    };
    const write = (text: string, x: number, y: number, font: string, color: string, align: CanvasTextAlign = "left", alpha = 1) => {
      if (!text) return 0;
      ctx.font = font;
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
      ctx.globalAlpha = 1;
      return ctx.measureText(text).width;
    };

    /* ---- ground ---- */
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = INK.ground;
    ctx.fillRect(0, 0, W, H);
    // A fine lattice that moves with the records, so panning and zooming read as movement through one space.
    let step = 56 * k;
    while (step < 30) step *= 2;
    ctx.fillStyle = "rgba(27,30,33,.13)";
    for (let gx = ((vx % step) + step) % step; gx < W; gx += step) for (let gy = ((vy % step) + step) % step; gy < H; gy += step) ctx.fillRect(gx - 0.5, gy - 0.5, 1, 1);

    /* ---- where each record is this frame ---- */
    const scr = new Map<string, P>();
    const alpha = new Map<string, number>();
    const byKey = new Map<string, SceneNode>();
    for (const n of sc.nodes) {
      let [wx, wy, a] = [n.x, n.y, 1];
      if (e < 1) {
        const f = s.prev.get(n.key);
        const g = f ?? (n.anchor ? s.prev.get(n.anchor) : undefined);
        if (g) [wx, wy] = [mix(g.x, n.x, e), mix(g.y, n.y, e)];
        if (!f) a = e;
      }
      scr.set(n.key, { x: X(wx), y: Y(wy) });
      alpha.set(n.key, a);
      byKey.set(n.key, n);
    }
    s.scr = scr;
    const hover = s.hover ?? s.cursor;
    const R = (n: SceneNode) => n.r * rk;
    const expanded = new Set(sc.expanded);

    // Pointing at a record brings forward the records it has a relationship with; the rest step back.
    const lit = new Set<string>();
    if (hover && byKey.has(hover)) {
      lit.add(hover);
      for (const ed of sc.edges) if (ed.a === hover || ed.b === hover) lit.add(ed.a).add(ed.b);
    }
    const quiet = (n: SceneNode) => (lit.size > 1 && !lit.has(n.key) ? 0.4 : 1);

    /* ---- names: each is written where it is clear of the names and marks already placed ---- */
    type Label = { lines: string[]; font: string; color: string; K: string; rel: string; kw: number; align: CanvasTextAlign; x: number; y: number; ky: number; lh: number; w: number; box: Rect };
    const labels = new Map<string, Label>();
    const boxes = new Map<string, Rect>();
    const kindFont = F(10, 600);
    const relFont = F(11.5);
    for (const n of sc.nodes) {
      const q = scr.get(n.key) as P;
      const r = R(n) + 5;
      boxes.set(n.key, { x0: q.x - r, y0: q.y - r, x1: q.x + r, y1: q.y + r });
    }
    const over = (a: Rect, b: Rect) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
    const taken: Rect[] = [];
    // A stated remainder keeps its place: no name is set over it.
    for (const m of sc.more) {
      const [mx, my] = [X(m.x), Y(m.y)];
      taken.push(m.label === "left" ? { x0: mx - 96, y0: my - 11, x1: mx + 7, y1: my + 11 } : { x0: mx - 7, y0: my - 11, x1: mx + 96, y1: my + 11 });
    }
    const clear = (b: Rect, self: string) => {
      for (const t of taken) if (over(b, t)) return false;
      for (const n of sc.nodes) {
        if (n.key === self) continue;
        const q = scr.get(n.key) as P;
        const r = R(n) + 2;
        if (b.x0 < q.x + r && b.x1 > q.x - r && b.y0 < q.y + r && b.y1 > q.y - r) return false;
      }
      return true;
    };
    // A name is set in full on two lines where there is room, then on one line, then short.
    const compose = (n: SceneNode, side: "right" | "left" | "below" | "above", cut: 0 | 1 | 2 = 0): Label => {
      const tight = cut === 2;
      const q = scr.get(n.key) as P;
      const strong = n.role === "head";
      const small = n.role === "outer";
      const font = strong ? N(p.compact ? 16 : 18, 500) : small ? N(p.compact ? 12.5 : 13.5, 400) : N(p.compact ? 13.5 : 14.5, 500);
      const max = (strong ? (p.compact ? 190 : 260) : small ? (p.compact ? 120 : 250) : p.compact ? 132 : 260) * ts * (tight ? 0.58 : 1);
      const lines = fit(tight ? `${n.key}|tight` : n.key, summarize(p.bundle, n.key).title, font, max, strong || (cut === 0 && !small && !p.compact) ? 2 : 1);
      ctx.font = font;
      let w = Math.max(...lines.map((l) => ctx.measureText(l).width), 24);
      const edge = n.edges[0] ? idx.edges.get(n.edges[0]) : undefined;
      let [K, rel, kw] = ["", "", 0];
      if (!small && !tight && k >= 0.5) {
        K = (n.role === "via" ? "Found through" : n.step && n.role !== "neighbor" ? `${String(n.step).padStart(2, "0")}  ${nodeTypeLabel(n.type)}` : nodeTypeLabel(n.type)).toUpperCase();
        ctx.font = kindFont;
        spaced(0.07);
        kw = ctx.measureText(K).width;
        spaced(0);
        const phrase = n.role === "neighbor" && edge && n.anchor ? `${relationshipPhrase(edge.type, edge.from === n.key ? "out" : "in")}${n.edges.length > 1 ? ` +${n.edges.length - 1}` : ""}` : n.role === "via" ? nodeTypeLabel(n.type).toLowerCase() : "";
        // The relationship is named whole or left to the card: a clipped phrase says nothing.
        ctx.font = relFont;
        rel = phrase && ctx.measureText(`·  ${phrase}`).width <= max - kw - 7 ? `·  ${phrase}` : "";
        w = Math.max(w, kw + (rel ? ctx.measureText(rel).width + 7 : 0));
      }
      const lh = (strong ? (p.compact ? 19.5 : 21.5) : p.compact ? 16.5 : 17.5) * ts;
      const tall = lines.length * lh + (K ? 14 * ts : 0);
      const gap = R(n) + (strong ? 17 : 8);
      const align: CanvasTextAlign = side === "right" ? "left" : side === "left" ? "right" : "center";
      const x = side === "right" ? q.x + gap : side === "left" ? q.x - gap : q.x;
      const y0 = side === "below" ? q.y + gap : side === "above" ? q.y - gap - tall : q.y - tall / 2;
      const x0 = align === "left" ? x : align === "right" ? x - w : x - w / 2;
      return {
        lines,
        font,
        color: strong ? INK.text : n.role === "outer" || n.role === "via" ? INK.soft : INK.text,
        K,
        rel,
        kw,
        align,
        x,
        y: y0 + lh / 2,
        ky: y0 + lines.length * lh + 6 * ts,
        lh,
        w,
        box: { x0: x0 - 5, y0: y0 - 3, x1: x0 + w + 5, y1: y0 + tall + 3 },
      };
    };
    const rank = (n: SceneNode) => (n.role === "head" ? 0 : n.key === hover ? 1 : n.role === "trail" ? 2 : n.role === "via" ? 3 : n.role === "neighbor" ? 4 : 5);
    for (const n of sc.nodes.filter((x) => x.label !== "none").sort((a, b) => rank(a) - rank(b))) {
      const pref = n.label as "right" | "left" | "below" | "above";
      const sides = pref === "right" ? ([pref, "below", "above", "left"] as const) : pref === "left" ? ([pref, "below", "above", "right"] as const) : pref === "below" ? ([pref, "right", "left", "above"] as const) : ([pref, "right", "left", "below"] as const);
      let pick: Label | null = null;
      let first: Label | null = null;
      for (const side of sides) {
        const l = compose(n, side);
        first ??= l;
        if (clear(l.box, n.key)) {
          pick = l;
          break;
        }
      }
      // A record with no clear place for its full name takes one line, then a shorter one, before it goes unnamed.
      for (const cut of [1, 2] as const) {
        if (pick || (cut === 1 ? (first?.lines.length ?? 1) < 2 || n.role === "head" : n.role !== "neighbor")) continue;
        for (const side of sides) {
          const l = compose(n, side, cut);
          if (clear(l.box, n.key)) {
            pick = l;
            break;
          }
        }
      }
      // The current record, the trail and the record pointed at are always named. Another record whose name has
      // no clear place is named on pointing or by zooming in.
      const l = pick ?? (rank(n) <= 2 ? first : null);
      if (!l) continue;
      labels.set(n.key, l);
      taken.push(l.box);
      const b = boxes.get(n.key) as Rect;
      boxes.set(n.key, { x0: Math.min(b.x0, l.box.x0), y0: Math.min(b.y0, l.box.y0), x1: Math.max(b.x1, l.box.x1), y1: Math.max(b.y1, l.box.y1) });
    }
    s.boxes = boxes;

    /* ---- relationships: one straight line each ---- */
    const paint = (pts: P[], cls: string, width: number, a: number, color: string, part: number) => {
      ctx.beginPath();
      if (pts.length === 2) {
        ctx.moveTo(pts[0].x, pts[0].y);
        ctx.lineTo(mix(pts[0].x, pts[1].x, part), mix(pts[0].y, pts[1].y, part));
      } else {
        const n = part < 1 ? Math.max(2, Math.ceil(pts.length * part)) : pts.length;
        for (let i = 0; i < n; i++) {
          if (i) ctx.lineTo(pts[i].x, pts[i].y);
          else ctx.moveTo(pts[i].x, pts[i].y);
        }
      }
      ctx.setLineDash(cls === "evidenced_relationship" ? [] : [4, 4]);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "butt";
      ctx.globalAlpha = a;
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.setLineDash([]);
    };
    s.lines = [];
    for (const ed of sc.edges) {
      const [a, b] = [scr.get(ed.a), scr.get(ed.b)];
      const [na, nb] = [byKey.get(ed.a), byKey.get(ed.b)];
      if (!a || !b || !na || !nb) continue;
      const [dx, dy] = [b.x - a.x, b.y - a.y];
      const d = Math.hypot(dx, dy) || 1;
      const [ra, rb] = [R(na) + (na.role === "head" ? 8 : 3), R(nb) + (nb.role === "head" ? 8 : 3)];
      if (d <= ra + rb) continue;
      const p0 = { x: a.x + (dx / d) * ra, y: a.y + (dy / d) * ra };
      const p1 = { x: b.x - (dx / d) * rb, y: b.y - (dy / d) * rb };
      // Two or more relationships between the same pair each bow to their own side, so every one can be read
      // and selected. A single relationship is a straight line.
      const pts = ed.lane === 0 ? [p0, p1] : arc(p0, p1, ed.lane * 26);
      s.lines.push({ edge: ed, pts });

      const fade = Math.min(alpha.get(ed.a) ?? 1, alpha.get(ed.b) ?? 1);
      const part = fade < 1 ? e : 1;
      const open = ed.id === p.evidence;
      const hot = ed.id === s.hoverEdge || (hover !== null && (ed.a === hover || ed.b === hover));
      if (open) paint(pts, ed.evidenceClass, 2, fade, INK.accent, part);
      else if (ed.role === "trail") paint(pts, ed.evidenceClass, 1.6, fade, INK.accent, part);
      else if (hot) paint(pts, ed.evidenceClass, 1.3, 0.95 * fade, INK.hot, part);
      else paint(pts, ed.evidenceClass, ed.role === "link" ? 1 : 0.9, (ed.role === "link" ? 0.72 : ed.role === "outer" ? 0.5 : ed.role === "via" ? 0.55 : 0.42) * Math.min(quiet(na), quiet(nb)) * fade, INK.line, part);
    }

    /* ---- records ---- */
    const ring = (x: number, y: number, r: number, color: string, width: number) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    };
    const disc = (x: number, y: number, r: number, color: string) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    };
    for (const n of sc.nodes) {
      const q = scr.get(n.key) as P;
      if (q.x < -40 || q.x > W + 40 || q.y < -40 || q.y > H + 40) continue;
      const tone = BED_TONE[n.bed];
      const r = R(n);
      ctx.globalAlpha = (alpha.get(n.key) ?? 1) * quiet(n);
      if (n.role === "head") {
        // The one soft light on the field. It marks the record everything around it is read from.
        const halo = ctx.createRadialGradient(q.x, q.y, r, q.x, q.y, r + 30);
        halo.addColorStop(0, rgba(INK.accent, 0.13));
        halo.addColorStop(1, rgba(INK.accent, 0));
        disc(q.x, q.y, r + 30, halo as unknown as string);
      }
      disc(q.x, q.y, r + 2, INK.ground);
      // A record is a ring with a filled centre; a context record is the ring alone. Small marks are solid.
      if (n.role === "outer" && n.bed !== "context") disc(q.x, q.y, r, tone);
      else {
        ring(q.x, q.y, r - 0.6, tone, n.role === "head" ? 1.6 : 1.25);
        if (n.bed !== "context") disc(q.x, q.y, Math.max(1.5, r * (n.role === "head" ? 0.56 : 0.46)), tone);
      }
      if (n.role === "head") {
        ring(q.x, q.y, r + 6, INK.accent, 1);
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          const [cx, cy] = [Math.cos((i * Math.PI) / 2), Math.sin((i * Math.PI) / 2)];
          ctx.moveTo(q.x + cx * (r + 6), q.y + cy * (r + 6));
          ctx.lineTo(q.x + cx * (r + 12), q.y + cy * (r + 12));
        }
        ctx.stroke();
      } else if (n.role === "trail") ring(q.x, q.y, r + 4, INK.accent, 1);
      else if (expanded.has(n.key)) ring(q.x, q.y, r + 4, rgba(INK.line, 0.5), 1);
      if (n.key === hover) ring(q.x, q.y, r + (n.role === "head" ? 15 : 4.5), INK.text, 1);
      ctx.globalAlpha = 1;
    }

    /* ---- words ---- */
    for (const n of sc.nodes) {
      const l = labels.get(n.key);
      if (!l || l.box.x1 < 0 || l.box.x0 > W || l.box.y1 < 0 || l.box.y0 > H) continue;
      const a = (alpha.get(n.key) ?? 1) * quiet(n);
      // A flat plate in the ground colour, so a line passing behind a name never crosses the letters.
      ctx.globalAlpha = 0.9 * a;
      ctx.fillStyle = INK.ground;
      ctx.fillRect(l.box.x0, l.box.y0, l.box.x1 - l.box.x0, l.box.y1 - l.box.y0);
      ctx.globalAlpha = 1;
      l.lines.forEach((t, i) => write(t, l.x, l.y + i * l.lh, l.font, n.key === hover ? INK.hot : l.color, l.align, a));
      if (!l.K) continue;
      ctx.font = relFont;
      const rw = l.rel ? ctx.measureText(l.rel).width + 7 : 0;
      const x0 = l.align === "left" ? l.x : l.align === "right" ? l.x - l.kw - rw : l.x - (l.kw + rw) / 2;
      spaced(0.07);
      write(l.K, x0, l.ky, kindFont, n.role === "via" ? INK.note : BED_TONE[n.bed], "left", a);
      spaced(0);
      if (l.rel) write(l.rel, x0 + l.kw + 7, l.ky, relFont, INK.note, "left", a);
    }

    // Linked records left undrawn, as an exact count. No line joins a count: it is not a relationship.
    s.mores = [];
    for (const m of sc.more) {
      const [mx, my] = [X(m.x), Y(m.y)];
      const text = m.bed ? `+${m.count} ${m.bed}` : `+${m.count} more`;
      const font = F(12, 500);
      ctx.font = font;
      const w = ctx.measureText(text).width;
      const left = m.label === "left";
      const box = left ? { x0: mx - 12 - w - 4, y0: my - 11, x1: mx + 7, y1: my + 11 } : { x0: mx - 7, y0: my - 11, x1: mx + 12 + w + 4, y1: my + 11 };
      s.mores.push({ more: m, box });
      ctx.globalAlpha = e;
      ctx.strokeStyle = m.bed ? BED_TONE[m.bed] : INK.muted;
      ctx.lineWidth = 1;
      ctx.strokeRect(Math.round(mx) - 3.5, Math.round(my) - 3.5, 7, 7);
      ctx.globalAlpha = 1;
      write(text, left ? mx - 12 : mx + 12, my + 0.5, font, INK.soft, left ? "right" : "left", e);
    }

    // The keyboard cursor.
    if (s.cursor && scr.has(s.cursor)) {
      const b = boxes.get(s.cursor) as Rect;
      ctx.strokeStyle = INK.text;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(b.x0 - 3, b.y0 - 3, b.x1 - b.x0 + 6, b.y1 - b.y0 + 6);
    }

    if (e < 1) s.raf = requestAnimationFrame((t) => drawRef.current(t));
  }, []);
  useEffect(() => {
    drawRef.current = draw;
  }, [draw]);

  const paint = useCallback(() => {
    const s = M();
    if (!s.raf) s.raf = requestAnimationFrame(draw);
  }, [draw]);

  const glide = useCallback(
    (to: View, ms = 320) => {
      const s = M();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        s.view = to;
        s.from = s.to = null;
      } else {
        s.prev = s.pos;
        s.from = { ...s.view };
        s.to = to;
        s.t0 = performance.now();
        s.dur = ms;
      }
      paint();
    },
    [paint],
  );

  useLayoutEffect(() => {
    live.current = props;
  });

  // A new scene: records move from where they were to where they now belong, and new ones grow out of the
  // record they are linked to.
  useLayoutEffect(() => {
    const s = M();
    const p = live.current;
    s.prev = s.pos;
    s.pos = new Map(p.scene.nodes.map((n) => [n.key, { x: n.x, y: n.y }]));
    s.hover = s.hoverEdge = null;
    s.moved = false;
    if (s.cursor && !s.pos.has(s.cursor)) s.cursor = p.scene.nodes.find((n) => n.role === "head")?.key ?? null;
    if (!s.w) return;
    const to = rest(p.scene, s.w, s.h, p.pad, p.compact, nameLength);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      s.view = to;
      s.from = s.to = null;
      s.dur = 0;
    } else {
      s.from = s.prev.size ? { ...s.view } : { ...to };
      s.to = to;
      s.t0 = performance.now();
      s.dur = s.prev.size ? 620 : 900;
    }
    paint();
  }, [scene.id, compact, paint]);

  // Size, fonts, wheel.
  useEffect(() => {
    const el = wrap.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const s = M();
    s.text = getComputedStyle(el).fontFamily || "sans-serif";
    s.serif = getComputedStyle(el).getPropertyValue("--at-serif").trim() || "serif";
    const size = () => {
      const r = el.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const first = !s.w;
      [s.w, s.h] = [r.width, r.height];
      cv.width = Math.round(r.width * dpr);
      cv.height = Math.round(r.height * dpr);
      if (first || !s.moved) {
        s.view = rest(live.current.scene, s.w, s.h, live.current.pad, live.current.compact, nameLength);
        s.from = s.to = null;
        if (first && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          // The first paint draws the relationships in.
          s.prev = new Map();
          s.from = { ...s.view };
          s.to = { ...s.view };
          s.t0 = performance.now();
          s.dur = 900;
        }
      }
      paint();
    };
    const ro = new ResizeObserver(size);
    ro.observe(el);
    size();
    document.fonts?.ready.then(() => {
      s.text = getComputedStyle(el).fontFamily || s.text;
      s.serif = getComputedStyle(el).getPropertyValue("--at-serif").trim() || s.serif;
      s.cut.clear();
      paint();
    });
    const wheel = (ev: WheelEvent) => {
      ev.preventDefault();
      const r = el.getBoundingClientRect();
      const [mx, my] = [ev.clientX - r.left, ev.clientY - r.top];
      const k = clamp(s.view.k * Math.exp(-ev.deltaY * (ev.ctrlKey ? 0.012 : 0.0018)), 0.22, 3);
      const f = k / s.view.k;
      s.view = { k, x: mx - (mx - s.view.x) * f, y: my - (my - s.view.y) * f };
      s.from = s.to = null;
      s.moved = true;
      setCard(null);
      paint();
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      ro.disconnect();
      el.removeEventListener("wheel", wheel);
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, [paint]);

  // Room taken by the panels changed: settle again unless the reader has moved the view.
  useEffect(() => {
    const s = M();
    if (!s.w || s.moved) return;
    glide(rest(live.current.scene, s.w, s.h, live.current.pad, live.current.compact, nameLength), 280);
  }, [pad.l, pad.r, pad.t, pad.b, glide]);

  useEffect(paint, [paint, evidence]);

  /* ---- finding what is under a point ---- */

  const pick = (x: number, y: number, reach: number): { node?: SceneNode; edge?: SceneEdge; more?: SceneMore } => {
    const s = M();
    const sc = live.current.scene;
    let best: SceneNode | undefined;
    let bd = reach;
    for (const n of sc.nodes) {
      const q = s.scr.get(n.key);
      if (!q) continue;
      const d = Math.hypot(q.x - x, q.y - y);
      // A name belongs to its record: the words pick it too.
      const b = s.boxes.get(n.key);
      const inside = b && x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1;
      const dd = inside ? Math.min(d, reach * 0.6) : d;
      if (dd < bd) [best, bd] = [n, dd];
    }
    if (best) return { node: best };
    for (const m of s.mores) if (x >= m.box.x0 && x <= m.box.x1 && y >= m.box.y0 && y <= m.box.y1) return { more: m.more };
    let edge: SceneEdge | undefined;
    let ed = 7;
    for (const l of s.lines) {
      const d = nearLine(l.pts, x, y);
      if (d < ed) [edge, ed] = [l.edge, d];
    }
    return edge ? { edge } : {};
  };

  /**
   * Where a card opens for the point `q`: beside it, on the side where it covers the fewest records and names.
   * `up` anchors the card by its lower edge, so a card set above a record sits against it whatever its height.
   */
  const place = (q: P, self: string | null = null): { x: number; y: number; up: boolean } => {
    const s = M();
    const pd = live.current.pad;
    const w = Math.min(304, s.w - 24);
    const tall = self ? 236 : 168;
    const [fx0, fx1] = [Math.min(pd.l + 8, Math.max(8, s.w - w - 8)), Math.max(8, s.w - pd.r - w - 8)];
    const [fy0, fy1] = [pd.t + 4, Math.max(pd.t + 4, s.h - pd.b - 8)];
    const options: { x: number; y: number; up: boolean }[] = [
      { x: q.x + 20, y: q.y - 28, up: false },
      { x: q.x - 20 - w, y: q.y - 28, up: false },
      { x: q.x + 20, y: q.y + 28, up: true },
      { x: q.x - 20 - w, y: q.y + 28, up: true },
      { x: q.x - w / 2, y: q.y + 22, up: false },
      { x: q.x - w / 2, y: q.y - 22, up: true },
    ];
    let best = options[0];
    let least = Infinity;
    for (const o of options) {
      const x = clamp(o.x, Math.min(fx0, fx1), Math.max(fx0, fx1));
      const y = o.up ? clamp(o.y, Math.min(fy0 + tall, fy1), fy1) : clamp(o.y, fy0, Math.max(fy0, fy1 - tall));
      const box = o.up ? { x0: x, y0: y - tall, x1: x + w, y1: y } : { x0: x, y0: y, x1: x + w, y1: y + tall };
      // A card over the point it describes hides it, and one moved far from that point reads as detached.
      let cost = q.x > box.x0 - 6 && q.x < box.x1 + 6 && q.y > box.y0 - 6 && q.y < box.y1 + 6 ? 40 : 0;
      cost += (Math.abs(x - o.x) + Math.abs(y - o.y)) / 60;
      for (const [key, b] of s.boxes) {
        if (b.x0 >= box.x1 || b.x1 <= box.x0 || b.y0 >= box.y1 || b.y1 <= box.y0) continue;
        const at = s.scr.get(key);
        cost += key === self ? 3 : at && at.x > box.x0 && at.x < box.x1 && at.y > box.y0 && at.y < box.y1 ? 2 : 1;
      }
      if (cost < least) [least, best] = [cost, { x, y, up: o.up }];
    }
    return best;
  };

  const local = (ev: { clientX: number; clientY: number }): P => {
    const r = (wrap.current as HTMLDivElement).getBoundingClientRect();
    return { x: ev.clientX - r.left, y: ev.clientY - r.top };
  };

  const describeNode = (n: SceneNode) => {
    const t = summarize(bundle, n.key).title;
    const kind = nodeTypeLabel(n.type);
    if (n.role === "neighbor" || n.role === "outer") {
      const edge = bundle.index.edges.get(n.edges[0]);
      const anchor = n.anchor ? summarize(bundle, n.anchor).title : "";
      return `${kind}: ${t}. Linked to ${anchor}${edge ? `, ${EVIDENCE_CLASS_LABELS[edge.evidenceClass].toLowerCase()}` : ""}. Enter to follow this relationship.`;
    }
    if (n.role === "head") return `${kind}: ${t}. The current record${n.step ? `, step ${n.step}` : ""}. Enter to open it.`;
    if (n.role === "trail") return `${kind}: ${t}. Step ${n.step} on the trail. Enter to return here.`;
    return `${kind}: ${t}. Enter to open.`;
  };

  /* ---- pointer ---- */

  const onPointerDown = (ev: React.PointerEvent) => {
    const s = M();
    const q = local(ev);
    s.pointers.set(ev.pointerId, q);
    (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
    if (s.pointers.size === 2) {
      const [a, b] = [...s.pointers.values()];
      s.down = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, drag: true, pinch: Math.hypot(a.x - b.x, a.y - b.y) };
    } else s.down = { x: q.x, y: q.y, drag: false, pinch: 0 };
  };

  const onPointerMove = (ev: React.PointerEvent) => {
    const s = M();
    const q = local(ev);
    if (s.pointers.has(ev.pointerId) && s.down) {
      s.pointers.set(ev.pointerId, q);
      if (s.pointers.size === 2) {
        const [a, b] = [...s.pointers.values()];
        const [cx, cy, d] = [(a.x + b.x) / 2, (a.y + b.y) / 2, Math.hypot(a.x - b.x, a.y - b.y)];
        const k = clamp(s.view.k * (d / (s.down.pinch || d)), 0.22, 3);
        const f = k / s.view.k;
        s.view = { k, x: cx - (s.down.x - s.view.x) * f, y: cy - (s.down.y - s.view.y) * f };
        s.down = { x: cx, y: cy, drag: true, pinch: d };
        s.from = s.to = null;
        s.moved = true;
        paint();
        return;
      }
      const [dx, dy] = [q.x - s.down.x, q.y - s.down.y];
      if (!s.down.drag && Math.hypot(dx, dy) < 5) return;
      if (!s.down.drag) setCard(null);
      s.view = { ...s.view, x: s.view.x + dx, y: s.view.y + dy };
      s.down = { ...s.down, x: q.x, y: q.y, drag: true };
      s.from = s.to = null;
      s.moved = true;
      paint();
      return;
    }
    if (ev.pointerType !== "mouse") return;
    const hit = pick(q.x, q.y, 14);
    const [hn, he] = [hit.node?.key ?? null, hit.edge?.id ?? null];
    (ev.currentTarget as HTMLElement).style.cursor = hit.node || hit.edge || hit.more ? "pointer" : "grab";
    if (hn === s.hover && he === s.hoverEdge) return;
    s.hover = hn;
    s.hoverEdge = he;
    window.clearTimeout(hideTimer.current);
    if (hit.node) setCard({ scene: live.current.scene.id, kind: "node", key: hit.node.key, ...place(s.scr.get(hit.node.key) as P, hit.node.key), pinned: false });
    else if (hit.edge) setCard({ scene: live.current.scene.id, kind: "edge", id: hit.edge.id, ...place(q) });
    else hideTimer.current = window.setTimeout(() => setCard((c) => (c && c.kind === "node" && c.pinned ? c : null)), 220);
    paint();
  };

  const onPointerUp = (ev: React.PointerEvent) => {
    const s = M();
    const was = s.down;
    s.pointers.delete(ev.pointerId);
    if (s.pointers.size) return;
    s.down = null;
    if (!was || was.drag) return;
    const q = local(ev);
    const hit = pick(q.x, q.y, ev.pointerType === "mouse" ? 14 : 22);
    if (hit.node) {
      const n = hit.node;
      const pinned = card?.kind === "node" && card.pinned && card.key === n.key && card.scene === live.current.scene.id;
      if (ev.pointerType === "mouse" ? !ev.shiftKey : pinned) {
        setCard(null);
        s.hover = null;
        onActivate(n);
      } else if (ev.pointerType === "mouse" && n.role === "neighbor" && canExpand) onExpand(n.key);
      else {
        s.hover = n.key;
        setCard({ scene: live.current.scene.id, kind: "node", key: n.key, ...place(s.scr.get(n.key) as P, n.key), pinned: true });
        paint();
      }
    } else if (hit.more) onMore(hit.more);
    else if (hit.edge) {
      setCard(null);
      onEdge(hit.edge);
    } else {
      s.hover = s.hoverEdge = null;
      setCard(null);
      paint();
    }
  };

  const onPointerLeave = () => {
    const s = M();
    if (s.pointers.size) return;
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      s.hover = s.hoverEdge = null;
      setCard((c) => (c && c.kind === "node" && c.pinned ? c : null));
      paint();
    }, 240);
  };

  /* ---- keyboard ---- */

  const zoom = (f: number) => {
    const s = M();
    const k = clamp(s.view.k * f, 0.22, 3);
    const [cx, cy] = [pad.l + (s.w - pad.l - pad.r) / 2, pad.t + (s.h - pad.t - pad.b) / 2];
    s.moved = true;
    glide({ k, x: cx - (cx - s.view.x) * (k / s.view.k), y: cy - (cy - s.view.y) * (k / s.view.k) }, 220);
  };
  const fitView = () => {
    const s = M();
    s.moved = false;
    glide(rest(scene, s.w, s.h, pad, compact, nameLength), 360);
  };

  const moveCursor = (to: SceneNode) => {
    const s = M();
    s.cursor = to.key;
    const w = s.pos.get(to.key) as P;
    const v = { ...s.view };
    const [sx, sy] = [w.x * v.k + v.x, w.y * v.k + v.y];
    if (sx < pad.l + 60) v.x += pad.l + 60 - sx;
    if (sx > s.w - pad.r - 200) v.x -= sx - (s.w - pad.r - 200);
    if (sy < pad.t + 40) v.y += pad.t + 40 - sy;
    if (sy > s.h - pad.b - 70) v.y -= sy - (s.h - pad.b - 70);
    if (v.x !== s.view.x || v.y !== s.view.y) {
      s.moved = true;
      glide(v, 180);
    }
    const q = { x: w.x * v.k + v.x, y: w.y * v.k + v.y };
    setCard({ scene: scene.id, kind: "node", key: to.key, ...place(q, to.key), pinned: true });
    say(describeNode(to));
    paint();
  };

  const onKeyDown = (ev: React.KeyboardEvent) => {
    if (ev.target !== ev.currentTarget || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    const s = M();
    const at = s.cursor ? scene.nodes.find((n) => n.key === s.cursor) : undefined;
    const dir: Record<string, [number, number]> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
    if (dir[ev.key]) {
      ev.preventDefault();
      if (!at) {
        const start = scene.nodes.find((n) => n.role === "head") ?? scene.nodes[0];
        if (start) moveCursor(start);
        return;
      }
      const [ux, uy] = dir[ev.key];
      let best: SceneNode | undefined;
      let score = Infinity;
      for (const n of scene.nodes) {
        const [dx, dy] = [n.x - at.x, n.y - at.y];
        const along = dx * ux + dy * uy;
        if (n.key === at.key || along < 3) continue;
        const sc = along + 2.6 * Math.abs(dx * uy + dy * ux);
        if (sc < score) [best, score] = [n, sc];
      }
      if (best) moveCursor(best);
    } else if ((ev.key === "Enter" || ev.key === " ") && at) {
      ev.preventDefault();
      setCard(null);
      onActivate(at);
    } else if (ev.key.toLowerCase() === "e" && at?.edges[0]) {
      const edge = scene.edges.find((x) => x.id === at.edges[0]);
      if (edge) onEdge(edge);
    } else if (ev.key.toLowerCase() === "x" && at?.role === "neighbor" && canExpand) onExpand(at.key);
    else if (ev.key === "Escape") {
      s.cursor = null;
      setCard(null);
      paint();
    } else if (ev.key === "+" || ev.key === "=") zoom(1.3);
    else if (ev.key === "-") zoom(1 / 1.3);
    else if (ev.key === "0") fitView();
  };

  /* ---- the card ---- */

  const shown = card && card.scene === scene.id ? card : null;
  const node = shown?.kind === "node" ? scene.nodes.find((n) => n.key === shown.key) : undefined;
  const cardEdge = shown?.kind === "edge" ? bundle.index.edges.get(shown.id) : undefined;
  const keep = () => window.clearTimeout(hideTimer.current);
  const drop = () => {
    const s = M();
    s.hover = null;
    setCard(null);
    paint();
  };

  let body: React.ReactNode = null;
  if (shown && node) {
    const sum = summarize(bundle, node.key);
    const g = bundle.index.nodes.get(node.key);
    const linkCount = (bundle.index.adjacency.get(node.key) ?? []).length;
    const anchorTitle = node.anchor ? summarize(bundle, node.anchor).title : "";
    const linked = node.role === "neighbor" || node.role === "outer" || node.role === "via";
    body = (
      <>
        <p className="at-card-kind" data-bed={node.bed}>
          <i aria-hidden="true" />
          {nodeTypeLabel(node.type)}
          {node.step && (node.role === "head" || node.role === "trail") ? ` · step ${node.step}` : ""}
          {node.bed === "context" ? " · context" : ""}
        </p>
        <p className="at-card-title">{sum.title}</p>
        {sum.subtitle ? <p className="at-card-sub">{sum.subtitle}</p> : null}
        {linked ? (
          <ul className="at-card-links">
            {node.edges.slice(0, 3).map((id) => {
              const ed = bundle.index.edges.get(id);
              if (!ed) return null;
              return (
                <li key={id}>
                  <ClassMark evidenceClass={ed.evidenceClass} />
                  {relationshipPhrase(ed.type, ed.from === node.key ? "out" : "in")}
                  <span className="at-card-of"> · {anchorTitle}</span>
                </li>
              );
            })}
            {node.edges.length > 3 ? <li className="at-card-of">and {node.edges.length - 3} more relationships with it</li> : null}
          </ul>
        ) : null}
        {node.role === "outer" ? <p className="at-card-note">Shown as a relationship of {anchorTitle}.</p> : null}
        {node.role === "head" ? (
          <p className="at-card-note">
            {g?.firstEvidenced ? `First evidenced ${formatDate(g.firstEvidenced.date)} (${g.firstEvidenced.basis === "source_published" ? "source published" : "source accessed"}). ` : ""}
            {linkCount} recorded {linkCount === 1 ? "relationship" : "relationships"} in this release.
          </p>
        ) : null}
        {node.bed === "context" && node.role !== "head" ? <p className="at-card-note">A shared classification is context. It does not link the records that carry it.</p> : null}
        <p className="at-card-actions">
          <button
            type="button"
            className="at-btn"
            data-primary
            title={node.role === "neighbor" || node.role === "outer" ? ACTION_HINTS.follow : undefined}
            onClick={() => { drop(); onActivate(node); }}
          >
            {node.role === "neighbor" || node.role === "outer" ? "Follow relationship" : node.role === "trail" ? "Return here" : "Open record"}
          </button>
          {node.role === "neighbor" && canExpand && !compact ? (
            <button type="button" className="at-btn" title={scene.expanded.includes(node.key) ? ACTION_HINTS.collapse : ACTION_HINTS.expand} onClick={() => onExpand(node.key)}>
              {scene.expanded.includes(node.key) ? "Collapse relationships" : "Expand relationships"}
            </button>
          ) : null}
          {node.edges[0] ? (
            <button
              type="button"
              className="at-btn"
              title={ACTION_HINTS.evidence}
              onClick={() => {
                const edge = scene.edges.find((x) => x.id === node.edges[0]);
                drop();
                if (edge) onEdge(edge);
              }}
            >
              Inspect evidence
            </button>
          ) : null}
        </p>
      </>
    );
  } else if (shown && cardEdge) {
    const from = summarize(bundle, cardEdge.from).title;
    const to = summarize(bundle, cardEdge.to).title;
    body = (
      <>
        <p className="at-card-kind">
          <ClassMark evidenceClass={cardEdge.evidenceClass} />
          {EVIDENCE_CLASS_LABELS[cardEdge.evidenceClass]} relationship
        </p>
        <p className="at-card-sub">{from}</p>
        <p className="at-card-rel">{relationshipPhrase(cardEdge.type, "out")}</p>
        <p className="at-card-sub">{to}</p>
        <p className="at-card-note">Select the line to read its meaning and the sources cited for it.</p>
      </>
    );
  }

  return (
    <div
      ref={wrap}
      className="at-field"
      tabIndex={0}
      role="application"
      aria-label="Atlas graph: the selected record and the records linked to it by a recorded relationship"
      aria-describedby="at-field-help"
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={onPointerLeave}
    >
      <canvas ref={canvas} aria-hidden="true" />
      <p id="at-field-help" className="sr-only">
        Arrow keys move between records. Enter opens a record or follows its relationship. E inspects the evidence for its relationship. X expands or collapses a linked record’s relationships. Plus and
        minus zoom, zero fits to view, Escape clears. The Relationships tab lists the same records as text.
      </p>
      {body && shown ? (
        <div
          className="at-card"
          data-pinned={shown.kind === "node" && shown.pinned ? "yes" : "no"}
          data-up={shown.up ? "yes" : "no"}
          style={{ left: shown.x, top: shown.y }}
          onPointerEnter={keep}
          onPointerLeave={onPointerLeave}
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          onPointerMove={(e) => e.stopPropagation()}
        >
          {body}
        </div>
      ) : null}
      <div className="at-zoom" style={{ right: pad.r + 16, bottom: pad.b + 16 }} onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} onPointerMove={(e) => e.stopPropagation()}>
        <button type="button" className="at-icon" aria-label="Zoom in" onClick={() => zoom(1.35)}>
          +
        </button>
        <button type="button" className="at-icon" aria-label="Zoom out" onClick={() => zoom(1 / 1.35)}>
          −
        </button>
        <button type="button" className="at-icon" aria-label="Fit to view" title={ACTION_HINTS.fit} onClick={fitView}>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>
      </div>
    </div>
  );
}
