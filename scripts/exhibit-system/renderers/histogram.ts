// H3 histogram — contiguous, equal-width bins as a native column chart with a
// small gap. Data-bound: bin counts (embedded workbook). Positioned, not bound:
// bin-edge labels, the optional reference line and axis titles, computed over a
// fixed inner plot layout.
import { arr, num, obj, optNum, str } from "../contract";
import { binsContiguous, maxItems, minItems, nonNegative } from "../integrity";
import { C, MARK, TYPE, chartDefaults, fmt, scale, textWidth } from "../primitives";
import type { IntegrityIssue, Renderer } from "../types";
import { plotGeometry } from "./scatter";

export interface HistogramData {
  /** What is binned, with unit (x axis). */
  measure: string;
  /** What is counted (y axis). */
  countLabel: string;
  dp: number;
  bins: { from: number; to: number; count: number }[];
  reference?: { label: string; value: number };
}

/** Height kept clear above the tallest column for its value label, inches. */
const LABEL_ROOM = 0.3;

export const histogram: Renderer<HistogramData> = {
  id: "histogram",
  parse(d) {
    const o = obj(d, "data");
    const ref = o.reference === undefined || o.reference === null ? undefined : obj(o.reference, "data.reference");
    return {
      measure: str(o.measure, "data.measure"),
      countLabel: str(o.countLabel, "data.countLabel"),
      dp: optNum(o.dp, "data.dp") ?? 0,
      bins: arr(o.bins, "data.bins").map((b, i) => {
        const r = obj(b, `data.bins[${i}]`);
        return { from: num(r.from, `data.bins[${i}].from`), to: num(r.to, `data.bins[${i}].to`), count: num(r.count, `data.bins[${i}].count`) };
      }),
      reference: ref ? { label: str(ref.label, "data.reference.label"), value: num(ref.value, "data.reference.value") } : undefined,
    };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...binsContiguous(d.bins),
      ...minItems(d.bins.length, 5, "bins"),
      ...maxItems(d.bins.length, 16, "bins"),
      ...nonNegative(d.bins.map((b) => b.count), "counts-nonnegative"),
    ];
    if (d.bins.some((b) => !Number.isInteger(b.count))) issues.push({ rule: "counts-whole", message: "bin counts must be whole numbers" });
    const w = d.bins[0].to - d.bins[0].from;
    if (d.bins.some((b) => Math.abs(b.to - b.from - w) > 1e-9)) {
      issues.push({ rule: "bins-equal-width", message: "bins must share one width so column area equals frequency" });
    }
    if (d.reference) {
      const lo = d.bins[0].from;
      const hi = d.bins[d.bins.length - 1].to;
      if (d.reference.value < lo || d.reference.value > hi) {
        issues.push({ rule: "threshold-within-axis", message: `reference ${d.reference.value} is outside [${lo}, ${hi}]` });
      }
    }
    return issues;
  },
  render(h, d) {
    const a = h.area;
    const n = d.bins.length;
    const lo = d.bins[0].from;
    const hi = d.bins[n - 1].to;
    const width = d.bins[0].to - d.bins[0].from;
    const total = d.bins.reduce((t, b) => t + b.count, 0);
    const maxCount = Math.max(...d.bins.map((b) => b.count), 1);
    const xAxis = { label: d.measure, min: lo, max: hi, step: width, dp: d.dp };
    // The count axis is hidden, so it need not end on a round number: the tallest column
    // stops one value label short of the plot top.
    // Geometry only; the plotted range is set once the plot height is known.
    const yAxis = { label: d.countLabel, min: 0, max: maxCount, step: maxCount / 4, dp: 0 };
    const edgeW = (v: number) => textWidth(fmt(v, d.dp), TYPE.axis) * 1.15 + 0.06;
    const side = { left: Math.max(0.02, edgeW(lo) / 2), right: Math.max(0.02, edgeW(hi) / 2) };

    // Reference block (name, then the count at or above it when the reference sits on a bin
    // edge) stands above the plot at the head of its rule, clear of every column.
    const ref = d.reference;
    const onEdge = ref ? d.bins.some((b) => Math.abs(b.from - ref.value) < 1e-9) || Math.abs(hi - ref.value) < 1e-9 : false;
    const atOrAbove = ref && onEdge ? d.bins.filter((b) => b.from >= ref.value - 1e-9).reduce((t, b) => t + b.count, 0) : undefined;
    const refNote = atOrAbove === undefined ? undefined : `${fmt(atOrAbove)} of ${fmt(total)} at or above`;
    const blockW = ref ? Math.max(textWidth(ref.label, TYPE.label, true), refNote ? textWidth(refNote, TYPE.axis) : 0) * 1.12 + 0.08 : 0;
    const blockH = refNote ? 0.48 : 0.26;
    const yTitleW = textWidth(d.countLabel, TYPE.axis, true) * 1.12 + 0.08;
    const probe = plotGeometry(a, xAxis, yAxis, { ...side, top: 0.3 + blockH });
    const refX = ref ? probe.sx(ref.value) : 0;
    const onRight = refX + 0.1 + blockW <= probe.plot.x + probe.plot.w;
    const blockX = onRight ? refX + 0.1 : Math.max(refX - 0.1 - blockW, a.x);
    // Share the top line with the count-axis title unless the two would meet.
    const share = !ref || blockX > a.x + yTitleW + 0.3;
    const top = ref ? (share ? blockH + 0.12 : 0.3 + blockH + 0.08) : 0.34;
    const g = plotGeometry(a, xAxis, yAxis, { ...side, top });
    const { plot } = g;
    const yMax = maxCount / Math.max(0.5, 1 - LABEL_ROOM / plot.h);
    // When the reference sits on a bin edge, the bins at or above it are the counted result
    // and carry the focus; otherwise every bin stays base.
    const colors = d.bins.map((b) => (ref && onEdge && b.from >= ref.value - 1e-9 ? MARK.focus : MARK.base));

    h.chart(
      "histogram-bins",
      h.charts.bar,
      [{ name: d.countLabel, labels: d.bins.map((b) => `${fmt(b.from, d.dp)}–${fmt(b.to, d.dp)}`), values: d.bins.map((b) => b.count) }],
      chartDefaults(g.box, {
        layout: g.layout,
        barDir: "col",
        barGapWidthPct: 8,
        chartColors: colors,
        catAxisLabelPos: "none",
        valAxisHidden: true,
        valAxisMinVal: 0,
        valAxisMaxVal: yMax,
        showValue: true,
        dataLabelPosition: "outEnd",
        dataLabelFontSize: TYPE.label,
        dataLabelFormatCode: "#,##0",
        altText: `Histogram of ${d.measure}, ${n} bins of width ${width}`,
      }),
    );
    h.text("axis-title-y", "axis", d.countLabel, {
      x: a.x, y: a.y, w: share && ref ? Math.max(blockX - 0.2 - a.x, yTitleW) : plot.w, h: 0.26, fontSize: TYPE.axis, bold: true, color: C.muted, valign: "middle",
    });
    h.text("axis-title-x", "axis", [
      { text: d.measure, options: { bold: true, color: C.muted } },
      { text: ` · bin width ${fmt(width, d.dp)}, lower edge inclusive`, options: { color: C.faint } },
    ], { x: a.x, y: a.y + a.h - 0.26, w: plot.x + plot.w - a.x, h: 0.26, fontSize: TYPE.axis, align: "right", valign: "middle" });

    // Bin-edge labels; thinned to every other edge when neighbours would touch.
    const edgeX = scale(0, n, plot.x, plot.x + plot.w);
    const widest = Math.max(edgeW(lo), edgeW(hi));
    const every = widest > plot.w / n - 0.04 ? 2 : 1;
    for (let i = 0; i <= n; i++) {
      if (i % every !== 0 && i !== n) continue;
      if (every > 1 && i === n && n % every !== 0) continue;
      const v = i === n ? hi : d.bins[i].from;
      h.text(`edge-label-${i}`, "axis", fmt(v, d.dp), {
        x: edgeX(i) - 0.5, y: plot.y + plot.h + 0.05, w: 1.0, h: 0.24, fontSize: TYPE.axis, color: C.muted, align: "center", valign: "middle",
      });
    }
    if (ref) {
      const x = g.sx(ref.value);
      const by = share ? a.y : a.y + 0.3;
      h.line("reference-line", "annot", { x, y: by + 0.04, w: 0, h: plot.y + plot.h - by - 0.04, line: { color: MARK.caution, width: 1.25, dashType: "dash" } });
      const align = onRight ? "left" : "right";
      h.text("reference-label", "annot", ref.label, {
        x: blockX, y: by, w: blockW, h: 0.26, fontSize: TYPE.label, bold: true, color: C.neutralDark, align, valign: "middle",
      });
      if (refNote) {
        h.text("reference-count", "annot", refNote, {
          x: blockX, y: by + 0.23, w: blockW, h: 0.24, fontSize: TYPE.axis, color: C.muted, align, valign: "middle",
        });
      }
    }
  },
};
