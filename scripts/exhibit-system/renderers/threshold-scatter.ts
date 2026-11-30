// G2 threshold-scatter — scatter with one or two reference thresholds that divide
// the plot into quadrants. Data-bound: the point cloud. Positioned, not bound:
// threshold hairlines, quadrant captions and point labels (computed from the
// fixture over a fixed inner plot layout).
import { num, obj, oneOf, optStr, str } from "../contract";
import { maxItems, minItems, uniqueLabels } from "../integrity";
import { C, MARK, TYPE, chartDefaults, fmt, textWidth, tint } from "../primitives";
import type { IntegrityIssue, Renderer } from "../types";
import {
  type AxisSpec,
  type LabelBox,
  type ScatterPoint,
  POINT_DIAM,
  POINT_MARKER,
  axisIssues,
  axisTitles,
  parseAxis,
  parsePoints,
  placeLabel,
  plotGeometry,
  splitSeries,
  xyAxisOptions,
} from "./scatter";

/** Ground of the region beyond every threshold: a faint malachite tint, well under mark contrast. */
const BAND = tint(C.accent, 0.9);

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
    // The y threshold is named in a gutter beside the right end of its rule, so the label can
    // never sit on a point. Long labels wrap onto two balanced lines rather than widen the gutter.
    const ytW = yt ? textWidth(yt.label, TYPE.axis, true) * 1.12 : 0;
    const gutterW = yt ? Math.min(Math.max(ytW > 1.5 ? (ytW / 2) * 1.3 : ytW, 0.7), 1.7) + 0.06 : 0;
    const right = yt ? gutterW + 0.12 : undefined;
    // The x threshold is named above the plot at the head of its rule; it takes a second line
    // only when it would run into the y-axis title.
    const xtW = xt ? textWidth(xt.label, TYPE.axis, true) * 1.12 + 0.06 : 0;
    const yTitleW = textWidth(d.yAxis.label, TYPE.axis, true) * 1.12;
    const probe = plotGeometry(h.area, d.xAxis, d.yAxis, { right });
    const xtLeft = (g0: typeof probe) => (xt ? Math.min(Math.max(g0.sx(xt.value) - xtW / 2, g0.plot.x), g0.plot.x + g0.plot.w - xtW) : 0);
    const stacked = xt !== undefined && xtLeft(probe) < h.area.x + yTitleW + 0.25;
    const g = stacked ? plotGeometry(h.area, d.xAxis, d.yAxis, { right, top: 0.6 }) : probe;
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

    // Threshold rules and their names (ochre: a stated reference, not a measured mark).
    const rule = { color: MARK.caution, width: 1.25, dashType: "dash" };
    if (xt) {
      const x = g.sx(xt.value);
      h.line("threshold-x-line", "annot", { x, y: plot.y - 0.04, w: 0, h: plot.h + 0.04, line: rule });
      h.text("threshold-x-label", "annot", xt.label, {
        x: xtLeft(g), y: plot.y - 0.32, w: xtW, h: 0.26, fontSize: TYPE.axis, bold: true, color: MARK.caution,
        align: "center", valign: "middle",
      });
    }
    if (yt) {
      const y = g.sy(yt.value);
      h.line("threshold-y-line", "annot", { x: plot.x, y, w: plot.w + 0.06, h: 0, line: rule });
      h.text("threshold-y-label", "annot", yt.label, {
        x: plot.x + plot.w + 0.12, y: y - 0.3, w: gutterW, h: 0.6, fontSize: TYPE.axis, bold: true, color: MARK.caution,
        align: "left", valign: "middle",
      });
    }

    // Quadrant captions stand in the plot corners. With both thresholds each carries its count.
    const total = d.points.length;
    const isRight = (p: { x: number }) => (xt ? (xt.breach === "above" ? p.x > xt.value : p.x >= xt.value) : false);
    const isTop = (p: { y: number }) => (yt ? (yt.breach === "above" ? p.y > yt.value : p.y >= yt.value) : false);
    const beyondRight = xt ? xt.breach === "above" : undefined;
    const beyondTop = yt ? yt.breach === "above" : undefined;
    const capW = Math.min(2.9, plot.w / 2 - 0.2);
    const corners = [
      { key: "tl", text: d.quadrants.tl, right: false, top: true },
      { key: "tr", text: d.quadrants.tr, right: true, top: true },
      { key: "bl", text: d.quadrants.bl, right: false, top: false },
      { key: "br", text: d.quadrants.br, right: true, top: false },
    ] as const;
    const reserved: LabelBox[] = [];
    for (const q of corners) {
      const focus = (beyondRight === undefined || beyondRight === q.right) && (beyondTop === undefined || beyondTop === q.top);
      const x = q.right ? plot.x + plot.w - capW - 0.1 : plot.x + 0.1;
      const align = q.right ? "right" : "left";
      const count = xt && yt ? flagged.filter((p) => isRight(p) === q.right && isTop(p) === q.top).length : undefined;
      const countH = focus ? 0.36 : 0.27;
      const capY = q.top ? plot.y + (count === undefined ? 0.06 : 0.06 + countH) : plot.y + plot.h - 0.3;
      h.text(`quadrant-${q.key}`, "annot", q.text, {
        x, y: capY, w: capW, h: 0.24, fontSize: TYPE.axis, color: focus ? MARK.focus : C.muted, bold: focus, align, valign: "middle",
      });
      const tw = Math.min(capW, textWidth(q.text, TYPE.axis, focus) * 1.1);
      reserved.push({ x: q.right ? x + capW - tw : x, y: capY, w: tw, h: 0.24 });
      if (count !== undefined) {
        const cy = q.top ? plot.y + 0.06 : capY - countH;
        h.text(`quadrant-count-${q.key}`, "annot", focus ? `${fmt(count)} of ${fmt(total)}` : fmt(count), {
          x, y: cy, w: capW, h: countH, fontSize: focus ? TYPE.figure : TYPE.value, bold: true, color: focus ? MARK.focus : C.ink, align, valign: "middle",
        });
        reserved.push({ x: q.right ? x + capW - 1.1 : x, y: cy, w: 1.1, h: countH });
      }
    }

    const marks: LabelBox[] = flagged.map((p) => ({
      x: g.sx(p.x) - POINT_DIAM / 2, y: g.sy(p.y) - POINT_DIAM / 2, w: POINT_DIAM, h: POINT_DIAM,
    }));
    const placed: LabelBox[] = [];
    flagged.forEach((p, i) => {
      if (!p.named) return;
      placed.push(
        placeLabel(h, `point-label-${i}`, p.label, g.sx(p.x), g.sy(p.y), 0.1, p.side, {
          color: p.highlight ? MARK.focus : C.ink, bold: p.highlight, bounds: plot,
          avoid: [...marks.filter((_, k) => k !== i), ...reserved, ...placed],
        }),
      );
    });
  },
};
