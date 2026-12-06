"use client";

/**
 * The atlas field: one canvas that draws a scene from `lib/explorer/atlas` and lets the reader move through it.
 *
 * It draws only what the scene holds. Every line is a served relationship, solid for an evidenced one and broken
 * for a structural one; the beds are record kinds. Nothing here places, ranks or joins records.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Scene, SceneEdge, SceneMore, SceneNode } from "@/lib/explorer/atlas";
import { summarize } from "@/lib/explorer/describe";
import { EVIDENCE_CLASS_LABELS, isContextType, nodeTypeLabel, relationshipPhrase } from "@/lib/explorer/graph";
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
  /** Survey: the records a lens or a search picks out. */
  emphasis: ReadonlySet<string> | null;
  routes: readonly { kind: string }[];
  activeRoute: number | null;
  onActivate: (node: SceneNode) => void;
  onEdge: (edge: SceneEdge) => void;
  onPeek: (key: string | null) => void;
  onMore: (more: SceneMore) => void;
  say: (text: string) => void;
};

type P = { x: number; y: number };
type View = { k: number; x: number; y: number };
type Card = { scene: string; kind: "node"; key: string; x: number; y: number; pinned: boolean } | { scene: string; kind: "edge"; id: string; x: number; y: number };

const INK = {
  ground: "#081512",
  bed: { policy: "#0d231f", capital: "#0a1c18", execution: "#0e2521", context: "#07130f" } as Record<string, string>,
  contact: "rgba(143,208,184,.26)",
  grain: "rgba(143,208,184,.055)",
  text: "#e9efe9",
  muted: "#a6bab2",
  faint: "#7c958c",
  evidenced: "#8fd0b8",
  structural: "#93a6ad",
  glow: "rgba(143,208,184,.55)",
};
const TONE: Record<string, string> = {
  event: "#ece7d8",
  control_measure: "#e58f7b",
  framing_claim: "#ece7d8",
  financial_commitment: "#7fd0b4",
  programme: "#7fd0b4",
  project: "#e4c074",
  organization: "#e4c074",
  project_designation: "#e4c074",
  project_milestone: "#e4c074",
  material: "#9fb3b9",
  jurisdiction: "#9fb3b9",
  source: "#9fb3b9",
};
const HOLLOW = new Set(["framing_claim", "programme", "organization", "jurisdiction", "source"]);

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const wave = (x: number, i: number) => 5 * Math.sin(x / 190 + i * 1.9) + 2.5 * Math.sin(x / 67 + i * 0.7);

function shape(ctx: CanvasRenderingContext2D, type: string, x: number, y: number, r: number) {
  ctx.beginPath();
  if (type === "control_measure" || type === "project_milestone") {
    ctx.moveTo(x, y - r * 1.2);
    ctx.lineTo(x + r * 1.2, y);
    ctx.lineTo(x, y + r * 1.2);
    ctx.lineTo(x - r * 1.2, y);
    ctx.closePath();
  } else if (type === "financial_commitment" || type === "programme" || type === "source") {
    ctx.rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8);
  } else if (type === "project") {
    ctx.moveTo(x, y - r * 1.2);
    ctx.lineTo(x + r * 1.15, y + r * 0.85);
    ctx.lineTo(x - r * 1.15, y + r * 0.85);
    ctx.closePath();
  } else if (type === "project_designation") {
    ctx.moveTo(x, y + r * 1.2);
    ctx.lineTo(x + r * 1.15, y - r * 0.85);
    ctx.lineTo(x - r * 1.15, y - r * 0.85);
    ctx.closePath();
  } else ctx.arc(x, y, r, 0, Math.PI * 2);
}

