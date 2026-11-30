// G1 scatter — two continuous measures per item as a native scatter chart.
// Data-bound: the point cloud (embedded workbook). Positioned, not bound: point
// labels, axis titles. The chart's inner plot area is fixed by a manual layout
// so those positioned labels can be computed from the fixture.
import { arr, bool, num, obj, oneOf, optStr, str } from "../contract";
import { maxItems, minItems, uniqueLabels, within } from "../integrity";
import { C, GRID_LINE, MARK, TYPE, chartDefaults, fmt, scale, textWidth } from "../primitives";
import type { Area, ElementRole, IntegrityIssue, RenderHelpers, Renderer } from "../types";

export interface AxisSpec {
  label: string;
  min: number;
  max: number;
  step: number;
  dp: number;
}

export type Side = "r" | "l" | "t" | "b";

export interface ScatterPoint {
  label: string;
  x: number;
  y: number;
  /** Draw a positioned text label beside the point. */
  named: boolean;
  side: Side;
  highlight: boolean;
}

export interface ScatterData {
  xAxis: AxisSpec;
  yAxis: AxisSpec;
  points: ScatterPoint[];
}

export function parseAxis(x: unknown, path: string): AxisSpec {
  const o = obj(x, path);
  return {
    label: str(o.label, `${path}.label`),
    min: num(o.min, `${path}.min`),
    max: num(o.max, `${path}.max`),
    step: num(o.step, `${path}.step`),
    dp: o.dp === undefined ? 0 : num(o.dp, `${path}.dp`),
  };
}

export function parsePoints(x: unknown, path: string): ScatterPoint[] {
  return arr(x, path).map((p, i) => {
    const r = obj(p, `${path}[${i}]`);
    return {
      label: str(r.label, `${path}[${i}].label`),
      x: num(r.x, `${path}[${i}].x`),
      y: num(r.y, `${path}[${i}].y`),
      named: r.named === undefined ? false : bool(r.named, `${path}[${i}].named`),
      side: r.side === undefined ? "r" : oneOf(optStr(r.side, `${path}[${i}].side`), ["r", "l", "t", "b"] as const, `${path}[${i}].side`),
      highlight: r.highlight === undefined ? false : bool(r.highlight, `${path}[${i}].highlight`),
    };
  });
}

export function axisIssues(x: AxisSpec, y: AxisSpec, pts: { x: number; y: number }[]): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  for (const a of [x, y]) {
    if (!(a.max > a.min) || !(a.step > 0)) issues.push({ rule: "axis-explicit", message: `axis "${a.label}" needs max > min and step > 0` });
  }
  issues.push(...within(pts.map((p) => p.x), x.min, x.max, "x values"), ...within(pts.map((p) => p.y), y.min, y.max, "y values"));
  return issues;
}

export interface PlotGeometry {
  /** Chart frame passed to the native chart. */
  box: Area;
  /** Inner plot rectangle, inches. */
  plot: Area;
  /** Manual inner layout, fractions of the chart frame. */
  layout: { x: number; y: number; w: number; h: number };
  sx: (v: number) => number;
  sy: (v: number) => number;
}

/** Tick values from an explicit axis, for sizing the tick-label gutter. */
function tickLabels(a: AxisSpec): string[] {
  const out: string[] = [];
  for (let v = a.min, k = 0; v <= a.max + 1e-9 && k < 60; v += a.step, k++) out.push(fmt(v, a.dp));
  return out.length ? out : [fmt(a.max, a.dp)];
}

/**
 * Fixes the chart's inner plot area so overlays can be positioned from data.
 * `top` and `bottom` are bands kept free above and below the chart frame (axis titles,
 * threshold labels); `left` defaults to the width of the longest y tick label, so the
 * tick labels stand on the area's left edge; `right` is a free gutter beside the plot.
 */
