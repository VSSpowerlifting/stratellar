// H1 strip-plot — one row per group, every observation drawn as a dot.
// Native shapes on a computed linear scale; values are NOT data-bound.
// Vertical dodge is deterministic (value order, nearest free level), never random.
import { arr, num, numList, obj, str } from "../contract";
import { maxItems, minItems, uniqueLabels, within } from "../integrity";
import { type LegendStyle, C, MARK, TYPE, fmt, hairline, legendItem, scale, textWidth, vline } from "../primitives";
import type { IntegrityIssue, RenderHelpers, Renderer } from "../types";

export interface StripData {
  unit: string;
  dp: number;
  axis: { min: number; max: number; step: number };
  groups: { label: string; values: number[] }[];
}

export function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export interface RowKey {
  name: string;
  label: string;
  /** A legendItem style, or "median" for the short malachite tick used by the row exhibits. */
  style: LegendStyle | "median";
}

export interface RowFrame {
  /** Left and right ends of the value scale, inches. */
  x0: number;
  x1: number;
  top: number;
  bottom: number;
  rowH: number;
  sx: (v: number) => number;
  /** Centre line of row i. */
  cy: (i: number) => number;
}

const keyWidth = (k: RowKey) => (k.style === "median" ? 0.2 : k.style.kind === "line" || k.style.kind === "box" ? 0.34 : 0.26) + textWidth(k.label, TYPE.dense) * 1.12 + 0.34;

/**
 * Shared frame of the distribution row exhibits (strip plot, box and interval): a header
 * line with the measure and its keys, a head rule, one ruled row per group with its label
 * on the left and a "median · n" column on the right, light value gridlines and a ticked
 * baseline. Column widths follow the longest label and the longest statistic.
 */
export function rowFrame(
  h: RenderHelpers,
  o: { unit: string; dp: number; axis: { min: number; max: number; step: number }; labels: string[]; stats: string[]; statHead: string; keys: RowKey[] },
): RowFrame {
  const a = h.area;
  const labelW = Math.min(Math.max(Math.max(...o.labels.map((l) => textWidth(l, TYPE.label))) * 1.12 + 0.3, 1.2), 2.7);
  const statW = Math.max(...[...o.stats.map((t) => textWidth(t, TYPE.label)), textWidth(o.statHead, TYPE.axis, true)]) * 1.12 + 0.08;
  const statX = a.x + a.w - statW;
  const x0 = a.x + labelW;
  const x1 = statX - 0.5;
  const sx = scale(o.axis.min, o.axis.max, x0, x1);

  // Header: measure (bold), then the keys on the same line when they fit before the statistic head.
  const unitW = textWidth(o.unit, TYPE.axis, true) * 1.12 + 0.08;
  const keysW = o.keys.reduce((t, k) => t + keyWidth(k), 0);
  const oneLine = a.x + unitW + 0.3 + keysW <= statX - 0.1;
  const headH = oneLine ? 0.36 : 0.62;
  h.text("unit", "axis", o.unit, { x: a.x, y: a.y, w: oneLine ? unitW : statX - a.x - 0.2, h: 0.26, fontSize: TYPE.axis, bold: true, color: C.muted, valign: "middle" });
  let kx = oneLine ? a.x + unitW + 0.3 : a.x;
  const kyy = oneLine ? a.y : a.y + 0.27;
  for (const k of o.keys) {
    if (k.style === "median") {
      h.shape(`${k.name}-key`, "legend", h.shapes.rect, {
        x: kx + 0.06, y: kyy + 0.03, w: 0.035, h: 0.2, fill: { color: MARK.focus }, line: { color: MARK.focus, width: 0 },
      });
      const w = keyWidth(k);
      h.text(`${k.name}-label`, "legend", k.label, { x: kx + 0.2, y: kyy, w: w - 0.2, h: 0.26, fontSize: TYPE.dense, color: C.muted, valign: "middle" });
      kx += w;
    } else {
      kx = legendItem(h, k.name, kx, kyy, k.label, k.style);
    }
  }
  h.text("axis-stat-head", "axis", o.statHead, {
    x: statX, y: a.y + headH - 0.36, w: statW, h: 0.26, fontSize: TYPE.axis, bold: true, color: C.muted, valign: "middle",
  });

  const top = a.y + headH;
  const bottom = a.y + a.h - 0.3;
  const n = o.labels.length;
  const rowH = (bottom - top) / n;
  hairline(h, "head-rule", "axis", a.x, top - 0.012, a.w, C.neutralDark);
  for (let v = o.axis.min, k = 0; v <= o.axis.max + 1e-9 && k < 60; v += o.axis.step, k++) {
    vline(h, `grid-${k}`, "axis", sx(v) - 0.006, top, bottom - top, MARK.grid);
    h.text(`axis-tick-${k}`, "axis", fmt(v, o.dp), {
      x: sx(v) - 0.5, y: bottom + 0.05, w: 1.0, h: 0.24, fontSize: TYPE.axis, color: C.muted, align: "center", valign: "middle",
    });
  }
  for (let i = 1; i < n; i++) hairline(h, `row-rule-${i}`, "axis", a.x, top + rowH * i - 0.006, a.w, C.border);
  hairline(h, "axis-baseline", "axis", a.x, bottom - 0.006, a.w, C.borderStrong);
  const cy = (i: number) => top + rowH * (i + 0.5);
  o.labels.forEach((label, i) => {
    h.text(`row-label-${i}`, "label", label, {
      x: a.x, y: top + rowH * i + 0.02, w: labelW - 0.2, h: rowH - 0.04, fontSize: TYPE.label, color: C.ink, valign: "middle",
    });
    h.text(`stat-${i}`, "label", o.stats[i], {
      x: statX, y: cy(i) - 0.15, w: statW, h: 0.3, fontSize: TYPE.label, color: C.ink, valign: "middle",
    });
  });
  return { x0, x1, top, bottom, rowH, sx, cy };
}

