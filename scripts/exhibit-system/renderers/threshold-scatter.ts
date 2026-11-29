// G2 threshold-scatter — scatter with one or two reference thresholds that divide
// the plot into quadrants. Data-bound: the point cloud. Positioned, not bound:
// threshold hairlines, quadrant captions and point labels (computed from the
// fixture over a fixed inner plot layout).
import { num, obj, oneOf, optStr, str } from "../contract";
import { maxItems, minItems, uniqueLabels } from "../integrity";
import { C, MARK, RAMP, TYPE, chartDefaults, fmt } from "../primitives";
import type { Area, RenderHelpers } from "../types";
import type { IntegrityIssue, Renderer } from "../types";
import {
  type AxisSpec,
  type LabelBox,
  type ScatterPoint,
  POINT_DIAM,
  POINT_MARKER,
  type LabelSpec,
  axisIssues,
  axisTitles,
  lineHeight,
  measure,
  parseAxis,
  parsePoints,
  placeLabels,
  plotGeometry,
  splitSeries,
  wrapLines,
  xyAxisOptions,
  zeroRules,
} from "./scatter";

/** Ground of the region beyond every threshold: a faint malachite tint, well under mark contrast. */
const BAND = RAMP[0];

export interface Threshold {
  label: string;
  value: number;
  /** Which side of the threshold counts as a breach. */
  breach: "above" | "below";
}

export interface ThresholdScatterData {
  xAxis: AxisSpec;
  yAxis: AxisSpec;
  xThreshold?: Threshold;
  yThreshold?: Threshold;
  quadrants: { tl: string; tr: string; bl: string; br: string };
  points: ScatterPoint[];
}

function parseThreshold(x: unknown, path: string): Threshold | undefined {
  if (x === undefined || x === null) return undefined;
  const o = obj(x, path);
  return {
    label: str(o.label, `${path}.label`),
    value: num(o.value, `${path}.value`),
    breach: oneOf(optStr(o.breach, `${path}.breach`), ["above", "below"] as const, `${path}.breach`),
  };
}

/** A point is beyond the thresholds when it breaches every threshold supplied. */
export function isBeyond(p: { x: number; y: number }, xt?: Threshold, yt?: Threshold): boolean {
  const okX = xt ? (xt.breach === "above" ? p.x > xt.value : p.x < xt.value) : true;
  const okY = yt ? (yt.breach === "above" ? p.y > yt.value : p.y < yt.value) : true;
  return (xt !== undefined || yt !== undefined) && okX && okY;
}

