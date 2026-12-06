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
  peek: string | null;
  /** Opening: the category the reader has picked out. */
  emphasis: BedId | null;
  routes: readonly { kind: string; question: string }[];
  activeRoute: number | null;
  onActivate: (node: SceneNode) => void;
  onEdge: (edge: SceneEdge) => void;
  onPeek: (key: string | null) => void;
  onMore: (more: SceneMore) => void;
  onRoute: (route: number) => void;
  say: (text: string) => void;
};

type P = { x: number; y: number };
type View = { k: number; x: number; y: number };
type Rect = { x0: number; y0: number; x1: number; y1: number };
type Card = { scene: string; kind: "node"; key: string; x: number; y: number; pinned: boolean } | { scene: string; kind: "edge"; id: string; x: number; y: number };

const INK = { ground: "#0b1011", text: "#eef2f0", muted: "#aab6b3", faint: "#76837f", line: "#cdd9d5", accent: "#46c79b" };
export const BED_TONE: Record<BedId, string> = { policy: "#8fa9ff", capital: "#f0b65c", execution: "#a8d672", context: "#b9aede" };

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const rgba = (hex: string, a: number) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;

/** The line drawn for a relationship, as points, so drawing and hit-testing agree. */
function cubic(a: P, c1: P, c2: P, b: P): P[] {
  const pts: P[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const u = 1 - t;
    pts.push({ x: u * u * u * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * b.x, y: u * u * u * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * b.y });
  }
  return pts;
}
function curve(a: P, b: P, mode: "h" | "v" | "radial" | "line", off = 0): P[] {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  if (mode === "line") return [a, b];
  if (mode === "h") return cubic(a, { x: a.x + dx * 0.5, y: a.y + off }, { x: b.x - dx * 0.5, y: b.y + off }, b);
  if (mode === "v") return cubic(a, { x: a.x + off, y: a.y + dy * 0.5 }, { x: b.x + off, y: b.y - dy * 0.5 }, b);
  const d = Math.hypot(dx, dy) || 1;
  return cubic(a, { x: a.x + (dx / d) * d * 0.36 - (dy / d) * off, y: a.y + (dy / d) * d * 0.36 + (dx / d) * off }, { x: b.x - Math.sign(dx || 1) * Math.max(36, Math.abs(dx) * 0.5), y: b.y + off }, b);
}
function bow(a: P, b: P, toward: P): P[] {
  const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const c = { x: m.x + (toward.x - m.x) * 0.5, y: m.y + (toward.y - m.y) * 0.5 };
  return cubic(a, { x: mix(a.x, c.x, 0.9), y: mix(a.y, c.y, 0.9) }, { x: mix(b.x, c.x, 0.9), y: mix(b.y, c.y, 0.9) }, b);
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
  caps: { route: number; box: Rect }[];
  w: number;
  h: number;
  moved: boolean;
  hover: string | null;
  hoverEdge: string | null;
  hoverRoute: number | null;
  cursor: string | null;
  raf: number;
  text: string;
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
  caps: [],
  w: 0,
  h: 0,
  moved: false,
  hover: null,
  hoverEdge: null,
  hoverRoute: null,
  cursor: null,
  raf: 0,
  text: "sans-serif",
  cut: new Map(),
  pointers: new Map(),
  down: null,
});

/** Where the view rests for a scene: what the scene asks to be framed, in the room the panels leave. */
function rest(scene: Scene, w: number, h: number, pad: FieldPad, compact: boolean): View {
  const [aw, ah] = [Math.max(80, w - pad.l - pad.r), Math.max(80, h - pad.t - pad.b)];
  const f = scene.frame;
  const [bw, bh] = [f.x1 - f.x0, f.y1 - f.y0];
  const lo = scene.mode === "opening" ? (compact ? 0.66 : 0.34) : compact ? 0.6 : 0.46;
  const k = clamp(Math.min(aw / bw, ah / bh), lo, scene.mode === "opening" ? 1.12 : 1.06);
  // What does not fit keeps its start in view: the left of an investigation, the top of a column.
  const x = bw * k <= aw ? pad.l + (aw - bw * k) / 2 - f.x0 * k : pad.l + 8 - f.x0 * k;
  const y = bh * k <= ah ? pad.t + (ah - bh * k) / 2 - f.y0 * k : scene.mode === "opening" ? pad.t + 8 - f.y0 * k : pad.t + ah / 2 - ((f.y0 + f.y1) / 2) * k;
  return { k, x, y };
}

