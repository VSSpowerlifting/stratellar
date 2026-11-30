// H2 box-interval — per group, min-max whisker, interquartile box and median line,
// from five stated numbers. Native shapes on a computed linear scale; values are
// NOT data-bound (no embedded workbook).
import { arr, num, obj, str } from "../contract";
import { maxItems, minItems, ordered, uniqueLabels, within } from "../integrity";
import { C, MARK, fmt } from "../primitives";
import { rangeEnds, rowFrame } from "./strip-plot";
import type { IntegrityIssue, Renderer } from "../types";

export interface BoxGroup {
  label: string;
  n: number;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
}

export interface BoxData {
  unit: string;
  dp: number;
  axis: { min: number; max: number; step: number };
  groups: BoxGroup[];
}

/** Interquartile box ground: a soft band, with the outline carrying the contrast. */
const BOX_FILL = MARK.contextSoft;

export const boxInterval: Renderer<BoxData> = {
  id: "box-interval",
  parse(d) {
    const o = obj(d, "data");
    const a = obj(o.axis, "data.axis");
    return {
      unit: str(o.unit, "data.unit"),
      dp: o.dp === undefined ? 0 : num(o.dp, "data.dp"),
      axis: { min: num(a.min, "data.axis.min"), max: num(a.max, "data.axis.max"), step: num(a.step, "data.axis.step") },
      groups: arr(o.groups, "data.groups").map((g, i) => {
        const r = obj(g, `data.groups[${i}]`);
        const p = `data.groups[${i}]`;
        return {
          label: str(r.label, `${p}.label`),
          n: num(r.n, `${p}.n`),
          min: num(r.min, `${p}.min`),
          q1: num(r.q1, `${p}.q1`),
          median: num(r.median, `${p}.median`),
          q3: num(r.q3, `${p}.q3`),
          max: num(r.max, `${p}.max`),
        };
      }),
    };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...minItems(d.groups.length, 2, "groups"),
      ...maxItems(d.groups.length, 8, "groups"),
      ...uniqueLabels(d.groups.map((g) => g.label), "group labels"),
    ];
    if (!(d.axis.max > d.axis.min) || !(d.axis.step > 0)) issues.push({ rule: "axis-explicit", message: "axis needs max > min and step > 0" });
    for (const g of d.groups) {
      issues.push(
        ...ordered(g.min, g.q1, g.median, g.label).map((i) => ({ ...i, message: `${g.label}: min ≤ q1 ≤ median violated` })),
        ...ordered(g.q1, g.median, g.q3, g.label).map((i) => ({ ...i, message: `${g.label}: q1 ≤ median ≤ q3 violated` })),
        ...ordered(g.median, g.q3, g.max, g.label).map((i) => ({ ...i, message: `${g.label}: median ≤ q3 ≤ max violated` })),
        ...within([g.min, g.q1, g.median, g.q3, g.max], d.axis.min, d.axis.max, `${g.label} summary values`),
      );
      if (!Number.isInteger(g.n) || g.n < 5) issues.push({ rule: "min-observations", message: `${g.label}: n = ${g.n}; quartiles need a whole-number n of at least 5` });
    }
    return issues;
  },
  render(h, d) {
    const groups = [...d.groups].sort((a, b) => a.median - b.median);
    const f = rowFrame(h, {
      unit: d.unit,
      dp: d.dp,
      axis: d.axis,
      labels: groups.map((g) => g.label),
      stats: groups.map((g) => `${fmt(g.median, d.dp)} · n = ${g.n}`),
      statHead: "Median · n",
      keys: [
        { name: "legend-whisker", label: "Minimum to maximum", style: { kind: "line", line: MARK.base } },
        { name: "legend-box", label: "Interquartile range", style: { kind: "box", fill: BOX_FILL, line: MARK.base } },
        { name: "legend-median", label: "Median", style: "median" },
      ],
    });
    const boxH = Math.min(0.3, f.rowH * 0.5);
    const capH = boxH * 0.5;

    groups.forEach((g, i) => {
      const cy = f.cy(i);
      h.shape(`whisker-${i}`, "data", h.shapes.rect, {
        x: f.sx(g.min), y: cy - 0.008, w: Math.max(f.sx(g.max) - f.sx(g.min), 0.001), h: 0.016,
        fill: { color: MARK.base }, line: { color: MARK.base, width: 0 },
      });
      for (const [k, v] of [["min", g.min], ["max", g.max]] as const) {
        h.shape(`whisker-cap-${k}-${i}`, "data", h.shapes.rect, {
          x: f.sx(v) - 0.008, y: cy - capH / 2, w: 0.016, h: capH,
          fill: { color: MARK.base }, line: { color: MARK.base, width: 0 },
        });
      }
      h.shape(`box-${i}`, "data", h.shapes.rect, {
        x: f.sx(g.q1), y: cy - boxH / 2, w: Math.max(f.sx(g.q3) - f.sx(g.q1), 0.001), h: boxH,
        fill: { color: BOX_FILL }, line: { color: MARK.base, width: 0.75 },
      });
      h.shape(`median-${i}`, "data", h.shapes.rect, {
        x: f.sx(g.median) - 0.025, y: cy - boxH / 2 - 0.05, w: 0.05, h: boxH + 0.1,
        fill: { color: MARK.focus }, line: { color: C.paper, width: 0.75 },
      });
      rangeEnds(h, i, f, g.min, g.max, d.dp, cy, 0.07);
    });
  },
};