export const thresholdScatter: Renderer<ThresholdScatterData> = {
  id: "threshold-scatter",
  parse(d) {
    const o = obj(d, "data");
    const q = obj(o.quadrants, "data.quadrants");
    return {
      xAxis: parseAxis(o.xAxis, "data.xAxis"),
      yAxis: parseAxis(o.yAxis, "data.yAxis"),
      xThreshold: parseThreshold(o.xThreshold, "data.xThreshold"),
      yThreshold: parseThreshold(o.yThreshold, "data.yThreshold"),
      quadrants: {
        tl: str(q.tl, "data.quadrants.tl"),
        tr: str(q.tr, "data.quadrants.tr"),
        bl: str(q.bl, "data.quadrants.bl"),
        br: str(q.br, "data.quadrants.br"),
      },
      points: parsePoints(o.points, "data.points"),
    };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...minItems(d.points.length, 6, "points"),
      ...maxItems(d.points.length, 30, "points"),
      ...uniqueLabels(d.points.map((p) => p.label), "point labels"),
      ...axisIssues(d.xAxis, d.yAxis, d.points),
    ];
    if (!d.xThreshold && !d.yThreshold) issues.push({ rule: "threshold-present", message: "at least one threshold is required" });
    if (d.xThreshold && (d.xThreshold.value < d.xAxis.min || d.xThreshold.value > d.xAxis.max)) {
      issues.push({ rule: "threshold-within-axis", message: `x threshold ${d.xThreshold.value} is outside [${d.xAxis.min}, ${d.xAxis.max}]` });
    }
    if (d.yThreshold && (d.yThreshold.value < d.yAxis.min || d.yThreshold.value > d.yAxis.max)) {
      issues.push({ rule: "threshold-within-axis", message: `y threshold ${d.yThreshold.value} is outside [${d.yAxis.min}, ${d.yAxis.max}]` });
    }
    const named = d.points.filter((p) => p.named).length;
    if (named > 6) issues.push({ rule: "labelled-points-limit", message: `${named} labelled points exceed the legible maximum of 6` });
    return issues;
  },
  render(h, d) {
    const { xThreshold: xt, yThreshold: yt } = d;
    // Quadrant counts and captions sit in a small key beside the plot that mirrors its layout:
    // ochre cross for the thresholds, the beyond cell in the band tint. Inside the plot they
    // competed with the points for the corners.
    const keyGap = 0.34;
    // The key widens (to a limit) until its tallest captions fit beside the plot.
    // It may run down beside the x-axis title band, never past the content area.
    const keyRoom = h.area.y + h.area.h - plotGeometry(h.area, d.xAxis, d.yAxis).plot.y;
    const keyW = [2.3, 2.5, 2.7].find((w) => keyHeight(d, w) <= keyRoom) ?? 2.7;
    // The x threshold is named above the plot at the head of its rule; it takes a second line
    // only when it would run into the y-axis title.
    const xtW = xt ? measure(xt.label, TYPE.axis, true) + 0.1 : 0;
    const yTitleW = measure(d.yAxis.label, TYPE.axis, true) + 0.06;
    const probe = plotGeometry(h.area, d.xAxis, d.yAxis, { right: keyW + keyGap });
    const xtLeft = (g0: typeof probe) => (xt ? Math.min(Math.max(g0.sx(xt.value) - xtW / 2, g0.plot.x), g0.plot.x + g0.plot.w - xtW) : 0);
    const stacked = xt !== undefined && xtLeft(probe) < h.area.x + yTitleW + 0.25;
    const g = stacked ? plotGeometry(h.area, d.xAxis, d.yAxis, { right: keyW + keyGap, top: 0.6 }) : probe;
    const { plot } = g;

    const flagged = d.points.map((p) => ({ ...p, highlight: isBeyond(p, xt, yt) }));
    const { data, colors } = splitSeries(flagged, "Within thresholds", "Beyond threshold");

    // Region beyond every supplied threshold: one soft band under the chart (the chart's own
    // ground is transparent so the band shows through). One band, not four quadrant fills.
    const bx0 = xt ? (xt.breach === "above" ? g.sx(xt.value) : plot.x) : plot.x;
    const bx1 = xt ? (xt.breach === "above" ? plot.x + plot.w : g.sx(xt.value)) : plot.x + plot.w;
    const by0 = yt ? (yt.breach === "above" ? plot.y : g.sy(yt.value)) : plot.y;
    const by1 = yt ? (yt.breach === "above" ? g.sy(yt.value) : plot.y + plot.h) : plot.y + plot.h;
    if (bx1 - bx0 > 0.01 && by1 - by0 > 0.01) {
      h.shape("beyond-band", "annot", h.shapes.rect, {
        x: bx0, y: by0, w: bx1 - bx0, h: by1 - by0, fill: { color: BAND }, line: { color: BAND, width: 0 },
      });
    }
    const clear = { fill: { color: C.paper, transparency: 100 } };
    h.chart(
      "threshold-scatter-plot",
      h.charts.scatter,
      data,
      chartDefaults(g.box, {
        ...xyAxisOptions(d.xAxis, d.yAxis, g, { grid: false }),
        ...POINT_MARKER,
        plotArea: clear,
        chartArea: { ...clear, roundedCorners: false },
        chartColors: colors,
        altText: `Scatter chart with reference thresholds, ${d.points.length} points`,
      }),
    );
    axisTitles(h, d.xAxis, d.yAxis, g, { yWidth: stacked || !xt ? undefined : Math.max(xtLeft(g) - 0.15 - h.area.x, 0.5) });
    zeroRules(h, d.xAxis, d.yAxis, g);

    const marks: LabelBox[] = flagged.map((p) => ({
      x: g.sx(p.x) - POINT_DIAM / 2, y: g.sy(p.y) - POINT_DIAM / 2, w: POINT_DIAM, h: POINT_DIAM, mark: true,
    }));
    const reserved: LabelBox[] = [];

    // Threshold rules in ochre (a stated reference, not a measured mark); their names in neutral dark,
    // because ochre is a mark and rule colour, never small text.
    const rule = { color: MARK.caution, width: 1.25, dashType: "dash" };
    if (xt) {
      const x = g.sx(xt.value);
      h.line("threshold-x-line", "annot", { x, y: plot.y - 0.04, w: 0, h: plot.h + 0.04, line: rule });
      h.text("threshold-x-label", "annot", xt.label, {
        x: xtLeft(g), y: plot.y - 0.32, w: xtW, h: 0.26, fontSize: TYPE.axis, bold: true, color: C.neutralDark,
        align: "center", valign: "middle",
      });
      reserved.push({ x: x - 0.03, y: plot.y, w: 0.06, h: plot.h, weight: RULE_WEIGHT });
    }
    // The y threshold is named on its own rule; its spot is chosen jointly with the point
    // labels so neither takes the other's only clear ground.
    const ruleSpec: LabelSpec[] = [];
    if (yt) {
      const y = g.sy(yt.value);
      h.line("threshold-y-line", "annot", { x: plot.x, y, w: plot.w, h: 0, line: rule });
      ruleSpec.push({
        name: "threshold-y-label", role: "annot", text: yt.label, cx: plot.x + plot.w, cy: y, gap: 0, side: "l",
        spots: yRuleSpots(yt.label, y, plot),
        opts: { color: C.neutralDark, bold: true, size: TYPE.axis, avoid: [...marks, ...reserved] },
      });
      reserved.push({ x: plot.x, y: y - 0.03, w: plot.w, h: 0.06, weight: RULE_WEIGHT });
    }

    quadrantKey(h, d, flagged, { x: plot.x + plot.w + keyGap, y: plot.y, w: keyW, h: plot.h });

    // Longest names first: they need the most room, and short ones fit the gaps left.
    const order = flagged.map((p, i) => ({ p, i })).filter(({ p }) => p.named).sort((a, b) => b.p.label.length - a.p.label.length || a.i - b.i);
    placeLabels(h, [
      ...ruleSpec,
      ...order.map(({ p, i }): LabelSpec => ({
        name: `point-label-${i}`, text: p.label, cx: g.sx(p.x), cy: g.sy(p.y), gap: 0.1, side: p.side,
        opts: {
          color: p.highlight ? MARK.focus : C.ink, bold: p.highlight, bounds: plot, maxW: Math.min(2.1, plot.w * 0.4),
          avoid: [...marks.filter((_, k) => k !== i), ...reserved],
        },
      })),
    ]);
  },
};