export function Field(props: FieldProps) {
  const { bundle, scene, compact, pad, evidence, peek, emphasis, activeRoute, onActivate, onEdge, onPeek, onMore, onRoute, say } = props;
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef(props);
  const mut = useRef<Mutable | null>(null);
  const hideTimer = useRef(0);
  const [card, setCard] = useState<Card | null>(null);

  const M = () => (mut.current ??= fresh());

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
    const opening = sc.mode === "opening";

    const F = (px: number, weight = 400) => `${weight} ${(px * ts).toFixed(2)}px ${s.text}`;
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
    const fc = { x: X((sc.frame.x0 + sc.frame.x1) / 2), y: Y((sc.frame.y0 + sc.frame.y1) / 2) };
    const lift = ctx.createRadialGradient(fc.x, fc.y, 0, fc.x, fc.y, Math.max(W, H) * 0.72);
    lift.addColorStop(0, "rgba(58,84,82,.30)");
    lift.addColorStop(0.45, "rgba(30,44,45,.16)");
    lift.addColorStop(1, "rgba(11,16,17,0)");
    ctx.fillStyle = lift;
    ctx.fillRect(0, 0, W, H);
    // A faint lattice that moves with the records, so panning and zooming read as movement through one space.
    let step = 48 * k;
    while (step < 26) step *= 2;
    ctx.fillStyle = "rgba(205,217,213,.075)";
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
    const head = sc.nodes.find((n) => n.role === "head");
    const headAt = head ? (scr.get(head.key) as P) : fc;
    const hover = s.hover ?? s.cursor;
    const route = p.activeRoute ?? s.hoverRoute;
    const R = (n: SceneNode) => n.r * rk;

    // What is quiet: an investigation other than the one pointed at, a category other than the one picked out,
    // and, while one linked record's own relationships are shown, the records beside it.
    const peekAt = p.peek && byKey.get(p.peek)?.role === "neighbor" ? p.peek : null;
    const beside = new Set<string>();
    if (peekAt) for (const ed of sc.edges) if (ed.role === "cross" || ed.role === "outer") beside.add(ed.a).add(ed.b);
    const lit = new Set<string>();
    if (hover && byKey.has(hover)) {
      lit.add(hover);
      for (const ed of sc.edges) if (ed.a === hover || ed.b === hover) lit.add(ed.a).add(ed.b);
    }
    const quiet = (n: SceneNode) => {
      if (lit.has(n.key)) return 1;
      if (opening) {
        let a = n.role === "satellite" ? 0.62 : 1;
        if (route !== null && n.route !== route) a *= 0.28;
        if (p.emphasis && n.bed !== p.emphasis) a *= 0.24;
        return a;
      }
      if (peekAt && n.role === "neighbor" && !beside.has(n.key)) return 0.34;
      return 1;
    };

    /* ---- labels: measured first, so lines can start where the words end ---- */
    type Label = { lines: string[]; font: string; color: string; kind: string; rel: string; align: CanvasTextAlign; x: number; y: number; lh: number; w: number };
    const labels = new Map<string, Label>();
    const boxes = new Map<string, Rect>();
    const kindFont = F(9.25, 600);
    const relFont = F(10.75);
    for (const n of sc.nodes) {
      const q = scr.get(n.key) as P;
      const r = R(n);
      boxes.set(n.key, { x0: q.x - r - 6, y0: q.y - r - 6, x1: q.x + r + 6, y1: q.y + r + 6 });
      if (n.label === "none") continue;
      const title = summarize(p.bundle, n.key).title;
      const side = n.label !== "below";
      const strong = n.role === "head";
      const font = strong ? F(15.5, 600) : n.role === "figure" ? F(12.75, 500) : n.role === "outer" ? F(12.25, 400) : F(13, 500);
      const max = (side ? (p.compact ? 176 : 232) : strong ? (p.compact ? 190 : 250) : 190) * ts;
      const lines = fit(n.key, title, font, max, side ? 1 : 2);
      const edge = n.edges[0] ? idx.edges.get(n.edges[0]) : undefined;
      const kind = n.role === "via" ? "Found through" : n.step && n.role !== "neighbor" && n.role !== "outer" ? `${String(n.step).padStart(2, "0")}  ${nodeTypeLabel(n.type)}` : nodeTypeLabel(n.type);
      const rel = (n.role === "neighbor" || n.role === "outer") && edge && n.anchor ? `${relationshipPhrase(edge.type, edge.from === n.anchor ? "out" : "in")}${n.edges.length > 1 ? ` +${n.edges.length - 1}` : ""}` : n.role === "via" ? nodeTypeLabel(n.type).toLowerCase() : "";
      ctx.font = font;
      const w = Math.max(...lines.map((l) => ctx.measureText(l).width), 60 * ts);
      const lh = (strong ? 19 : 16) * ts;
      const align: CanvasTextAlign = n.label === "right" ? "left" : n.label === "left" ? "right" : "center";
      const x = n.label === "right" ? q.x + r + 11 : n.label === "left" ? q.x - r - 11 : q.x;
      const y = side ? q.y - 7.5 * ts : q.y + r + (strong ? 21 : 15) * ts;
      labels.set(n.key, { lines, font, color: strong ? "#ffffff" : n.role === "trail" || n.role === "via" || n.role === "outer" ? INK.muted : INK.text, kind, rel, align, x, y, lh, w });
      const b = boxes.get(n.key) as Rect;
      if (n.label === "right") b.x1 = x + w + 6;
      else if (n.label === "left") b.x0 = x - w - 6;
      else {
        b.x0 = Math.min(b.x0, x - w / 2 - 4);
        b.x1 = Math.max(b.x1, x + w / 2 + 4);
        b.y1 = y + lines.length * lh + 12 * ts;
      }
      if (side) {
        b.y0 = Math.min(b.y0, q.y - 17 * ts);
        b.y1 = Math.max(b.y1, q.y + 17 * ts);
      }
    }
    s.boxes = boxes;

    /* ---- relationships ---- */
    const paint = (pts: P[], cls: string, width: number, a: number, color: string | CanvasGradient, o: { glow?: boolean; part?: number } = {}) => {
      const n = o.part !== undefined && o.part < 1 ? Math.max(2, Math.ceil(pts.length * o.part)) : pts.length;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        if (i) ctx.lineTo(pts[i].x, pts[i].y);
        else ctx.moveTo(pts[i].x, pts[i].y);
      }
      ctx.setLineDash(cls === "evidenced_relationship" ? [] : [5, 4.5]);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.globalAlpha = a;
      if (o.glow) {
        ctx.shadowColor = rgba(INK.accent, 0.5);
        ctx.shadowBlur = 9;
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      ctx.setLineDash([]);
    };
    const pairs = new Map<string, number>();
    for (const ed of sc.edges) pairs.set(`${ed.a}|${ed.b}|${ed.role}`, (pairs.get(`${ed.a}|${ed.b}|${ed.role}`) ?? 0) + 1);
    const seen = new Map<string, number>();
    s.lines = [];
    for (const ed of sc.edges) {
      const [a, b] = [scr.get(ed.a), scr.get(ed.b)];
      const [na, nb] = [byKey.get(ed.a), byKey.get(ed.b)];
      if (!a || !b || !na || !nb) continue;
      const pk = `${ed.a}|${ed.b}|${ed.role}`;
      const j = seen.get(pk) ?? 0;
      seen.set(pk, j + 1);
      const off = (j - ((pairs.get(pk) as number) - 1) / 2) * 7;
      const tall = Math.abs(b.y - a.y) > Math.abs(b.x - a.x) * 1.2;
      let pts: P[];
      if (ed.role === "link") pts = curve(a, b, "radial", off);
      else if (ed.role === "satellite") pts = curve(a, b, "line");
      else if (ed.role === "cross") pts = bow(a, b, headAt);
      else if (ed.role === "outer") {
        // Out from the end of the linked record's name, so the line never runs through the words.
        const side = nb.label === "left" ? -1 : 1;
        const lab = labels.get(ed.a);
        const hubX = a.x + side * 270 * k;
        const from = { x: a.x + side * Math.min((lab?.w ?? 0) + R(na) + 20, 264 * k), y: a.y };
        pts = [from, ...curve({ x: hubX, y: a.y }, b, "h", off)];
      } else pts = curve(a, b, tall ? "v" : "h", off);
      s.lines.push({ edge: ed, pts });

      const fade = Math.min(alpha.get(ed.a) ?? 1, alpha.get(ed.b) ?? 1);
      const dim = Math.min(quiet(na), quiet(nb));
      const part = (alpha.get(ed.b) ?? 1) < 1 || (alpha.get(ed.a) ?? 1) < 1 ? e : 1;
      const hot = ed.id === p.evidence || ed.id === s.hoverEdge || (hover !== null && (ed.a === hover || ed.b === hover));
      const tone = BED_TONE[nb.bed];
      if (ed.role === "trail") paint(pts, ed.evidenceClass, 2.2, fade, INK.accent, { glow: true, part });
      else if (ed.role === "figure") {
        const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        g.addColorStop(0, rgba(BED_TONE[na.bed], 0.9));
        g.addColorStop(1, rgba(tone, 0.9));
        paint(pts, ed.evidenceClass, hot ? 2.2 : 1.6, (hot ? 1 : 0.78) * dim * fade, g, { part });
      } else if (ed.role === "satellite") paint(pts, ed.evidenceClass, hot ? 1.4 : 0.9, (hot ? 0.95 : 0.34) * dim * fade, rgba(tone, 1), { part });
      else if (ed.role === "via") paint(pts, ed.evidenceClass, 1.2, 0.55 * fade, INK.line, { part });
      else {
        const g = ctx.createLinearGradient(pts[0].x, pts[0].y, b.x, b.y);
        g.addColorStop(0, rgba(ed.role === "link" ? INK.line : BED_TONE[na.bed], ed.role === "link" ? 0.2 : 0.55));
        g.addColorStop(1, rgba(tone, 0.95));
        const base = ed.role === "link" ? 0.66 : ed.role === "outer" ? 0.6 : 0.5;
        const hush = hover && !hot && lit.size > 1 ? 0.4 : 1;
        paint(pts, ed.evidenceClass, hot ? 2 : ed.role === "link" ? 1.25 : 1, (hot ? 1 : base * hush) * dim * fade, g, { part });
      }
      if (ed.id === p.evidence) paint(pts, "evidenced_relationship", 5, 0.16 * fade, INK.accent);
    }

    /* ---- records ---- */
    for (const n of sc.nodes) {
      const q = scr.get(n.key) as P;
      if (q.x < -40 || q.x > W + 40 || q.y < -40 || q.y > H + 40) continue;
      const a = (alpha.get(n.key) ?? 1) * quiet(n);
      const tone = BED_TONE[n.bed];
      const r = R(n);
      const on = n.key === hover;
      ctx.globalAlpha = a;
      if (n.role === "head" || n.role === "figure") {
        const halo = ctx.createRadialGradient(q.x, q.y, r * 0.6, q.x, q.y, r * (n.role === "head" ? 4.4 : 3.4));
        halo.addColorStop(0, rgba(tone, n.role === "head" ? 0.3 : 0.2));
        halo.addColorStop(1, rgba(tone, 0));
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(q.x, q.y, r * (n.role === "head" ? 4.4 : 3.4), 0, Math.PI * 2);
        ctx.fill();
      }
      // A ground-coloured collar keeps a line from running into a mark.
      ctx.beginPath();
      ctx.arc(q.x, q.y, r + 3, 0, Math.PI * 2);
      ctx.fillStyle = INK.ground;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(q.x, q.y, r, 0, Math.PI * 2);
      if (n.bed === "context") {
        ctx.fillStyle = rgba(tone, 0.14);
        ctx.fill();
        ctx.strokeStyle = tone;
        ctx.lineWidth = n.role === "satellite" ? 1 : 1.6;
        ctx.stroke();
      } else {
        const g = ctx.createRadialGradient(q.x - r * 0.35, q.y - r * 0.4, 0, q.x, q.y, r);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(0.28, tone);
        g.addColorStop(1, tone);
        ctx.fillStyle = n.role === "satellite" || n.role === "outer" ? tone : g;
        ctx.fill();
      }
      if (n.role === "head") {
        ctx.beginPath();
        ctx.arc(q.x, q.y, r + 7, 0, Math.PI * 2);
        ctx.strokeStyle = INK.accent;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(q.x, q.y, r + 15, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(INK.accent, 0.22);
        ctx.lineWidth = 1;
        ctx.stroke();
      } else if (n.role === "trail") {
        ctx.beginPath();
        ctx.arc(q.x, q.y, r + 4.5, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(INK.accent, 0.7);
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      if (on || n.key === peekAt) {
        ctx.beginPath();
        ctx.arc(q.x, q.y, r + 5, 0, Math.PI * 2);
        ctx.strokeStyle = rgba("#ffffff", on ? 0.85 : 0.5);
        ctx.lineWidth = 1;
        if (!on) ctx.setLineDash([2, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.globalAlpha = 1;
    }

    /* ---- words ---- */
    const sub = (kind: string, rel: string, tone: string, x: number, y: number, align: CanvasTextAlign, a: number, max: number) => {
      const K = kind.toUpperCase();
      ctx.font = kindFont;
      spaced(0.07);
      const kw = ctx.measureText(K).width;
      spaced(0);
      const r = rel ? fit(`rel|${rel}`, `·  ${rel}`, relFont, Math.max(0, max - kw - 8), 1)[0] : "";
      ctx.font = relFont;
      const rw = r ? ctx.measureText(r).width + 7 : 0;
      const x0 = align === "left" ? x : align === "right" ? x - kw - rw : x - (kw + rw) / 2;
      spaced(0.07);
      write(K, x0, y, kindFont, tone, "left", a);
      spaced(0);
      if (r) write(r, x0 + kw + 7, y, relFont, INK.faint, "left", a);
    };
    for (const n of sc.nodes) {
      const l = labels.get(n.key);
      if (!l) continue;
      const q = scr.get(n.key) as P;
      if (q.x < -320 || q.x > W + 320 || q.y < -80 || q.y > H + 80) continue;
      const a = (alpha.get(n.key) ?? 1) * quiet(n);
      const color = n.key === hover ? "#ffffff" : l.color;
      l.lines.forEach((t, i) => write(t, l.x, l.y + i * l.lh, l.font, color, l.align, a));
      if (k >= 0.5) sub(l.kind, l.rel, n.role === "via" ? INK.faint : BED_TONE[n.bed], l.x, l.y + l.lines.length * l.lh - (n.label === "below" ? 0 : 0.5 * ts), l.align, a * 0.95, Math.max(l.w, 210 * ts));
    }

    for (const h of sc.headings) {
      const [hx, hy] = [X(h.x), Y(h.y)];
      const tone = BED_TONE[h.bed];
      const text = `${h.bed.toUpperCase()}  ·  ${h.count}`;
      const dx = h.label === "right" ? 11 : -11;
      ctx.globalAlpha = e;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(hx - Math.sign(dx) * -0, hy);
      ctx.fillStyle = tone;
      ctx.fillRect(h.label === "right" ? hx - 3 : hx - 3, hy - 0.75, 6, 1.5);
      spaced(0.12);
      write(text, hx + dx, hy + 4 * ts, F(10, 600), tone, h.label === "right" ? "left" : "right", e * 0.92);
      spaced(0);
    }

    s.mores = [];
    for (const m of sc.more) {
      const [mx, my] = [X(m.x), Y(m.y)];
      const text = `+ ${m.count} more`;
      const font = F(11.5, 500);
      ctx.font = font;
      const w = ctx.measureText(text).width;
      const left = m.label === "left";
      const x0 = left ? mx - 11 - w - 20 : mx + 11;
      const box = { x0, y0: my - 12 * ts, x1: x0 + w + 20, y1: my + 12 * ts };
      s.mores.push({ more: m, box });
      ctx.globalAlpha = e;
      ctx.beginPath();
      ctx.roundRect(box.x0, box.y0, box.x1 - box.x0, box.y1 - box.y0, 12 * ts);
      ctx.fillStyle = "rgba(205,217,213,.06)";
      ctx.fill();
      ctx.strokeStyle = "rgba(205,217,213,.22)";
      ctx.lineWidth = 1;
      ctx.stroke();
      for (const i of [0, 1, 2]) {
        ctx.beginPath();
        ctx.arc(mx + (left ? 1 : -1) * (i * 5 - 5) * 0, my + (i - 1) * 5, 1.1, 0, Math.PI * 2);
        ctx.fillStyle = m.bed ? BED_TONE[m.bed] : INK.faint;
        ctx.fill();
      }
      write(text, x0 + 10, my + 0.5, font, INK.text, "left", e * 0.92);
    }

    s.caps = [];
    for (const c of sc.captions) {
      const [cx, cy] = [X(c.x), Y(c.y)];
      if (c.kind === "route" && c.route !== null) {
        const r = p.routes[c.route];
        if (!r) continue;
        const a = (route === null || route === c.route ? 1 : 0.34) * e;
        const on = route === c.route;
        spaced(0.12);
        const kw = write(`${String(c.route + 1).padStart(2, "0")}  ${r.kind.toUpperCase()} INVESTIGATION`, cx, cy, F(9.75, 600), INK.accent, "left", a);
        spaced(0);
        const qf = F(15.5, 500);
        const lines = fit(`q|${c.route}`, r.question, qf, (p.compact ? 290 : 700) * ts, 1);
        let w = kw;
        lines.forEach((t, i) => (w = Math.max(w, write(t, cx, cy + (21 + i * 20) * ts, qf, on ? "#ffffff" : INK.text, "left", a))));
        const y1 = cy + (21 + lines.length * 20 - 8) * ts;
        if (on) {
          ctx.fillStyle = rgba(INK.accent, 0.8);
          ctx.fillRect(cx, y1 + 1, w, 1);
        }
        s.caps.push({ route: c.route, box: { x0: cx - 6, y0: cy - 10 * ts, x1: cx + w + 6, y1: y1 + 4 } });
      } else if (c.key) {
        const side = byKey.get(c.key)?.label === "left" ? "right" : "left";
        const name = fit(`cap|${c.key}`, summarize(p.bundle, c.key).title, F(11), 150 * ts, 1)[0];
        spaced(0.1);
        const w = write("RELATIONSHIPS OF", cx, cy, F(9.25, 600), INK.faint, side as CanvasTextAlign, e);
        spaced(0);
        write(name, cx + (side === "left" ? w + 8 : -w - 8), cy, F(11, 500), INK.muted, side as CanvasTextAlign, e);
      }
    }

    // The keyboard cursor.
    if (s.cursor && scr.has(s.cursor)) {
      const b = boxes.get(s.cursor) as Rect;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(b.x0 - 3, b.y0 - 3, b.x1 - b.x0 + 6, b.y1 - b.y0 + 6, 8);
      ctx.stroke();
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
    s.hover = s.hoverEdge = s.hoverRoute = null;
    s.moved = false;
    if (s.cursor && !s.pos.has(s.cursor)) s.cursor = p.scene.nodes.find((n) => n.role === "head")?.key ?? null;
    if (!s.w) return;
    const to = rest(p.scene, s.w, s.h, p.pad, p.compact);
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
    const size = () => {
      const r = el.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const first = !s.w;
      [s.w, s.h] = [r.width, r.height];
      cv.width = Math.round(r.width * dpr);
      cv.height = Math.round(r.height * dpr);
      if (first || !s.moved) {
        s.view = rest(live.current.scene, s.w, s.h, live.current.pad, live.current.compact);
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
    glide(rest(live.current.scene, s.w, s.h, live.current.pad, live.current.compact), 280);
  }, [pad.l, pad.r, pad.t, pad.b, glide]);

  useEffect(paint, [paint, evidence, peek, emphasis, activeRoute]);

  /* ---- finding what is under a point ---- */

  const pick = (x: number, y: number, reach: number): { node?: SceneNode; edge?: SceneEdge; more?: SceneMore; route?: number } => {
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
    for (const m of s.mores) if (x >= m.box.x0 - 14 && x <= m.box.x1 && y >= m.box.y0 && y <= m.box.y1) return { more: m.more };
    for (const c of s.caps) if (x >= c.box.x0 && x <= c.box.x1 && y >= c.box.y0 && y <= c.box.y1) return { route: c.route };
    let edge: SceneEdge | undefined;
    let ed = 7;
    for (const l of s.lines) {
      const d = nearLine(l.pts, x, y);
      if (d < ed) [edge, ed] = [l.edge, d];
    }
    return edge ? { edge } : {};
  };

  const place = (q: P): P => {
    const s = M();
    const w = Math.min(304, s.w - 24);
    return { x: clamp(q.x + 18 + w > s.w - live.current.pad.r ? q.x - 18 - w : q.x + 18, 8, Math.max(8, s.w - w - 8)), y: clamp(q.y + 16, 8, Math.max(8, s.h - 210)) };
  };

  const local = (ev: { clientX: number; clientY: number }): P => {
    const r = (wrap.current as HTMLDivElement).getBoundingClientRect();
    return { x: ev.clientX - r.left, y: ev.clientY - r.top };
  };

  const describeNode = (n: SceneNode) => {
    const t = summarize(bundle, n.key).title;
    const kind = nodeTypeLabel(n.type);
    if (n.role === "neighbor" || n.role === "outer" || n.role === "satellite") {
      const edge = bundle.index.edges.get(n.edges[0]);
      const anchor = n.anchor ? summarize(bundle, n.anchor).title : "";
      return `${kind}: ${t}. Linked to ${anchor}${edge ? `, ${EVIDENCE_CLASS_LABELS[edge.evidenceClass].toLowerCase()}` : ""}. Enter to ${n.role === "satellite" ? "open" : "step here"}.`;
    }
    if (n.role === "head") return `${kind}: ${t}. The current record, step ${n.step}.`;
    if (n.role === "trail") return `${kind}: ${t}. Step ${n.step} on the trail. Enter to return here.`;
    if (n.role === "figure") return `${kind}: ${t}. Step ${n.step} of an investigation. Enter to open it to this step.`;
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
    const [hn, he, hr] = [hit.node?.key ?? null, hit.edge?.id ?? null, hit.route ?? null];
    (ev.currentTarget as HTMLElement).style.cursor = hit.node || hit.edge || hit.more || hit.route !== undefined ? "pointer" : "grab";
    if (hn === s.hover && he === s.hoverEdge && hr === s.hoverRoute) return;
    s.hover = hn;
    s.hoverEdge = he;
    s.hoverRoute = hr;
    window.clearTimeout(hideTimer.current);
    if (hit.node) setCard({ scene: live.current.scene.id, kind: "node", key: hit.node.key, ...place(s.scr.get(hit.node.key) as P), pinned: false });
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
      } else if (ev.pointerType === "mouse" && n.role === "neighbor") onPeek(peek === n.key ? null : n.key);
      else {
        s.hover = n.key;
        setCard({ scene: live.current.scene.id, kind: "node", key: n.key, ...place(s.scr.get(n.key) as P), pinned: true });
        paint();
      }
    } else if (hit.more) onMore(hit.more);
    else if (hit.route !== undefined) onRoute(hit.route);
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
      s.hover = s.hoverEdge = s.hoverRoute = null;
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
    glide(rest(scene, s.w, s.h, pad, compact), 360);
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
    setCard({ scene: scene.id, kind: "node", key: to.key, ...place(q), pinned: true });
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
        const start = scene.nodes.find((n) => n.role === "head") ?? scene.nodes.find((n) => n.role === "figure") ?? scene.nodes[0];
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
    } else if (ev.key.toLowerCase() === "x" && at?.role === "neighbor") onPeek(peek === at.key ? null : at.key);
    else if (ev.key === "Escape") {
      s.cursor = null;
      setCard(null);
      if (peek) onPeek(null);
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
    const linked = node.role === "neighbor" || node.role === "outer" || node.role === "via" || node.role === "satellite";
    body = (
      <>
        <p className="at-card-kind" data-bed={node.bed}>
          <i aria-hidden="true" />
          {nodeTypeLabel(node.type)}
          {node.step && (node.role === "head" || node.role === "trail" || node.role === "figure") ? ` · step ${node.step}` : ""}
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
                  {relationshipPhrase(ed.type, ed.from === node.anchor ? "out" : "in")}
                  <span className="at-card-of"> · {anchorTitle}</span>
                </li>
              );
            })}
            {node.edges.length > 3 ? <li className="at-card-of">and {node.edges.length - 3} more relationships with it</li> : null}
          </ul>
        ) : null}
        {node.role === "outer" ? <p className="at-card-note">Shown as a relationship of {anchorTitle}.</p> : null}
        {node.role === "satellite" || node.role === "figure" ? (
          <p className="at-card-note">
            {g?.firstEvidenced ? `First evidenced ${formatDate(g.firstEvidenced.date)} (${g.firstEvidenced.basis === "source_published" ? "source published" : "source accessed"}). ` : ""}
            {linkCount} recorded {linkCount === 1 ? "relationship" : "relationships"} in this release.
          </p>
        ) : null}
        {node.bed === "context" && node.role !== "head" ? <p className="at-card-note">A shared classification is context. It does not link the records that carry it.</p> : null}
        <p className="at-card-actions">
          {node.role === "head" ? null : (
            <button type="button" className="at-btn" data-primary onClick={() => { drop(); onActivate(node); }}>
              {node.role === "neighbor" || node.role === "outer" ? "Step here" : node.role === "trail" ? "Return here" : node.role === "figure" ? "Open to this step" : "Open"}
            </button>
          )}
          {node.role === "neighbor" && !compact ? (
            <button type="button" className="at-btn" onClick={() => onPeek(peek === node.key ? null : node.key)}>
              {peek === node.key ? "Hide its relationships" : "Show its relationships"}
            </button>
          ) : null}
          {node.edges[0] && node.role !== "satellite" && node.role !== "figure" ? (
            <button
              type="button"
              className="at-btn"
              onClick={() => {
                const edge = scene.edges.find((x) => x.id === node.edges[0]);
                drop();
                if (edge) onEdge(edge);
              }}
            >
              Evidence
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
      aria-label={scene.mode === "opening" ? "Atlas: three investigations through the public record" : "Atlas: the current record, the trail behind it and the records it has a recorded relationship with"}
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
        Arrow keys move between records. Enter opens a record or steps to it. E reads the evidence for its relationship. X shows or hides a linked record’s own relationships. Plus and minus zoom, zero fits
        the view, Escape clears. The Relationships tab lists the same records as text.
      </p>
      {body && shown ? (
        <div
          className="at-card"
          data-pinned={shown.kind === "node" && shown.pinned ? "yes" : "no"}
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
        <button type="button" className="at-icon" aria-label="Fit the view" title="Fit the view" onClick={fitView}>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>
      </div>
    </div>
  );
}
