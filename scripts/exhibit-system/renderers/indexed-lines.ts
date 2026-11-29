// C3 indexed-lines — 2–4 series rebased to 100 at a stated base period.
// Native line chart (embedded workbook holds the computed index). The raw
// values and the base period live in the fixture; the renderer computes the
// index. End labels and the base-100 reference are positioned, not bound.
import { arr, bool, num, obj, optNum, str, strList } from "../contract";
import { maxItems, minItems, sameLength, uniqueLabels } from "../integrity";
import { C, GRID_LINE, MARK, TYPE, chartDefaults, fmt, formatCode, scale, textWidth } from "../primitives";
import type { IntegrityIssue, Renderer } from "../types";

/** Spread label centres at least `gap` apart inside [lo, hi], keeping their order. Local copy of the slope
 *  renderer's helper so this file does not depend on a sibling renderer. */
function spread(ys: number[], gap: number, lo: number, hi: number): number[] {
  const order = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y || a.i - b.i);
  const out = order.map((o) => Math.min(Math.max(o.y, lo), hi));
  for (let k = 1; k < out.length; k++) out[k] = Math.max(out[k], out[k - 1] + gap);
  const last = out.length - 1;
  if (out[last] > hi) {
    out[last] = hi;
    for (let k = last - 1; k >= 0; k--) out[k] = Math.min(out[k], out[k + 1] - gap);
  }
  const res = new Array<number>(ys.length).fill(0);
  order.forEach((o, k) => {
    res[o.i] = out[k];
  });
  return res;
}

export interface IndexedLinesData {
  /** What the raw values are, e.g. "Output, units". */
  rawUnit: string;
  periods: string[];
  baseIndex: number;
  series: { name: string; values: number[]; highlight: boolean }[];
}

const idx = (v: number, base: number) => Math.round((v / base) * 1000) / 10;