/**
 * Candidate spots for the y threshold's name, inside the plot on its own rule: sliding
 * along the rule from its right end, above then below it, on one line or wrapped to two.
 * The right end is cheapest; what each spot covers is costed in the joint placement.
 */
function yRuleSpots(label: string, y: number, plot: Area): NonNullable<LabelSpec["spots"]> {
  const shapes = [Math.min(2.4, plot.w * 0.45), Math.min(1.6, plot.w * 0.3), plot.w - 0.2].map((maxW) => {
    const lines = wrapLines(label, TYPE.axis, true, maxW);
    return { w: Math.max(...lines.map((l) => measure(l, TYPE.axis, true))) + 0.1, hh: lines.length * lineHeight(TYPE.axis) + 0.04 };
  });
  const out: NonNullable<LabelSpec["spots"]> = [];
  shapes.forEach(({ w, hh }, si) => {
    const steps = Math.max(0, Math.floor((plot.w - w - 0.12) / 0.15));
    for (let k = 0; k <= steps; k++) {
      const x = plot.x + plot.w - w - 0.06 - k * 0.15;
      const align = k === steps && k > 0 ? "left" : "right";
      for (const [j, yy] of [y - hh - 0.04, y + 0.04].entries()) {
        out.push({ x, y: Math.min(Math.max(yy, plot.y), plot.y + plot.h - hh), w, h: hh, align, cost: k * 0.05 + j * 0.1 + si * 0.5 });
      }
    }
  });
  return out.sort((a, b) => a.cost - b.cost);
}

/** Text across a dashed threshold rule reads badly: worse than a long leader, far better than covering a mark. */
const RULE_WEIGHT = 8;

const KEY = { pad: 0.09, countH: 0.34, titleH: 0.3 };

function keyCaptions(d: ThresholdScatterData): { cols: boolean[]; rows: boolean[]; caption: (right: boolean, top: boolean) => string } {
  const cols = d.xThreshold ? [false, true] : [false];
  const rows = d.yThreshold ? [true, false] : [true];
  const caption = (right: boolean, top: boolean) => d.quadrants[`${top ? "t" : "b"}${right ? "r" : "l"}` as "tl" | "tr" | "bl" | "br"];
  return { cols, rows, caption };
}