/** Faint end-of-range value labels just outside a row's minimum and maximum marks. */
export function rangeEnds(h: RenderHelpers, i: number, f: RowFrame, min: number, max: number, dp: number, cy: number, clear: number): void {
  const lo = fmt(min, dp);
  const hi = fmt(max, dp);
  const w = (t: string) => textWidth(t, TYPE.axis) * 1.15 + 0.04;
  h.text(`range-min-${i}`, "label", lo, {
    x: f.sx(min) - clear - w(lo), y: cy - 0.12, w: w(lo), h: 0.24, fontSize: TYPE.axis, color: C.faint, align: "right", valign: "middle",
  });
  h.text(`range-max-${i}`, "label", hi, {
    x: f.sx(max) + clear, y: cy - 0.12, w: w(hi), h: 0.24, fontSize: TYPE.axis, color: C.faint, align: "left", valign: "middle",
  });
}

const DOT = 0.115;

/**
 * Deterministic dodge: observations are taken in value order and each sits on the row's
 * centre line unless that would cover an earlier dot, in which case it steps to the nearest
 * free level above or below. Vertical position carries no value.
 */
export function dodge(xs: number[], maxLevel: number): number[] {
  const step = DOT * 0.92;
  const levels = [0];
  for (let k = 1; k <= maxLevel; k++) levels.push(k, -k);
  const placed: { x: number; y: number }[] = [];
  return xs.map((x) => {
    let best = 0;
    let bestGap = -1;
    for (const lv of levels) {
      const y = lv * step;
      const gap = Math.min(...placed.map((p) => Math.hypot(p.x - x, p.y - y)), Number.POSITIVE_INFINITY);
      if (gap >= DOT * 0.98) {
        best = y;
        bestGap = gap;
        break;
      }
      if (gap > bestGap) {
        best = y;
        bestGap = gap;
      }
    }
    placed.push({ x, y: best });
    return best;
  });
}