export function plotGeometry(
  area: Area,
  xAxis: AxisSpec,
  yAxis: AxisSpec,
  opts: { top?: number; bottom?: number; left?: number; right?: number } = {},
): PlotGeometry {
  const top = opts.top ?? 0.34;
  const bottom = opts.bottom ?? 0.28;
  const box: Area = { x: area.x, y: area.y + top, w: area.w, h: area.h - top - bottom };
  const left = opts.left ?? Math.max(0.36, Math.max(...tickLabels(yAxis).map((t) => textWidth(t, TYPE.axis))) * 1.15 + 0.14);
  const right = opts.right ?? Math.max(0.14, (textWidth(fmt(xAxis.max, xAxis.dp), TYPE.axis) * 1.15) / 2);
  const padTop = 0.08;
  const padBottom = 0.32;
  const plot: Area = { x: box.x + left, y: box.y + padTop, w: box.w - left - right, h: box.h - padTop - padBottom };
  return {
    box,
    plot,
    layout: { x: left / box.w, y: padTop / box.h, w: plot.w / box.w, h: plot.h / box.h },
    sx: scale(xAxis.min, xAxis.max, plot.x, plot.x + plot.w),
    sy: scale(yAxis.min, yAxis.max, plot.y + plot.h, plot.y),
  };
}

/**
 * Native axis options shared by the XY families: explicit ranges, a baseline rule on the
 * x axis only, slate tick labels and (by default) light gridlines both ways, because the
 * points carry no value labels and are read against the scale.
 */
export function xyAxisOptions(xAxis: AxisSpec, yAxis: AxisSpec, g: PlotGeometry, opts: { grid?: boolean } = {}): Record<string, unknown> {
  const grid = opts.grid === false ? { style: "none" } : GRID_LINE;
  // Negative ticks take a true minus sign, matching fmt().
  const code = (dp: number) => {
    const body = dp > 0 ? `#,##0.${"0".repeat(dp)}` : "#,##0";
    return `${body};"\u2212"${body}`;
  };
  return {
    layout: g.layout,
    catAxisMinVal: xAxis.min,
    catAxisMaxVal: xAxis.max,
    catAxisMajorUnit: xAxis.step,
    valAxisMinVal: yAxis.min,
    valAxisMaxVal: yAxis.max,
    valAxisMajorUnit: yAxis.step,
    valAxisHidden: false,
    catAxisLineShow: true,
    valAxisLineShow: false,
    catAxisLabelFontSize: TYPE.axis,
    catAxisLabelColor: C.muted,
    catAxisLabelFormatCode: code(xAxis.dp),
    valAxisLabelFontSize: TYPE.axis,
    valAxisLabelColor: C.muted,
    valAxisLabelFormatCode: code(yAxis.dp),
    catGridLine: grid,
    valGridLine: grid,
    // When a range spans zero the axes cross at its minimum, so tick labels stay on the
    // plot edges instead of running through the cloud; zeroRules() then draws the zero lines.
    ...(yAxis.min < 0 ? { catAxisCrossesAt: "min" } : {}),
    ...(xAxis.min < 0 ? { valAxisCrossesAt: "min" } : {}),
  };
}

/** Graphite zero rules for an axis range that spans zero (the native axes then sit on the plot edges). */
export function zeroRules(h: RenderHelpers, xAxis: AxisSpec, yAxis: AxisSpec, g: PlotGeometry): void {
  const rule = { color: C.borderStrong, width: 0.75 };
  if (xAxis.min < 0 && xAxis.max > 0) h.line("zero-line-x", "axis", { x: g.sx(0), y: g.plot.y, w: 0, h: g.plot.h, line: rule });
  if (yAxis.min < 0 && yAxis.max > 0) h.line("zero-line-y", "axis", { x: g.plot.x, y: g.sy(0), w: g.plot.w, h: 0, line: rule });
}

/**
 * Axis titles as text: the y measure on the top-left edge above its tick labels, the x
 * measure under the right end of the axis. Position says which is which.
 */
export function axisTitles(h: RenderHelpers, xAxis: AxisSpec, yAxis: AxisSpec, g: PlotGeometry, opts: { yWidth?: number } = {}): void {
  h.text("axis-title-y", "axis", yAxis.label, {
    x: h.area.x, y: h.area.y, w: opts.yWidth ?? g.plot.x + g.plot.w - h.area.x, h: 0.26, fontSize: TYPE.axis, bold: true, color: C.muted, valign: "middle",
  });
  h.text("axis-title-x", "axis", xAxis.label, {
    x: g.plot.x, y: h.area.y + h.area.h - 0.26, w: g.plot.w, h: 0.26, fontSize: TYPE.axis, bold: true, color: C.muted, align: "right", valign: "middle",
  });
}

export interface LabelBox {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Cost of a label covering this box (default 30, a mark or a key; rules and leaders use less, own marks more). */
  weight?: number;
  /** A data mark: a label must not sit closer to it than to its own mark. */
  mark?: boolean;
}

export const overlaps = (a: LabelBox, b: LabelBox): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