/** The line drawn for a relationship, as points, so drawing and hit-testing agree. */
function route(a: P, b: P, off: number): P[] {
  const dx = b.x - a.x;
  if (Math.abs(b.y - a.y) < 0.5 && off === 0) return [a, b];
  const bow = Math.abs(dx) < 60 ? 64 : 0;
  const c1 = { x: a.x + dx * 0.5 + bow, y: a.y + off };
  const c2 = { x: b.x - dx * 0.5 + bow, y: b.y + off };
  const pts: P[] = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const u = 1 - t;
    pts.push({
      x: u * u * u * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * b.x,
      y: u * u * u * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * b.y,
    });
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
  prevBeds: { y0: number; y1: number }[];
  beds: { y0: number; y1: number }[];
  scr: Map<string, P>;
  lines: { edge: SceneEdge; pts: P[] }[];
  mores: { more: SceneMore; x: number; y: number; w: number }[];
  w: number;
  h: number;
  moved: boolean;
  hover: string | null;
  hoverEdge: string | null;
  cursor: string | null;
  raf: number;
  text: string;
  mono: string;
  cut: Map<string, string>;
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
  prevBeds: [],
  beds: [],
  scr: new Map(),
  lines: [],
  mores: [],
  w: 0,
  h: 0,
  moved: false,
  hover: null,
  hoverEdge: null,
  cursor: null,
  raf: 0,
  text: "serif",
  mono: "monospace",
  cut: new Map(),
  pointers: new Map(),
  down: null,
});

/** Where the view rests for a scene: the whole survey, or the current record with what is linked to it. */
function rest(scene: Scene, w: number, h: number, pad: FieldPad, compact: boolean): View {
  const [aw, ah] = [Math.max(80, w - pad.l - pad.r), Math.max(80, h - pad.t - pad.b)];
  const b = scene.bounds;
  if (scene.mode === "survey") {
    const bw = b.x1 - b.x0;
    const bh = b.y1 - b.y0;
    if (compact) {
      // A narrow screen fits the height and opens on the most recent records.
      const k = clamp(ah / bh, 0.3, 1);
      return { k, x: pad.l + aw - b.x1 * k, y: pad.t + (ah - bh * k) / 2 - b.y0 * k };
    }
    const k = Math.min(aw / bw, ah / bh);
    return { k, x: pad.l + (aw - bw * k) / 2 - b.x0 * k, y: pad.t + (ah - bh * k) / 2 - b.y0 * k };
  }
  const head = scene.nodes.find((n) => n.role === "head");
  const hx = head?.x ?? 0;
  // As much of the trail behind the current record as stays legible; never less than the current record and its links.
  const kMin = compact ? 0.62 : 0.7;
  const left = clamp(b.x1 - aw / kMin, b.x0, Math.max(b.x0, hx - (compact ? 36 : scene.colW * 0.45)));
  const bw = b.x1 - left;
  const bh = b.y1 - b.y0;
  const k = clamp(Math.min(aw / bw, ah / bh), kMin, 1.08);
  const x = bw * k <= aw ? pad.l + (aw - bw * k) / 2 - left * k : pad.l - left * k;
  let y = pad.t + (ah - bh * k) / 2 - b.y0 * k;
  if (bh * k > ah) y = clamp(pad.t + ah / 2 - (head?.y ?? 0) * k, pad.t + ah - b.y1 * k, pad.t - b.y0 * k);
  return { k, x, y };
}