/** Caption lines and cell height of the key at width `w`. */
function keyCell(d: ThresholdScatterData, w: number): { capLines: number; cellH: number } {
  const { cols, rows, caption } = keyCaptions(d);
  const cellW = w / cols.length;
  const capLines = Math.max(...rows.flatMap((top) => cols.map((right) => wrapLines(caption(right, top), TYPE.axis, isFocusCell(d, right, top), cellW - 2 * KEY.pad - 0.04).length)));
  return { capLines, cellH: Math.max(0.9, KEY.pad + KEY.countH + capLines * lineHeight(TYPE.axis) + 0.08 + KEY.pad) };
}

function isFocusCell(d: ThresholdScatterData, right: boolean, top: boolean): boolean {
  const beyondRight = d.xThreshold ? d.xThreshold.breach === "above" : undefined;
  const beyondTop = d.yThreshold ? d.yThreshold.breach === "above" : undefined;
  return (beyondRight === undefined || beyondRight === right) && (beyondTop === undefined || beyondTop === top);
}

function keyHeight(d: ThresholdScatterData, w: number): number {
  return KEY.titleH + keyCaptions(d).rows.length * keyCell(d, w).cellH;
}

/**
 * A 2×2 key in the plot's own orientation: each cell holds its quadrant's count and caption,
 * the beyond cell sits on the band tint in malachite, and an ochre dashed cross repeats the
 * thresholds. With one threshold the key has two cells, split the same way as the plot.
 */
function quadrantKey(
  h: RenderHelpers,
  d: ThresholdScatterData,
  pts: { x: number; y: number }[],
  box: Area,
): void {
  const { xThreshold: xt, yThreshold: yt } = d;
  const isRight = (p: { x: number }) => (xt ? (xt.breach === "above" ? p.x > xt.value : p.x >= xt.value) : false);
  const isTop = (p: { y: number }) => (yt ? (yt.breach === "above" ? p.y > yt.value : p.y >= yt.value) : true);
  const { cols, rows, caption } = keyCaptions(d);
  const cellW = box.w / cols.length;
  const { pad, countH, titleH } = KEY;
  const { capLines } = keyCell(d, box.w);
  const cellH = Math.min(keyCell(d, box.w).cellH, (h.area.y + h.area.h - box.y - titleH) / rows.length);
  h.text("quadrant-key-title", "legend", `Count by quadrant, of ${fmt(pts.length)}`, {
    x: box.x, y: box.y - 0.04, w: box.w, h: titleH - 0.04, fontSize: TYPE.axis, bold: true, color: C.muted, valign: "top",
  });
  const top0 = box.y + titleH;
  rows.forEach((top, r) => {
    cols.forEach((right, c) => {
      const key = `${top ? "t" : "b"}${right ? "r" : "l"}`;
      const focus = isFocusCell(d, right, top);
      const x = box.x + c * cellW;
      const y = top0 + r * cellH;
      if (focus) {
        h.shape(`quadrant-cell-${key}`, "legend", h.shapes.rect, { x, y, w: cellW, h: cellH, fill: { color: BAND }, line: { color: BAND, width: 0 } });
      }
      const count = pts.filter((p) => (!xt || isRight(p) === right) && (!yt || isTop(p) === top)).length;
      h.text(`quadrant-count-${key}`, "legend", fmt(count), {
        x: x + pad, y: y + pad, w: cellW - 2 * pad, h: countH, fontSize: TYPE.figure, bold: true, color: focus ? MARK.focus : C.muted, valign: "middle",
      });
      h.text(`quadrant-${key}`, "legend", caption(right, top), {
        x: x + pad, y: y + pad + countH, w: cellW - 2 * pad, h: capLines * lineHeight(TYPE.axis) + 0.06, fontSize: TYPE.axis,
        bold: focus, color: focus ? MARK.focus : C.muted, valign: "top",
      });
    });
  });
  const cross = { color: MARK.caution, width: 1, dashType: "dash" };
  if (xt) h.line("quadrant-key-x", "legend", { x: box.x + cellW, y: top0, w: 0, h: rows.length * cellH, line: cross });
  if (yt) h.line("quadrant-key-y", "legend", { x: box.x, y: top0 + cellH, w: box.w, h: 0, line: cross });
}