const overlapArea = (a: LabelBox, b: LabelBox): number =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/** Estimated rendered width; Archivo sets about 10% narrower than textWidth, which is the slack. */
export const measure = (t: string, pt: number, bold = false): number => textWidth(t, pt, bold);

/** Line height in inches for a label set at `pt`. */
export const lineHeight = (pt: number): number => (pt * 1.22) / 72;

/**
 * Greedy word wrap to an estimated width. Used only to size a box: the string itself is
 * written whole in one text run and wraps naturally inside that box.
 */
export function wrapLines(text: string, pt: number, bold: boolean, maxW: number): string[] {
  const lines: string[] = [];
  let cur = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && measure(next, pt, bold) > maxW) {
      lines.push(cur);
      cur = word;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [text];
}

type Spot = "r" | "l" | "t" | "b" | "tr" | "tl" | "br" | "bl";

/** Thin leader from a mark's edge to the nearest point of its label box. */
export function leader(h: RenderHelpers, name: string, cx: number, cy: number, r: number, box: LabelBox, color: string = C.borderStrong): void {
  const qx = Math.min(Math.max(cx, box.x), box.x + box.w);
  const qy = Math.min(Math.max(cy, box.y), box.y + box.h);
  const d = Math.hypot(qx - cx, qy - cy);
  if (d < r + 0.06) return;
  const px = cx + ((qx - cx) / d) * r;
  const py = cy + ((qy - cy) / d) * r;
  h.line(name, "annot", {
    x: Math.min(px, qx), y: Math.min(py, qy), w: Math.abs(qx - px), h: Math.abs(qy - py),
    flipV: (qx - px) * (qy - py) < 0, line: { color, width: 0.5 },
  });
}

/** Options for a positioned label; see `placeLabel`. */
export interface LabelOpts {
  color?: string; bold?: boolean; w?: number; size?: number; bounds?: Area; avoid?: LabelBox[]; sub?: string;
  maxW?: number; markR?: number; leaderColor?: string;
}

/** One label to place: the mark it names and how it is set. */
export interface LabelSpec {
  name: string;
  text: string;
  cx: number;
  cy: number;
  gap: number;
  side: Side;
  opts?: LabelOpts;
  /**
   * Explicit candidate boxes, for a label that names a line rather than a mark (a threshold
   * rule): each with its own base cost. No leader is drawn to such a label.
   */
  spots?: { x: number; y: number; w: number; h: number; align: string; cost: number }[];
  /** Element role for the drawn text; "label" by default. */
  role?: ElementRole;
}

interface LabelSpot {
  box: LabelBox & { align: string; nameH: number };
  /** Cost against the label's fixed obstacles plus its distance from its mark. */
  cost: number;
  /** Small boxes along the leader, if one is drawn, so other labels keep off it. */
  trail: LabelBox[];
}

/** Covering another label is as bad as covering a mark. */
const LABEL_WEIGHT = 30;
/** A leader through a label reads as a strike-through: well above crowding, still below covering a mark or label. */
const TRAIL_WEIGHT = 20;
/** Candidate spots kept per label for the joint search. */
const KEEP = 96;
/** Of those, the cheapest kept in each of eight directions from the mark. */
const PER_SECTOR = 6;

const nearestOn = (cx: number, cy: number, b: LabelBox) => {
  const qx = Math.min(Math.max(cx, b.x), b.x + b.w);
  const qy = Math.min(Math.max(cy, b.y), b.y + b.h);
  return { qx, qy, d: Math.hypot(qx - cx, qy - cy) };
};

/** Points along the leader from a mark's edge to its label, as small obstacle boxes. */
function trailOf(cx: number, cy: number, r: number, b: LabelBox): LabelBox[] {
  const { qx, qy, d } = nearestOn(cx, cy, b);
  if (d <= r) return [];
  const n = Math.max(2, Math.ceil((d - r) / 0.08));
  const out: LabelBox[] = [];
  for (let k = 1; k < n; k++) {
    const t = r / d + ((1 - r / d) * k) / n;
    out.push({ x: cx + (qx - cx) * t - 0.02, y: cy + (qy - cy) * t - 0.02, w: 0.04, h: 0.04, weight: TRAIL_WEIGHT });
  }
  return out;
}