export function Field(props: FieldProps) {
  const { bundle, scene, compact, pad, evidence, peek, emphasis, activeRoute, onActivate, onEdge, onPeek, onMore, say } = props;
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const monoProbe = useRef<HTMLSpanElement>(null);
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

    const title = (key: string, font: string, max: number) => {
      const id = `${font}|${Math.round(max / 6)}|${key}`;
      const hit = s.cut.get(id);
      if (hit !== undefined) return hit;
      let text = summarize(p.bundle, key).title;
      ctx.font = font;
      if (ctx.measureText(text).width > max) {
        let [lo, hi] = [0, text.length];
        while (lo < hi) {
          const mid = (lo + hi + 1) >> 1;
          if (ctx.measureText(`${text.slice(0, mid).trimEnd()}…`).width <= max) lo = mid;
          else hi = mid - 1;
        }
        text = lo > 2 ? `${text.slice(0, lo).trimEnd()}…` : "";
      }
      if (s.cut.size > 4000) s.cut.clear();
      s.cut.set(id, text);
      return text;
    };
    const SERIF = (px: number, italic = false) => `${italic ? "italic " : ""}${px}px ${s.text}`;
    const MONO = (px: number) => `${px}px ${s.mono}`;
    const write = (text: string, x: number, y: number, font: string, color: string, o: { align?: CanvasTextAlign; back?: boolean; alpha?: number } = {}) => {
      if (!text) return 0;
      ctx.font = font;
      ctx.textAlign = o.align ?? "left";
      ctx.textBaseline = "middle";
      const w = ctx.measureText(text).width;
      if (o.back) {
        ctx.globalAlpha = 0.82;
        ctx.fillStyle = INK.ground;
        const x0 = o.align === "center" ? x - w / 2 : o.align === "right" ? x - w : x;
        ctx.fillRect(x0 - 4, y - 8, w + 8, 16);
      }
      ctx.globalAlpha = o.alpha ?? 1;
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
      ctx.globalAlpha = 1;
      return w;
    };

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = INK.ground;
    ctx.fillRect(0, 0, W, H);

    // Beds: a section through four kinds of record.
    const bedY = sc.beds.map((b, i) => {
      const f = s.prevBeds[i];
      return e < 1 && f ? { y0: mix(f.y0, b.y0, e), y1: mix(f.y1, b.y1, e) } : { y0: b.y0, y1: b.y1 };
    });
    const contact = (wy: number, i: number, sx: number) => Y(wy + wave((sx - vx) / k, i));
    sc.beds.forEach((b, i) => {
      const { y0, y1 } = bedY[i];
      ctx.beginPath();
      for (let sx = 0; sx <= W + 16; sx += 16) ctx.lineTo(sx, contact(y0, i, sx));
      for (let sx = W + 16; sx >= 0; sx -= 16) ctx.lineTo(sx, contact(y1, i + 1, sx));
      ctx.closePath();
      ctx.fillStyle = INK.bed[b.id];
      ctx.fill();
      ctx.lineWidth = 1;
      for (const f of [0.34, 0.67]) {
        ctx.beginPath();
        for (let sx = 0; sx <= W + 16; sx += 16) ctx.lineTo(sx, mix(contact(y0, i, sx), contact(y1, i + 1, sx), f));
        ctx.strokeStyle = INK.grain;
        ctx.stroke();
      }
      for (const [wy, j] of i === sc.beds.length - 1 ? [[y0, i], [y1, i + 1]] : [[y0, i]]) {
        ctx.beginPath();
        for (let sx = 0; sx <= W + 16; sx += 16) ctx.lineTo(sx, contact(wy, j, sx));
        ctx.strokeStyle = INK.contact;
        ctx.stroke();
      }
    });

    // Survey: the date scale.
    if (sc.mode === "survey" && bedY.length) {
      const top = Y(bedY[0].y0 - 6);
      const bottom = Y(bedY[bedY.length - 1].y0);
      const ly = Math.max(p.pad.t + 12, Y(sc.bounds.y0 + 12));
      for (const t of sc.ticks) {
        const sx = X(t.x);
        if (sx < -40 || sx > W + 40) continue;
        ctx.beginPath();
        ctx.moveTo(sx, top);
        ctx.lineTo(sx, bottom);
        ctx.strokeStyle = t.major ? "rgba(233,239,233,.10)" : "rgba(233,239,233,.045)";
        ctx.lineWidth = 1;
        ctx.stroke();
        if (t.major || k * 180 > 46) write(t.label, sx + 5, ly, MONO(t.major ? 10.5 : 9.5), t.major ? INK.muted : INK.faint);
      }
    }

    // Where each record is on screen this frame.
    const scr = new Map<string, P>();
    const alpha = new Map<string, number>();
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
    }
    s.scr = scr;

    const survey = sc.mode === "survey";
    const hover = s.hover ?? s.cursor;
    const stroke = (pts: P[], cls: string, width: number, a: number, glow = false, dash = 5) => {
      ctx.beginPath();
      pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
      const structural = cls !== "evidenced_relationship";
      ctx.setLineDash(structural ? [dash, dash * 0.8] : []);
      ctx.strokeStyle = structural ? INK.structural : INK.evidenced;
      ctx.lineWidth = width;
      ctx.globalAlpha = a;
      if (glow) {
        ctx.shadowColor = INK.glow;
        ctx.shadowBlur = 12;
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      ctx.setLineDash([]);
    };

    // Survey: the relationships of the record under the pointer, drawn only while it is there.
    const near = new Set<string>();
    if (survey && hover && scr.has(hover)) {
      const a = scr.get(hover) as P;
      for (const c of idx.adjacency.get(hover) ?? []) {
        const b = scr.get(c.other);
        if (!b) continue;
        near.add(c.other);
        stroke([a, b], c.edge.evidenceClass, 1, 0.55);
      }
    }

    // The relationships the scene holds.
    const pairs = new Map<string, number>();
    for (const ed of sc.edges) pairs.set(`${ed.a}|${ed.b}`, (pairs.get(`${ed.a}|${ed.b}`) ?? 0) + 1);
    const seen = new Map<string, number>();
    s.lines = [];
    for (const ed of sc.edges) {
      const [a, b] = [scr.get(ed.a), scr.get(ed.b)];
      if (!a || !b) continue;
      const pk = `${ed.a}|${ed.b}`;
      const j = seen.get(pk) ?? 0;
      seen.set(pk, j + 1);
      const pts = route(a, b, (j - ((pairs.get(pk) as number) - 1) / 2) * 7);
      s.lines.push({ edge: ed, pts });
      const fade = Math.min(alpha.get(ed.a) ?? 1, alpha.get(ed.b) ?? 1);
      const lit = ed.id === p.evidence || ed.id === s.hoverEdge || (!survey && hover !== null && (ed.b === hover || (ed.a === hover && ed.role !== "link")));
      if (ed.role === "trail") stroke(pts, ed.evidenceClass, 2.6, fade, true, 8);
      else if (ed.role === "route") {
        const on = p.activeRoute === null || p.activeRoute === ed.route;
        stroke(pts, ed.evidenceClass, lit || (on && p.activeRoute !== null) ? 2.4 : 1.8, (on ? 0.95 : 0.3) * fade, on, 7);
      } else if (ed.role === "via") stroke(pts, ed.evidenceClass, 1.2, 0.6 * fade);
      else stroke(pts, ed.evidenceClass, lit ? 2 : ed.role === "peek" ? 0.9 : 1.1, (lit ? 1 : ed.role === "peek" ? 0.3 : 0.5) * fade);
      if (ed.id === p.evidence && ed.role !== "trail") stroke(pts, ed.evidenceClass, 3.4, 0.28 * fade);
    }

    // Records.
    const dimmed = (n: SceneNode) => {
      if (!survey) return 1;
      if (n.key === hover || near.has(n.key)) return 1;
      if (hover && scr.has(hover) && near.size) return 0.2;
      if (p.emphasis) return p.emphasis.has(n.key) ? 1 : 0.13;
      if (n.routes.length) return p.activeRoute === null || n.routes.includes(p.activeRoute) ? 1 : 0.45;
      return p.activeRoute === null ? 0.62 : 0.3;
    };
    const rs = 3 * Math.pow(clamp(k, 0.5, 3.2), 0.62);
    for (const n of sc.nodes) {
      const q = scr.get(n.key) as P;
      if (q.x < -30 || q.x > W + 30 || q.y < -30 || q.y > H + 30) continue;
      const a = (alpha.get(n.key) ?? 1) * dimmed(n);
      const tone = TONE[n.type] ?? INK.muted;
      const r =
        n.role === "head" ? 8.5 : n.role === "trail" ? 6.5 : n.role === "neighbor" || n.role === "via" ? 5 : n.role === "peek" ? 4 : n.routes.length ? rs * 1.7 : p.emphasis?.has(n.key) || near.has(n.key) ? rs * 1.25 : rs;
      ctx.globalAlpha = a;
      if (n.role === "head") {
        ctx.beginPath();
        ctx.arc(q.x, q.y, 17, 0, Math.PI * 2);
        ctx.strokeStyle = INK.evidenced;
        ctx.lineWidth = 1;
        ctx.globalAlpha = a * 0.45;
        ctx.stroke();
        ctx.globalAlpha = a;
      }
      if (n.role !== "field" || n.routes.length) {
        // A ground-coloured collar keeps a line from running through a mark.
        shape(ctx, n.type, q.x, q.y, r + 3);
        ctx.fillStyle = INK.bed[n.bed];
        ctx.fill();
      }
      shape(ctx, n.type, q.x, q.y, r);
      if (HOLLOW.has(n.type)) {
        ctx.fillStyle = INK.bed[n.bed];
        ctx.fill();
        ctx.strokeStyle = tone;
        ctx.lineWidth = n.role === "field" ? 1.2 : 1.8;
        ctx.stroke();
      } else {
        ctx.fillStyle = tone;
        ctx.fill();
      }
      if (n.key === p.peek) {
        ctx.beginPath();
        ctx.arc(q.x, q.y, r + 6, 0, Math.PI * 2);
        ctx.setLineDash([2, 3]);
        ctx.strokeStyle = INK.text;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.globalAlpha = 1;
    }

    // Words.
    const boxes: { x0: number; y0: number; x1: number; y1: number }[] = [];
    const free = (x0: number, y0: number, x1: number, y1: number) => {
      if (boxes.some((b) => x0 < b.x1 && x1 > b.x0 && y0 < b.y1 && y1 > b.y0)) return false;
      boxes.push({ x0, y0, x1, y1 });
      return true;
    };
    if (survey) {
      const routeStart = new Map<string, number>();
      sc.edges.forEach((ed) => ed.route !== null && !([...routeStart.values()].includes(ed.route)) && routeStart.set(ed.a, ed.route));
      for (const n of sc.nodes) {
        const q = scr.get(n.key) as P;
        if (q.x < -60 || q.x > W + 60) continue;
        const a = dimmed(n);
        if (n.bed === "context") {
          const max = Math.max(40, 128 * k - 10);
          const t = title(n.key, SERIF(11), max);
          write(t, q.x, q.y + 15, SERIF(11), INK.muted, { align: "center", alpha: Math.max(0.35, a) });
          continue;
        }
        const ri = routeStart.get(n.key);
        if (ri !== undefined && (p.activeRoute === null || p.activeRoute === ri)) {
          const label = (p.routes[ri]?.kind ?? "").toUpperCase();
          ctx.font = MONO(9.5);
          const w = ctx.measureText(label).width;
          boxes.push({ x0: q.x - w - 16, y0: q.y - 22, x1: q.x + 4, y1: q.y - 6 });
          write(label, q.x - 8, q.y - 14, MONO(9.5), INK.text, { align: "right", back: true });
        }
      }
      // Titles: the active investigation's records, then whatever the zoom leaves room for.
      const wants = (n: SceneNode) => n.bed !== "context" && ((p.activeRoute !== null && n.routes.includes(p.activeRoute)) || (p.emphasis && p.emphasis.size <= 40 && p.emphasis.has(n.key)) || k >= 1.7);
      for (const pass of [0, 1])
        for (const n of sc.nodes) {
          const featured = (p.activeRoute !== null && n.routes.includes(p.activeRoute)) || Boolean(p.emphasis?.has(n.key));
          if (!wants(n) || featured !== (pass === 0)) continue;
          const q = scr.get(n.key) as P;
          if (q.x < p.pad.l || q.x > W || q.y < 0 || q.y > H) continue;
          const t = title(n.key, SERIF(11.5), 190);
          ctx.font = SERIF(11.5);
          const w = ctx.measureText(t).width;
          if (!free(q.x + 8, q.y - 8, q.x + 14 + w, q.y + 8)) continue;
          write(t, q.x + 10, q.y, SERIF(11.5), INK.text, { back: pass === 0, alpha: pass === 0 ? 1 : 0.86 * dimmed(n) });
        }
    } else {
      const col = sc.colW * k;
      const two = k >= 0.8;
      for (const n of sc.nodes) {
        const q = scr.get(n.key) as P;
        const a = alpha.get(n.key) ?? 1;
        if (q.x < -col || q.x > W + 20 || q.y < -40 || q.y > H + 40) continue;
        if (n.role === "trail" || n.role === "head" || n.role === "via") {
          const kicker = n.role === "via" ? "FOUND THROUGH" : `${String(n.step).padStart(2, "0")}  ${nodeTypeLabel(n.type).toUpperCase()}`;
          write(kicker, q.x - 8, q.y - 21, MONO(9.5), n.role === "head" ? INK.evidenced : INK.faint, { alpha: a });
          const f = SERIF(n.role === "head" ? 14.5 : 13);
          write(title(n.key, f, col - 22), q.x - 8, q.y + 24, f, n.role === "head" ? INK.text : INK.muted, { alpha: a });
        } else {
          const lit = n.key === hover || n.key === p.peek;
          const f = SERIF(n.role === "peek" ? 12 : 12.5);
          const max = col - 30;
          const edge = idx.edges.get(n.edges[0]);
          const sub = two && edge && n.anchor ? `${relationshipPhrase(edge.type, edge.from === n.anchor ? "out" : "in")}${n.edges.length > 1 ? ` +${n.edges.length - 1}` : ""}` : "";
          write(title(n.key, f, max), q.x + 12, sub ? q.y - 6 : q.y, f, lit ? "#ffffff" : n.role === "peek" ? INK.muted : INK.text, { alpha: a, back: n.role === "neighbor" && p.peek !== null });
          if (sub) {
            const fi = SERIF(10.5, true);
            const id = `${fi}|${Math.round(max / 6)}|sub|${sub}`;
            let cut = s.cut.get(id);
            if (cut === undefined) {
              ctx.font = fi;
              cut = sub;
              while (cut.length > 4 && ctx.measureText(`${cut}…`).width > max) cut = cut.slice(0, -2);
              if (cut !== sub) cut = `${cut.trimEnd()}…`;
              s.cut.set(id, cut);
            }
            write(cut, q.x + 12, q.y + 8, fi, INK.faint, { alpha: a });
          }
        }
      }
      s.mores = [];
      for (const m of sc.more) {
        const text = `+ ${m.count} more`;
        ctx.font = MONO(10.5);
        const w = ctx.measureText(text).width;
        const [mx, my] = [X(m.x) + 12, Y(m.y)];
        s.mores.push({ more: m, x: mx, y: my, w });
        ctx.beginPath();
        ctx.arc(X(m.x), my, 2, 0, Math.PI * 2);
        ctx.fillStyle = INK.faint;
        ctx.globalAlpha = e;
        ctx.fill();
        write(text, mx, my, MONO(10.5), INK.evidenced, { alpha: e });
      }
      for (const c of sc.captions) {
        const f = SERIF(11.5, true);
        const name = title(c.key, f, Math.max(90, c.kind === "linked" ? col - 78 : col * 0.7));
        const context = c.kind === "peek" && isContextType(c.key.slice(0, c.key.indexOf(":")));
        const text = c.kind === "linked" ? `Linked to ${name}` : context ? `Also classified under ${name}: context, not a connection` : `Linked to ${name}, one step further out`;
        write(text, X(c.x) - 6, Y(c.y), f, INK.faint, { alpha: e, back: true });
      }
    }

    // Bed names stay at the left edge.
    sc.beds.forEach((b, i) => {
      const y = contact(bedY[i].y0, i, p.pad.l + 14) + 15;
      if (y > -10 && y < H + 10) write(b.label.toUpperCase(), p.pad.l + 14, y, MONO(10), INK.evidenced, { back: true, alpha: 0.9 });
      if (survey)
        for (const lane of b.lanes) {
          const ly = Y(lane.y);
          if (b.id === "context" || Math.abs(ly - y) < 12) continue;
          write(`${nodeTypeLabel(lane.type, 2)}  ${lane.count}`, p.pad.l + 14, ly, SERIF(11, true), INK.faint, { back: true });
        }
    });
    if (survey && X(0) - p.pad.l > 118) write("FIRST EVIDENCED", X(0) - 12, Math.max(p.pad.t + 12, Y(sc.bounds.y0 + 12)), MONO(9.5), INK.faint, { align: "right" });

    // The keyboard cursor.
    if (s.cursor && scr.has(s.cursor)) {
      const q = scr.get(s.cursor) as P;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(q.x - 13, q.y - 13, 26, 26);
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
        s.prevBeds = s.beds;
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

  // A new scene: records move from where they were to where they now belong.
  useLayoutEffect(() => {
    const s = M();
    const p = live.current;
    s.prev = s.pos;
    s.prevBeds = s.beds;
    s.pos = new Map(p.scene.nodes.map((n) => [n.key, { x: n.x, y: n.y }]));
    s.beds = p.scene.beds.map((b) => ({ y0: b.y0, y1: b.y1 }));
    s.hover = s.hoverEdge = null;
    s.moved = false;
    if (s.cursor && !s.pos.has(s.cursor)) s.cursor = p.scene.nodes.find((n) => n.role === "head")?.key ?? null;
    if (!s.w) return;
    const to = rest(p.scene, s.w, s.h, p.pad, p.compact);
    if (!s.prev.size || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      s.view = to;
      s.from = s.to = null;
      s.dur = 0;
    } else {
      s.from = { ...s.view };
      s.to = to;
      s.t0 = performance.now();
      s.dur = 480;
    }
    paint();
  }, [scene.id, compact, paint]);

  // Size, fonts, wheel.
  useEffect(() => {
    const el = wrap.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const s = M();
    s.text = getComputedStyle(el).fontFamily || "serif";
    if (monoProbe.current) s.mono = getComputedStyle(monoProbe.current).fontFamily || "monospace";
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
      }
      paint();
    };
    const ro = new ResizeObserver(size);
    ro.observe(el);
    size();
    document.fonts?.ready.then(() => {
      s.cut.clear();
      paint();
    });
    const wheel = (ev: WheelEvent) => {
      ev.preventDefault();
      const r = el.getBoundingClientRect();
      const [mx, my] = [ev.clientX - r.left, ev.clientY - r.top];
      const k = clamp(s.view.k * Math.exp(-ev.deltaY * (ev.ctrlKey ? 0.012 : 0.0018)), 0.18, 4);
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
    glide(rest(live.current.scene, s.w, s.h, live.current.pad, live.current.compact), 260);
  }, [pad.l, pad.r, pad.t, pad.b, glide]);

  useEffect(paint, [paint, evidence, peek, emphasis, activeRoute]);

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
      // A label belongs to its record: the words beside a linked record pick it too.
      const onLabel = sc.mode === "focus" && (n.role === "neighbor" || n.role === "peek") && x > q.x && x < q.x + sc.colW * s.view.k - 24 && Math.abs(y - q.y) < 13;
      const dd = onLabel ? Math.min(d, reach * 0.6) : d;
      if (dd < bd) [best, bd] = [n, dd];
    }
    if (best) return { node: best };
    for (const m of s.mores) if (x > m.x - 16 && x < m.x + m.w + 8 && Math.abs(y - m.y) < 12) return { more: m.more };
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
    const w = Math.min(300, s.w - 24);
    return { x: clamp(q.x + 16 + w > s.w - live.current.pad.r ? q.x - 16 - w : q.x + 16, 8, Math.max(8, s.w - w - 8)), y: clamp(q.y + 14, 8, Math.max(8, s.h - 190)) };
  };

  const local = (ev: { clientX: number; clientY: number }): P => {
    const r = (wrap.current as HTMLDivElement).getBoundingClientRect();
    return { x: ev.clientX - r.left, y: ev.clientY - r.top };
  };

  const describeNode = (n: SceneNode) => {
    const t = summarize(bundle, n.key).title;
    const kind = nodeTypeLabel(n.type);
    if (n.role === "neighbor" || n.role === "peek") {
      const edge = bundle.index.edges.get(n.edges[0]);
      const anchor = n.anchor ? summarize(bundle, n.anchor).title : "";
      return `${kind}: ${t}. Linked to ${anchor}${edge ? `, ${EVIDENCE_CLASS_LABELS[edge.evidenceClass].toLowerCase()}` : ""}. Enter to step here.`;
    }
    if (n.role === "head") return `${kind}: ${t}. The current record, step ${n.step}.`;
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
        const k = clamp(s.view.k * (d / (s.down.pinch || d)), 0.18, 4);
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
    const k = clamp(s.view.k * f, 0.18, 4);
    const [cx, cy] = [pad.l + (s.w - pad.l - pad.r) / 2, s.h / 2];
    s.moved = true;
    glide({ k, x: cx - (cx - s.view.x) * (k / s.view.k), y: cy - (cy - s.view.y) * (k / s.view.k) }, 200);
  };
  const fit = () => {
    const s = M();
    s.moved = false;
    glide(rest(scene, s.w, s.h, pad, compact), 320);
  };

  const moveCursor = (to: SceneNode) => {
    const s = M();
    s.cursor = to.key;
    const w = s.pos.get(to.key) as P;
    const v = { ...s.view };
    const [sx, sy] = [w.x * v.k + v.x, w.y * v.k + v.y];
    if (sx < pad.l + 40) v.x += pad.l + 40 - sx;
    if (sx > s.w - pad.r - 200) v.x -= sx - (s.w - pad.r - 200);
    if (sy < pad.t + 40) v.y += pad.t + 40 - sy;
    if (sy > s.h - pad.b - 60) v.y -= sy - (s.h - pad.b - 60);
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
        const start = scene.nodes.find((n) => n.role === "head") ?? scene.nodes.find((n) => n.routes.length) ?? scene.nodes[0];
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
    else if (ev.key === "0") fit();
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
    body = (
      <>
        <p className="at-card-kind">
          {nodeTypeLabel(node.type)}
          {node.step ? ` · step ${node.step}` : ""}
          {node.bed === "context" ? " · context" : ""}
        </p>
        <p className="at-card-title">{sum.title}</p>
        {sum.subtitle ? <p className="at-card-sub">{sum.subtitle}</p> : null}
        {node.role === "neighbor" || node.role === "peek" || node.role === "via" ? (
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
        {node.role === "peek" ? <p className="at-card-note">Linked to {anchorTitle}. No relationship with the current record is drawn here.</p> : null}
        {node.role === "field" ? (
          <p className="at-card-note">
            {g?.firstEvidenced ? `First evidenced ${formatDate(g.firstEvidenced.date)} (${g.firstEvidenced.basis === "source_published" ? "source published" : "source accessed"}). ` : ""}
            {linkCount} {linkCount === 1 ? "relationship" : "relationships"} in this release.
            {node.bed === "context" ? " A shared classification is context. It does not link the records that carry it." : ""}
          </p>
        ) : null}
        <p className="at-card-actions">
          {node.role === "head" ? null : (
            <button type="button" className="at-btn" data-primary onClick={() => { drop(); onActivate(node); }}>
              {node.role === "neighbor" ? "Step here" : node.role === "peek" ? "Step here through it" : node.role === "trail" ? "Return here" : "Open"}
            </button>
          )}
          {node.role === "neighbor" ? (
            <button type="button" className="at-btn" onClick={() => onPeek(peek === node.key ? null : node.key)}>
              {peek === node.key ? "Hide its links" : "Show its links"}
            </button>
          ) : null}
          {node.edges[0] && node.role !== "field" ? (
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
        <p className="at-card-note">Select the line to read what it means and the sources cited for it.</p>
      </>
    );
  }

  return (
    <div
      ref={wrap}
      className="at-field"
      tabIndex={0}
      role="application"
      aria-label={scene.mode === "survey" ? "Atlas field: every record by date first evidenced" : "Atlas field: the trail and the records linked to the current record"}
      aria-describedby="at-field-help"
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={onPointerLeave}
    >
      <canvas ref={canvas} aria-hidden="true" />
      <span ref={monoProbe} className="at-mono-probe" aria-hidden="true" />
      <p id="at-field-help" className="sr-only">
        Arrow keys move between records. Enter opens a record or steps to it. E reads the evidence for its relationship. X shows or hides a linked record’s own links. Plus and minus zoom, zero fits the view,
        Escape clears. The Relationships panel lists the same links as text.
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
      <div className="at-zoom" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} onPointerMove={(e) => e.stopPropagation()}>
        <button type="button" className="at-icon" aria-label="Zoom in" onClick={() => zoom(1.35)}>
          +
        </button>
        <button type="button" className="at-icon" aria-label="Zoom out" onClick={() => zoom(1 / 1.35)}>
          −
        </button>
        <button type="button" className="at-icon at-icon-wide" onClick={fit}>
          Fit
        </button>
      </div>
    </div>
  );
}
