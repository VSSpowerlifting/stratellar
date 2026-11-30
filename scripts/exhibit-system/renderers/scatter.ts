// G1 scatter — two continuous measures per item as a native scatter chart.
// Data-bound: the point cloud (embedded workbook). Positioned, not bound: point
// labels, axis titles. The chart's inner plot area is fixed by a manual layout
// so those positioned labels can be computed from the fixture.
import { arr, bool, num, obj, oneOf, optStr, str } from "../contract";
import { maxItems, minItems, uniqueLabels, within } from "../integrity";
import { C, GRID_LINE, MARK, TYPE, chartDefaults, fmt, scale, textWidth } from "../primitives";
import type { Area, IntegrityIssue, RenderHelpers, Renderer } from "../types";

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
  const code = (dp: number) => (dp > 0 ? `#,##0.${"0".repeat(dp)}` : "#,##0");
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
  };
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
}

const overlaps = (a: LabelBox, b: LabelBox): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * Positioned label beside a mark. `gap` is the clearance from the mark centre. The box is
 * sized to the text. With `bounds`, a label that would leave the plot (or, with `avoid`,
 * cover another mark or label) moves to the next free side instead of being clipped.
 * `sub` adds a second, quieter line (a value) under the name.
 * Returns the box it used so later labels can avoid it.
 */
export function placeLabel(
  h: RenderHelpers,
  name: string,
  text: string,
  cx: number,
  cy: number,
  gap: number,
  side: Side,
  opts: { color?: string; bold?: boolean; w?: number; size?: number; bounds?: Area; avoid?: LabelBox[]; sub?: string } = {},
): LabelBox {
  const size = opts.size ?? TYPE.label;
  const fit = (t: string, pt: number, bold: boolean) => textWidth(t, pt, bold) * 1.12 + 0.06;
  const w = opts.w ?? Math.max(fit(text, size, opts.bold ?? false), opts.sub ? fit(opts.sub, TYPE.axis, false) : 0);
  const lineH = 0.26;
  const hh = opts.sub ? lineH + 0.2 : lineH;
  const boxFor = (s: Side): LabelBox & { align: string } =>
    s === "r" ? { x: cx + gap, y: cy - hh / 2, w, h: hh, align: "left" }
    : s === "l" ? { x: cx - gap - w, y: cy - hh / 2, w, h: hh, align: "right" }
    : s === "t" ? { x: cx - w / 2, y: cy - gap - hh, w, h: hh, align: "center" }
    : { x: cx - w / 2, y: cy + gap, w, h: hh, align: "center" };
  const b = opts.bounds;
  const inside = (r: LabelBox) => !b || (r.x >= b.x - 0.01 && r.x + r.w <= b.x + b.w + 0.01 && r.y >= b.y - 0.01 && r.y + r.h <= b.y + b.h + 0.01);
  const free = (r: LabelBox) => !(opts.avoid ?? []).some((o) => overlaps(r, o));
  const order: Side[] = [side, ...(["r", "l", "t", "b"] as const).filter((s) => s !== side)];
  const pick = order.find((s) => inside(boxFor(s)) && free(boxFor(s))) ?? order.find((s) => inside(boxFor(s))) ?? side;
  const pos = boxFor(pick);
  if (b) {
    pos.x = Math.min(Math.max(pos.x, b.x), Math.max(b.x, b.x + b.w - w));
    pos.y = Math.min(Math.max(pos.y, b.y), Math.max(b.y, b.y + b.h - hh));
  }
  h.text(name, "label", text, {
    x: pos.x, y: pos.y, w, h: lineH, fontSize: size, color: opts.color ?? C.ink, bold: opts.bold ?? false, align: pos.align, valign: "middle",
  });
  if (opts.sub) {
    h.text(`${name}-value`, "label", opts.sub, {
      x: pos.x, y: pos.y + lineH - 0.04, w, h: 0.24, fontSize: TYPE.axis, color: C.muted, align: pos.align, valign: "middle",
    });
  }
  return { x: pos.x, y: pos.y, w, h: hh };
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

    const marks: LabelBox[] = d.points.map((p) => ({
      x: g.sx(p.x) - POINT_DIAM / 2, y: g.sy(p.y) - POINT_DIAM / 2, w: POINT_DIAM, h: POINT_DIAM,
    }));
    // The focus point gets a ring and two fine guides to the axes, so its position reads against both scales.
    if (focus) {
      const fx = g.sx(focus.x);
      const fy = g.sy(focus.y);
      const guide = { color: MARK.focus, width: 0.75, dashType: "sysDash" };
      h.line("focus-guide-x", "annot", { x: fx, y: fy + 0.12, w: 0, h: Math.max(plot.y + plot.h - fy - 0.12, 0), line: guide });
      h.line("focus-guide-y", "annot", { x: plot.x, y: fy, w: Math.max(fx - 0.12 - plot.x, 0), h: 0, line: guide });
      h.shape("focus-ring", "annot", h.shapes.ellipse, {
        x: fx - 0.12, y: fy - 0.12, w: 0.24, h: 0.24, fill: { color: C.paper, transparency: 100 }, line: { color: MARK.focus, width: 1 },
      });
    }
    // Focus label first so the ordinary labels move around it, not the reverse.
    const order = d.points.map((p, i) => ({ p, i })).filter(({ p }) => p.named || p.highlight).sort((a, b) => Number(b.p.highlight) - Number(a.p.highlight));
    const placed: LabelBox[] = [];
    for (const { p, i } of order) {
      const others = marks.filter((_, k) => k !== i);
      placed.push(
        placeLabel(h, `point-label-${i}`, p.label, g.sx(p.x), g.sy(p.y), p.highlight ? 0.17 : 0.1, p.side, {
          color: p.highlight ? MARK.focus : C.ink,
          bold: p.highlight,
          size: p.highlight ? TYPE.value : TYPE.label,
          bounds: plot,
          avoid: [...others, ...placed],
        }),
      );
    }
  },
};