/**
 * Candidate spots for one label, cheapest first, each costed against the label's fixed
 * obstacles (`opts.avoid`: other marks, rules, keys) and its distance from its mark.
 * Long names wrap (never truncate) to at most `maxW` inches, or to a narrower, taller block
 * that can slip into a gap the wide one cannot. Candidates are the four sides, then the
 * diagonals, then the same spots further out, then a grid of nearby spots. A box costs for
 * covering an obstacle, for standing a hair from one, for leaving `bounds`, for standing
 * nearer another mark than its own (it would seem to name that mark) and, when it needs a
 * leader, for the leader's length and what it crosses.
 */
function labelCandidates(spec: LabelSpec): LabelSpot[] {
  const { text, cx, cy, gap, side } = spec;
  const opts = spec.opts ?? {};
  if (spec.spots) {
    const fixedOnly = opts.avoid ?? [];
    const scoredSpots = spec.spots.map((c) => {
      const pad = { x: c.x - 0.04, y: c.y - 0.03, w: c.w + 0.08, h: c.h + 0.06 };
      const hit = fixedOnly.reduce((a, o) => (overlaps(c, o) ? a + (o.weight ?? 30) + overlapArea(c, o) * 120 : overlaps(pad, o) ? a + 2.5 : a), 0);
      return { box: { x: c.x, y: c.y, w: c.w, h: c.h, nameH: c.h, align: c.align }, cost: c.cost + hit, trail: [] as LabelBox[] };
    });
    scoredSpots.sort((p, q) => p.cost - q.cost);
    return scoredSpots.slice(0, KEEP);
  }
  const size = opts.size ?? TYPE.label;
  const bold = opts.bold ?? false;
  const maxW = opts.maxW ?? 2.1;
  const subW = opts.sub ? measure(opts.sub, TYPE.axis) : 0;
  const subH = opts.sub ? lineHeight(TYPE.axis) + 0.02 : 0;
  const shapeFor = (limit: number) => {
    const lines = wrapLines(text, size, bold, limit);
    const w = opts.w ?? Math.max(Math.max(...lines.map((l) => measure(l, size, bold))), subW) + 0.1;
    const nameH = lines.length * lineHeight(size) + 0.06;
    return { w, nameH, hh: nameH + subH, lines: lines.length };
  };
  const wide = shapeFor(opts.w ? opts.w - 0.08 : maxW);
  const narrow = shapeFor(Math.max(1.0, maxW * 0.6));
  const shapes = opts.w || narrow.lines === wide.lines ? [wide] : [wide, narrow];
  const d = Math.SQRT1_2;
  type Cand = LabelSpot["box"];
  const boxAt = (s: Spot, g: number, sh: typeof wide): Cand => {
    const { w, hh, nameH } = sh;
    switch (s) {
      case "r": return { x: cx + g, y: cy - hh / 2, w, h: hh, nameH, align: "left" };
      case "l": return { x: cx - g - w, y: cy - hh / 2, w, h: hh, nameH, align: "right" };
      case "t": return { x: cx - w / 2, y: cy - g - hh, w, h: hh, nameH, align: "center" };
      case "b": return { x: cx - w / 2, y: cy + g, w, h: hh, nameH, align: "center" };
      case "tr": return { x: cx + g * d, y: cy - g * d - hh, w, h: hh, nameH, align: "left" };
      case "tl": return { x: cx - g * d - w, y: cy - g * d - hh, w, h: hh, nameH, align: "right" };
      case "br": return { x: cx + g * d, y: cy + g * d, w, h: hh, nameH, align: "left" };
      default: return { x: cx - g * d - w, y: cy + g * d, w, h: hh, nameH, align: "right" };
    }
  };
  const b = opts.bounds;
  const clamp = (r: Cand): Cand => {
    if (!b) return r;
    const x = Math.min(Math.max(r.x, b.x), Math.max(b.x, b.x + b.w - r.w));
    const y = Math.min(Math.max(r.y, b.y), Math.max(b.y, b.y + b.h - r.h));
    return { ...r, x, y };
  };
  const mr = opts.markR ?? POINT_DIAM / 2 + 0.03;
  const fixed = opts.avoid ?? [];
  // The label's own mark is an obstacle too, so a clamp never lands on it.
  const own: LabelBox = { x: cx - mr, y: cy - mr, w: 2 * mr, h: 2 * mr, weight: 100 };
  // A label is kept a hair clear of other marks too, so it never seems to name a neighbour;
  // standing close to its own mark is the point, so only covering it costs.
  const hitCost = (box: LabelBox) => {
    const pad = { x: box.x - 0.04, y: box.y - 0.03, w: box.w + 0.08, h: box.h + 0.06 };
    const near = fixed.reduce((a, o) => (overlaps(box, o) ? a + (o.weight ?? 30) + overlapArea(box, o) * 120 : overlaps(pad, o) ? a + 2.5 : a), 0);
    return near + (overlaps(box, own) ? 100 + overlapArea(box, own) * 120 : 0);
  };
  const needsLeader = (box: LabelBox) => nearestOn(cx, cy, box).d > gap + 0.3;
  const leaderCost = (box: LabelBox) => {
    if (!needsLeader(box)) return 0;
    const t = trailOf(cx, cy, mr, box);
    const crossed = fixed.filter((o) => t.some((p) => overlaps(p, o)));
    return 0.8 + nearestOn(cx, cy, box).d * 2 + crossed.length * 4;
  };
  const otherMarks = fixed.filter((o) => o.mark);
  // A label nearer another mark than its own seems to name that mark; without a leader to
  // say otherwise that is a misreading, so it costs more and reaches further.
  const ambiguity = (box: LabelBox) => {
    const own = nearestOn(cx, cy, box).d - mr;
    const led = needsLeader(box);
    const reach = led ? 0.14 : 0.3;
    return otherMarks.some((o) => {
      const r = o.w / 2;
      const near = nearestOn(o.x + r, o.y + o.h / 2, box).d - r;
      return near < reach && near < own;
    }) ? (led ? 3 : 7) : 0;
  };
  const all: { box: Cand; cost: number }[] = [];
  const sides: Spot[] = [side, ...(["r", "l", "t", "b"] as const).filter((s) => s !== side)];
  const diag: Spot[] = side === "l" ? ["tl", "bl", "tr", "br"] : side === "t" ? ["tr", "tl", "br", "bl"] : side === "b" ? ["br", "bl", "tr", "tl"] : ["tr", "br", "tl", "bl"];
  const rings = [gap, gap + 0.2, gap + 0.45, gap + 0.8, gap + 1.2, gap + 1.7];
  shapes.forEach((sh, si) => {
    rings.forEach((g, ring) => {
      [...sides, ...diag].forEach((s, k) => {
        const raw = boxAt(s, g, sh);
        const box = clamp(raw);
        const shift = Math.hypot(box.x - raw.x, box.y - raw.y);
        all.push({ box, cost: shift * 2.5 + ring * 1.2 + k * 0.08 + si * 0.9 });
      });
    });
    if (!b) return;
    for (let dy = -1.4; dy <= 1.4 + 1e-9; dy += 0.1) {
      for (let dx = -2.6; dx <= 2.6 + 1e-9; dx += 0.15) {
        const raw: Cand = {
          x: cx + dx - sh.w / 2, y: cy + dy - sh.hh / 2, w: sh.w, h: sh.hh, nameH: sh.nameH,
          align: dx > 0.3 ? "left" : dx < -0.3 ? "right" : "center",
        };
        const box = clamp(raw);
        if (Math.abs(box.x - raw.x) + Math.abs(box.y - raw.y) > 0.01) continue;
        all.push({ box, cost: 1.5 + Math.hypot(dx, dy) * 1.2 + si * 0.9 });
      }
    }
  });
  const scored = all.map((c) => ({ box: c.box, cost: c.cost + hitCost(c.box) + leaderCost(c.box) + ambiguity(c.box) }));
  scored.sort((p, q) => p.cost - q.cost);
  // Keep the cheapest spot in each 0.15 in cell, so the joint search has real alternatives
  // rather than many copies of one spot, and keep the cheapest few in every direction from
  // the mark, so a label crowded on one side can always move to another.
  const seen = new Set<string>();
  const uniq: typeof scored = [];
  for (const c of scored) {
    const key = `${Math.round(c.box.x / 0.15)},${Math.round(c.box.y / 0.15)},${c.box.w.toFixed(2)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    uniq.push(c);
  }
  const sector = (c: (typeof scored)[number]) => {
    const a = Math.atan2(c.box.y + c.box.h / 2 - cy, c.box.x + c.box.w / 2 - cx);
    return (Math.round((a / Math.PI) * 4) + 8) % 8;
  };
  const per = new Array(8).fill(0);
  const chosen = new Set<number>();
  uniq.forEach((c, k) => {
    const sc = sector(c);
    if (per[sc] < PER_SECTOR) {
      per[sc]++;
      chosen.add(k);
    }
  });
  for (let k = 0; k < uniq.length && chosen.size < KEEP; k++) chosen.add(k);
  const out: LabelSpot[] = [...chosen]
    .sort((p, q) => p - q)
    .map((k) => uniq[k])
    .map((c) => ({ box: c.box, cost: c.cost, trail: needsLeader(c.box) ? trailOf(cx, cy, mr, c.box) : [] }));
  return out;
}

/** Cost of two placed labels standing together: overlap, crowding, or one over the other's leader. */
function pairCost(a: LabelSpot, b: LabelSpot): number {
  let c = 0;
  if (overlaps(a.box, b.box)) c += LABEL_WEIGHT + overlapArea(a.box, b.box) * 120;
  else {
    const pad = { x: a.box.x - 0.04, y: a.box.y - 0.03, w: a.box.w + 0.08, h: a.box.h + 0.06 };
    if (overlaps(pad, b.box)) c += 2.5;
  }
  if (b.trail.some((t) => overlaps(a.box, t))) c += TRAIL_WEIGHT;
  if (a.trail.some((t) => overlaps(b.box, t))) c += TRAIL_WEIGHT;
  return c;
}

function drawLabel(h: RenderHelpers, spec: LabelSpec, spot: LabelSpot): LabelBox {
  const opts = spec.opts ?? {};
  const size = opts.size ?? TYPE.label;
  const { x, y, w, h: hh, nameH, align } = spot.box;
  h.text(spec.name, spec.role ?? "label", spec.text, {
    x, y, w, h: nameH, fontSize: size, color: opts.color ?? C.ink, bold: opts.bold ?? false, align, valign: "middle",
  });
  if (opts.sub) {
    h.text(`${spec.name}-value`, "label", opts.sub, {
      x, y: y + nameH - 0.03, w, h: hh - nameH, fontSize: TYPE.axis, color: C.muted, align, valign: "middle",
    });
  }
  const placed = { x, y, w, h: hh };
  if (spot.trail.length) leader(h, `${spec.name}-leader`, spec.cx, spec.cy, opts.markR ?? POINT_DIAM / 2 + 0.03, placed, opts.leaderColor);
  return placed;
}

/**
 * Positioned label beside a mark. `gap` is the clearance from the mark centre; `sub` adds
 * a second, quieter line (a value) under the name; a label set away from its mark gets a
 * 0.5 pt leader. Returns the box it used so later labels can avoid it.
 */
export function placeLabel(h: RenderHelpers, name: string, text: string, cx: number, cy: number, gap: number, side: Side, opts: LabelOpts = {}): LabelBox {
  const spec: LabelSpec = { name, text, cx, cy, gap, side, opts };
  return drawLabel(h, spec, labelCandidates(spec)[0]);
}

/**
 * Places a set of labels jointly. Each label gets its cheapest candidate spots against its
 * fixed obstacles (`opts.avoid`); the labels are then set greedily in the given order (so
 * put the focus first) and improved by moving one label at a time, then pairs of labels
 * together, to the spots that lower the total cost: each label's own cost plus a cost for
 * every two labels that overlap, crowd each other or cover each other's leader. Pair moves
 * undo the usual greedy failure, a long name taking a small neighbour's only clear spot;
 * a short simulated anneal then escapes longer chains. Deterministic: the anneal uses a
 * fixed-seed generator and every loop runs in a fixed order.
 */
export function placeLabels(h: RenderHelpers, specs: LabelSpec[]): LabelBox[] {
  const n = specs.length;
  const cands = specs.map(labelCandidates);
  const memo = new Map<number, number>();
  const pc = (i: number, a: number, j: number, b: number): number => {
    if (i > j) return pc(j, b, i, a);
    const key = ((i * KEEP + a) * n + j) * KEEP + b;
    let v = memo.get(key);
    if (v === undefined) {
      v = pairCost(cands[i][a], cands[j][b]);
      memo.set(key, v);
    }
    return v;
  };
  const pick = specs.map(() => -1);
  const local = (i: number, a: number, skip = -1) =>
    pick.reduce((s, pj, j) => (j !== i && j !== skip && pj >= 0 ? s + pc(i, a, j, pj) : s), cands[i][a].cost);
  const bestFor = (i: number) => {
    let best = 0;
    let bv = Number.POSITIVE_INFINITY;
    cands[i].forEach((_, a) => {
      const v = local(i, a);
      if (v < bv - 1e-9) {
        bv = v;
        best = a;
      }
    });
    return best;
  };
  specs.forEach((_, i) => {
    pick[i] = bestFor(i);
  });
  const singles = () => {
    for (let round = 0; round < 20; round++) {
      let changed = false;
      specs.forEach((_, i) => {
        const a = bestFor(i);
        if (local(i, a) < local(i, pick[i]) - 1e-9) {
          pick[i] = a;
          changed = true;
        }
      });
      if (!changed) return;
    }
  };
  const pairs = () => {
    for (let round = 0; round < 6; round++) {
      let improved = false;
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          if (Math.hypot(specs[i].cx - specs[j].cx, specs[i].cy - specs[j].cy) > 4) continue;
          const cur = local(i, pick[i], j) + local(j, pick[j], i) + pc(i, pick[i], j, pick[j]);
          const extI = cands[i].map((_, a) => local(i, a, j));
          const extJ = cands[j].map((_, b) => local(j, b, i));
          let bv = cur;
          let ba = pick[i];
          let bb = pick[j];
          extI.forEach((ei, a) => {
            if (ei >= bv) return;
            extJ.forEach((ej, b) => {
              const v = ei + ej + pc(i, a, j, b);
              if (v < bv - 1e-9) {
                bv = v;
                ba = a;
                bb = b;
              }
            });
          });
          if (bv < cur - 1e-6) {
            pick[i] = ba;
            pick[j] = bb;
            improved = true;
          }
        }
      }
      singles();
      if (!improved) return;
    }
  };
  const total = () => {
    let t = 0;
    for (let i = 0; i < n; i++) {
      t += cands[i][pick[i]].cost;
      for (let j = i + 1; j < n; j++) t += pc(i, pick[i], j, pick[j]);
    }
    return t;
  };
  singles();
  pairs();
  // Annealing: a label stuck in a bad spot is often blocked by a chain of three or more
  // labels, which no single or pair move undoes. Simulated annealing over the same
  // candidates escapes those chains; a fixed-seed generator keeps it deterministic, and the
  // best arrangement seen is kept, so it can only improve on the local search above.
  let best = pick.slice();
  let bestT = total();
  if (bestT > 1e-6 && n > 1) {
    for (let run = 0; run < 6; run++) {
      let seed = 0x9e3779b9 ^ (run * 0x85ebca6b) ^ n;
      const rnd = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      best.forEach((v, k) => (pick[k] = v));
      let cur = bestT;
      const steps = 8000 * n;
      const t0 = 40;
      const t1 = 0.05;
      for (let s = 0; s < steps; s++) {
        const temp = t0 * Math.pow(t1 / t0, s / steps);
        const i = Math.floor(rnd() * n);
        const b = Math.floor(rnd() * cands[i].length);
        const a = pick[i];
        if (a === b) continue;
        let delta = cands[i][b].cost - cands[i][a].cost;
        for (let j = 0; j < n; j++) if (j !== i) delta += pc(i, b, j, pick[j]) - pc(i, a, j, pick[j]);
        if (delta <= 0 || rnd() < Math.exp(-delta / temp)) {
          pick[i] = b;
          cur += delta;
          if (cur < bestT - 1e-6) {
            bestT = cur;
            best = pick.slice();
          }
        }
      }
      // Polish where the run ended; it often settles below anything seen while hot.
      singles();
      pairs();
      const polished = total();
      if (polished < bestT - 1e-6) {
        bestT = polished;
        best = pick.slice();
      }
    }
    best.forEach((v, k) => (pick[k] = v));
    singles();
    pairs();
  }
  return specs.map((spec, i) => drawLabel(h, spec, cands[i][pick[i]]));
}

/** Marker options shared by the scatter families: 8 pt discs with a plaster keyline so neighbours separate. */
export const POINT_MARKER = {
  lineSize: 0,
  lineDataSymbol: "circle",
  lineDataSymbolSize: 8,
  lineDataSymbolLineSize: 0.75,
  lineDataSymbolLineColor: C.paper,
} as const;

/** Marker diameter in inches for POINT_MARKER. */
export const POINT_DIAM = 8 / 72;

/** Two-series split (base / focus) over one shared X column; blanks are NaN (written as empty cells). */
export function splitSeries(
  points: { x: number; y: number; highlight: boolean }[],
  neutralName: string,
  accentName: string,
): { data: { name: string; values: number[] }[]; colors: string[] } {
  const xs = points.map((p) => p.x);
  const base = { name: neutralName, values: points.map((p) => (p.highlight ? Number.NaN : p.y)) };
  const hi = points.some((p) => p.highlight);
  const data = [{ name: "X", values: xs }, base];
  const colors: string[] = [MARK.base];
  if (hi) {
    data.push({ name: accentName, values: points.map((p) => (p.highlight ? p.y : Number.NaN)) });
    colors.push(MARK.focus);
  }
  return { data, colors };
}

export const scatter: Renderer<ScatterData> = {
  id: "scatter",
  parse(d) {
    const o = obj(d, "data");
    return { xAxis: parseAxis(o.xAxis, "data.xAxis"), yAxis: parseAxis(o.yAxis, "data.yAxis"), points: parsePoints(o.points, "data.points") };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...minItems(d.points.length, 6, "points"),
      ...maxItems(d.points.length, 30, "points"),
      ...uniqueLabels(d.points.map((p) => p.label), "point labels"),
      ...axisIssues(d.xAxis, d.yAxis, d.points),
    ];
    const named = d.points.filter((p) => p.named || p.highlight).length;
    if (named > 6) issues.push({ rule: "labelled-points-limit", message: `${named} labelled points exceed the legible maximum of 6` });
    if (d.points.filter((p) => p.highlight).length > 1) issues.push({ rule: "single-accent", message: "at most one point may carry the accent" });
    return issues;
  },
  render(h, d) {
    const g = plotGeometry(h.area, d.xAxis, d.yAxis);
    const { plot } = g;
    const { data, colors } = splitSeries(d.points, "Sites", "Highlighted site");
    const focus = d.points.find((p) => p.highlight);

    h.chart(
      "scatter-plot",
      h.charts.scatter,
      data,
      chartDefaults(g.box, {
        ...xyAxisOptions(d.xAxis, d.yAxis, g),
        ...POINT_MARKER,
        chartColors: colors,
        altText: `Scatter chart of ${d.yAxis.label} against ${d.xAxis.label}, ${d.points.length} points`,
      }),
    );
    axisTitles(h, d.xAxis, d.yAxis, g);
    zeroRules(h, d.xAxis, d.yAxis, g);

    const marks: LabelBox[] = d.points.map((p) => ({
      x: g.sx(p.x) - POINT_DIAM / 2, y: g.sy(p.y) - POINT_DIAM / 2, w: POINT_DIAM, h: POINT_DIAM, mark: true,
    }));
    // The focus point gets a ring and a short malachite tick on each axis edge: enough to
    // read its position against both scales without rules crossing the cloud.
    if (focus) {
      const fx = g.sx(focus.x);
      const fy = g.sy(focus.y);
      const tick = { color: MARK.focus, width: 1.5 };
      h.line("focus-tick-x", "annot", { x: fx, y: plot.y + plot.h - 0.09, w: 0, h: 0.09, line: tick });
      h.line("focus-tick-y", "annot", { x: plot.x, y: fy, w: 0.09, h: 0, line: tick });
      h.shape("focus-ring", "annot", h.shapes.ellipse, {
        x: fx - 0.12, y: fy - 0.12, w: 0.24, h: 0.24, fill: { color: C.paper, transparency: 100 }, line: { color: MARK.focus, width: 1 },
      });
    }
    // Focus label first so the ordinary labels move around it, not the reverse.
    const order = d.points.map((p, i) => ({ p, i })).filter(({ p }) => p.named || p.highlight).sort((a, b) => Number(b.p.highlight) - Number(a.p.highlight));
    const focusRing: LabelBox[] = focus ? [{ x: g.sx(focus.x) - 0.13, y: g.sy(focus.y) - 0.13, w: 0.26, h: 0.26 }] : [];
    placeLabels(
      h,
      order.map(({ p, i }) => ({
        name: `point-label-${i}`, text: p.label, cx: g.sx(p.x), cy: g.sy(p.y), gap: p.highlight ? 0.17 : 0.1, side: p.side,
        opts: {
          color: p.highlight ? MARK.focus : C.ink,
          bold: p.highlight,
          size: p.highlight ? TYPE.value : TYPE.label,
          bounds: plot,
          avoid: [...marks.filter((_, k) => k !== i), ...(p.highlight ? [] : focusRing)],
          markR: p.highlight ? 0.13 : undefined,
        },
      })),
    );
  },
};