export const stripPlot: Renderer<StripData> = {
  id: "strip-plot",
  parse(d) {
    const o = obj(d, "data");
    const a = obj(o.axis, "data.axis");
    return {
      unit: str(o.unit, "data.unit"),
      dp: o.dp === undefined ? 0 : num(o.dp, "data.dp"),
      axis: { min: num(a.min, "data.axis.min"), max: num(a.max, "data.axis.max"), step: num(a.step, "data.axis.step") },
      groups: arr(o.groups, "data.groups").map((g, i) => {
        const r = obj(g, `data.groups[${i}]`);
        return { label: str(r.label, `data.groups[${i}].label`), values: numList(r.values, `data.groups[${i}].values`) };
      }),
    };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...minItems(d.groups.length, 2, "groups"),
      ...maxItems(d.groups.length, 8, "groups"),
      ...uniqueLabels(d.groups.map((g) => g.label), "group labels"),
      ...within(d.groups.flatMap((g) => g.values), d.axis.min, d.axis.max, "observations"),
    ];
    if (!(d.axis.max > d.axis.min) || !(d.axis.step > 0)) issues.push({ rule: "axis-explicit", message: "axis needs max > min and step > 0" });
    for (const g of d.groups) {
      if (g.values.length < 5) issues.push({ rule: "min-observations", message: `${g.label}: ${g.values.length} observations are too few for a strip` });
      if (g.values.length > 40) issues.push({ rule: "max-observations", message: `${g.label}: ${g.values.length} observations exceed 40 per row` });
    }
    return issues;
  },
  render(h, d) {
    const groups = d.groups.map((g) => ({ ...g, sorted: [...g.values].sort((a, b) => a - b), med: median(g.values) })).sort((a, b) => a.med - b.med);
    const f = rowFrame(h, {
      unit: d.unit,
      dp: d.dp,
      axis: d.axis,
      labels: groups.map((g) => g.label),
      stats: groups.map((g) => `${fmt(g.med, d.dp)} · n = ${g.values.length}`),
      statHead: "Median · n",
      keys: [
        { name: "legend-dot", label: "One observation", style: { kind: "dot", fill: MARK.base, line: MARK.base } },
        { name: "legend-median", label: "Group median", style: "median" },
      ],
    });
    const maxLevel = Math.max(0, Math.floor((f.rowH / 2 - 0.07 - DOT / 2) / (DOT * 0.92)));
    const tickH = Math.min(f.rowH - 0.1, Math.max(0.36, (2 * maxLevel + 1) * DOT * 0.92 + 0.14));

    groups.forEach((g, i) => {
      const cy = f.cy(i);
      const lo = g.sorted[0];
      const hi = g.sorted[g.sorted.length - 1];
      // Range track: a fine rule from the lowest to the highest observation makes spread legible before the dots are counted.
      h.shape(`range-${i}`, "data", h.shapes.rect, {
        x: f.sx(lo), y: cy - 0.006, w: Math.max(f.sx(hi) - f.sx(lo), 0.001), h: 0.012,
        fill: { color: C.borderStrong }, line: { color: C.borderStrong, width: 0 },
      });
      h.shape(`median-${i}`, "data", h.shapes.rect, {
        x: f.sx(g.med) - 0.0175, y: cy - tickH / 2, w: 0.035, h: tickH,
        fill: { color: MARK.focus }, line: { color: MARK.focus, width: 0 },
      });
      const xs = g.sorted.map((v) => f.sx(v));
      const dys = dodge(xs, maxLevel);
      xs.forEach((x, k) => {
        h.shape(`dot-${i}-${k}`, "data", h.shapes.ellipse, {
          x: x - DOT / 2, y: cy + dys[k] - DOT / 2, w: DOT, h: DOT,
          fill: { color: MARK.base }, line: { color: C.paper, width: 0.5 },
        });
      });
      rangeEnds(h, i, f, lo, hi, d.dp, cy, DOT / 2 + 0.05);
    });
  },
};