export const indexedLines: Renderer<IndexedLinesData> = {
  id: "indexed-lines",
  parse(d) {
    const o = obj(d, "data");
    return {
      rawUnit: str(o.rawUnit, "data.rawUnit"),
      periods: strList(o.periods, "data.periods"),
      baseIndex: optNum(o.baseIndex, "data.baseIndex") ?? 0,
      series: arr(o.series, "data.series").map((x, i) => {
        const r = obj(x, `data.series[${i}]`);
        return {
          name: str(r.name, `data.series[${i}].name`),
          values: arr(r.values, `data.series[${i}].values`).map((v, j) => num(v, `data.series[${i}].values[${j}]`)),
          highlight: r.highlight === undefined ? false : bool(r.highlight, `data.series[${i}].highlight`),
        };
      }),
    };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...minItems(d.periods.length, 6, "periods"),
      ...maxItems(d.periods.length, 24, "periods"),
      ...uniqueLabels(d.periods, "periods"),
      ...uniqueLabels(d.series.map((s) => s.name), "series names"),
    ];
    if (d.series.length < 2 || d.series.length > 4) {
      issues.push({ rule: "series-count", message: `${d.series.length} series; indexed lines need 2 to 4` });
    }
    if (!Number.isInteger(d.baseIndex) || d.baseIndex < 0 || d.baseIndex >= d.periods.length) {
      issues.push({ rule: "base-period-valid", message: `base period index ${d.baseIndex} is outside the ${d.periods.length} periods` });
    }
    for (const s of d.series) {
      issues.push(...sameLength(s.values, d.periods, `series ${s.name}`));
      if (s.values.some((v) => !(v > 0))) {
        issues.push({ rule: "base-positive", message: `series ${s.name} has a non-positive raw value; an index to base 100 needs positive values` });
      }
    }
    if (d.series.filter((s) => s.highlight).length > 1) {
      issues.push({ rule: "single-highlight", message: "highlight at most one series per chart" });
    }
    return issues;
  },
  render(h, d) {
    const a = h.area;
    const nPer = d.periods.length;
    const base = d.periods[d.baseIndex];
    const indexed = d.series.map((s) => ({
      ...s,
      index: s.values.map((v) => idx(v, s.values[d.baseIndex])),
    }));
    const all = indexed.flatMap((s) => s.index);
    const lo = Math.min(...all, 100);
    const hi = Math.max(...all, 100);
    // Gridline step: the smallest round step that keeps the scale to about five intervals.
    const major = [2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].find((m) => (hi - lo) / m <= 5) ?? 1000;
    const axisMin = Math.floor(lo / major) * major;
    const axisMax = Math.ceil(hi / major) * major;

    // End-label gutter sized from the longest value and name; long names wrap rather than shrink.
    const valW = Math.max(...indexed.map((s) => textWidth(fmt(s.index[nPer - 1], 1), TYPE.value, true))) * 1.15 + 0.06;
    const nameNatural = Math.max(...indexed.map((s) => textWidth(s.name, TYPE.label, s.highlight))) * 1.14 + 0.06;
    const nameW = Math.min(nameNatural, 2.3);
    const nameLines = Math.ceil(nameNatural / nameW);
    const gutter = 0.16 + valW + 0.1 + nameW;
    const axisW = Math.max(textWidth(fmt(axisMax, 0), TYPE.axis), textWidth(fmt(axisMin, 0), TYPE.axis)) * 1.15 + 0.16;

    // Captions: the index basis at the left; the raw-unit note beside it when it fits, beneath it when it does not.
    const cap = `Index, base = 100 at ${base}`;
    const raw = `Computed from raw ${d.rawUnit}`;
    const capW = textWidth(cap, TYPE.axis, true) * 1.12 + 0.1;
    const rawW = textWidth(raw, TYPE.axis) * 1.12 + 0.1;
    const oneRow = capW + rawW + 0.3 <= a.w;
    const capH = oneRow ? 0.26 : 0.5;
    h.text("axis-caption", "axis", cap, {
      x: a.x, y: a.y, w: capW, h: 0.26, fontSize: TYPE.axis, bold: true, color: C.muted, valign: "middle",
    });
    h.text("raw-caption", "axis", raw, {
      x: oneRow ? a.x + capW + 0.2 : a.x, y: oneRow ? a.y : a.y + 0.24, w: oneRow ? a.w - capW - 0.2 : a.w, h: 0.26,
      fontSize: TYPE.axis, color: C.faint, valign: "middle",
    });

    const chartArea = { x: a.x, y: a.y + capH, w: a.w, h: a.h - capH };
    const py = chartArea.y + 0.12;
    const ph = chartArea.h - 0.12 - 0.34;
    const sy = scale(axisMin, axisMax, py + ph, py);
    // End labels sit on their line's last point; where lines end close together they are spread apart, and a
    // label moved off its point is tied back to it by a short leader, for which the gutter opens 0.22 in.
    const rowH = 0.1 + 0.2 * nameLines;
    const endYs = indexed.map((s) => sy(s.index[nPer - 1]));
    const ends = spread(endYs, rowH + 0.02, py + 0.02, py + ph - 0.02);
    const moved = ends.map((y, i) => Math.abs(y - endYs[i]) > 0.08);
    const lead = moved.some(Boolean) ? 0.22 : 0;
    const px = a.x + axisW;
    const pw = a.w - axisW - gutter - lead;
    const slot = pw / nPer;
    const xOf = (k: number) => px + (k + 0.5) * slot;

    const greys = [MARK.base, C.neutralDark, C.borderStrong, C.muted];
    let gi = 0;
    const colours = indexed.map((s) => (s.highlight ? MARK.focus : greys[gi++ % greys.length]));
    h.chart(
      "indexed-lines",
      h.charts.line,
      indexed.map((s) => ({ name: s.name, labels: d.periods, values: s.index })),
      chartDefaults(chartArea, {
        layout: { x: (px - chartArea.x) / chartArea.w, y: (py - chartArea.y) / chartArea.h, w: pw / chartArea.w, h: ph / chartArea.h },
        chartColors: colours,
        lineSize: 2.25,
        lineDataSymbol: "none",
        valAxisMinVal: axisMin,
        valAxisMaxVal: axisMax,
        valAxisMajorUnit: major,
        valAxisLabelFormatCode: formatCode(0),
        valGridLine: GRID_LINE,
        // Period labels are positioned text at a spacing that cannot collide; native labels are off.
        catAxisLabelPos: "none",
        altText: `Indexed line chart, base = 100 at ${base}`,
      }),
    );

    // Period labels: every k-th period, k chosen from the label width, always starting at the first.
    const perW = Math.max(...d.periods.map((p) => textWidth(p, TYPE.axis))) * 1.15;
    const step = Math.max(1, Math.ceil((perW + 0.22) / slot));
    d.periods.forEach((p, k) => {
      if (k % step !== 0) return;
      const w = Math.max(slot * step, perW + 0.1);
      h.text(`tick-${k}`, "axis", p, {
        x: xOf(k) - w / 2, y: py + ph + 0.07, w, h: 0.24, fontSize: TYPE.axis, color: C.muted, align: "center", valign: "middle",
      });
    });

    // Base-100 reference: a dashed graphite rule across the plot and a ring at the base period, where every
    // series equals 100. The dash keeps it apart from the solid grey series lines.
    h.line("base-100-line", "annot", { x: px, y: sy(100), w: pw, h: 0, line: { color: C.neutralDark, width: 0.75, dashType: "dash" } });
    h.shape("base-marker", "annot", h.shapes.ellipse, {
      x: xOf(d.baseIndex) - 0.06, y: sy(100) - 0.06, w: 0.12, h: 0.12, fill: { color: C.paper }, line: { color: C.neutralDark, width: 1.25 },
    });

    // End labels: value then name; leaders for any label the spread moved off its point.
    const xEnd = xOf(nPer - 1);
    const xLab = xEnd + 0.12 + lead;
    indexed.forEach((_, i) => {
      if (!moved[i]) return;
      h.line(`end-leader-${i}`, "annot", {
        x: xEnd + 0.07, y: Math.min(endYs[i], ends[i]), w: lead + 0.03, h: Math.max(Math.abs(ends[i] - endYs[i]), 0.001),
        flipV: ends[i] < endYs[i], line: { color: C.borderStrong, width: 0.75 },
      });
    });
    indexed.forEach((s, i) => {
      const last = s.index[nPer - 1];
      const col = s.highlight ? MARK.focus : C.ink;
      h.shape(`end-dot-${i}`, "annot", h.shapes.ellipse, {
        x: xEnd - 0.05, y: sy(last) - 0.05, w: 0.1, h: 0.1, fill: { color: colours[i] }, line: { color: C.paper, width: 0.5 },
      });
      h.text(`end-label-${i}`, "label", fmt(last, 1), {
        x: xLab, y: ends[i] - rowH / 2, w: valW, h: rowH, fontSize: TYPE.value, bold: s.highlight, color: col,
        align: "right", valign: "middle", fill: { color: C.paper },
      });
      h.text(`end-name-${i}`, "label", s.name, {
        x: xLab + valW + 0.1, y: ends[i] - rowH / 2, w: nameW, h: rowH, fontSize: TYPE.label, bold: s.highlight,
        color: s.highlight ? MARK.focus : C.muted, valign: "middle", fill: { color: C.paper },
      });
    });
  },
};
