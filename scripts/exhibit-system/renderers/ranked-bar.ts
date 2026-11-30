// A1 ranked-bar — horizontal magnitude bars, sorted, zero baseline, one highlight.
import { arr, bool, num, obj, optNum, str } from "../contract";
import { maxItems, minItems, nonNegative, uniqueLabels } from "../integrity";
import { C, MARK, TYPE, chartDefaults, fmt, formatCode, textWidth } from "../primitives";
import type { Renderer } from "../types";

export interface RankedBarData {
  unit: string;
  dp: number;
  items: { label: string; value: number; highlight: boolean }[];
}

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

export const rankedBar: Renderer<RankedBarData> = {
  id: "ranked-bar",
  parse(d) {
    const o = obj(d, "data");
    return {
      unit: str(o.unit, "data.unit"),
      dp: optNum(o.dp, "data.dp") ?? 0,
      items: arr(o.items, "data.items").map((x, i) => {
        const r = obj(x, `data.items[${i}]`);
        return {
          label: str(r.label, `data.items[${i}].label`),
          value: num(r.value, `data.items[${i}].value`),
          highlight: r.highlight === undefined ? false : bool(r.highlight, `data.items[${i}].highlight`),
        };
      }),
    };
  },
  check(d) {
    const issues = [
      ...nonNegative(d.items.map((i) => i.value)),
      ...minItems(d.items.length, 3, "bars"),
      ...maxItems(d.items.length, 12, "bars"),
      ...uniqueLabels(d.items.map((i) => i.label)),
    ];
    if (d.items.filter((i) => i.highlight).length > 1) {
      issues.push({ rule: "single-highlight", message: "highlight at most one result per chart" });
    }
    return issues;
  },
  render(h, d) {
    const a = h.area;
    const items = [...d.items].sort((x, y) => y.value - x.value);
    const n = items.length;

    // The plot is laid out explicitly so the bar origin is a known x: the label column is sized
    // from the longest label (long names wrap inside it), and the unit note sits on that origin.
    const noteH = 0.32;
    const longest = Math.max(...items.map((i) => textWidth(i.label, TYPE.label)));
    const labelW = clamp(longest * 1.08 + 0.2, 1.1, a.w * 0.36);
    const plotW = a.w - labelW;

    // Rows keep a steady rhythm: few bars do not balloon, many bars still fill the height.
    const slot = Math.min((a.h - noteH) / n, 0.86);
    const chartH = slot * n;
    const gap = Math.round(clamp((slot / 0.46 - 1) * 100, 48, 95));

    // Leave room inside the plot for the longest bar's value label.
    const maxV = Math.max(...items.map((i) => i.value), 0) || 1;
    const room = textWidth(fmt(maxV, d.dp), TYPE.value) * 1.2 + 0.18;
    const axisMax = (maxV * plotW) / Math.max(plotW - room, plotW * 0.5);

    h.text("unit", "axis", d.unit, {
      x: a.x + labelW, y: a.y, w: plotW, h: 0.26, fontSize: TYPE.axis, color: C.faint, valign: "middle",
    });

    h.chart(
      "ranked-bars",
      h.charts.bar,
      [{ name: d.unit, labels: items.map((i) => i.label), values: items.map((i) => i.value) }],
      chartDefaults({ x: a.x, y: a.y + noteH, w: a.w, h: chartH }, {
        barDir: "bar",
        catAxisOrientation: "maxMin",
        layout: { x: labelW / a.w, y: 0.001, w: plotW / a.w, h: 0.998 },
        valAxisHidden: true,
        valAxisMinVal: 0,
        valAxisMaxVal: axisMax,
        barGapWidthPct: gap,
        catAxisLabelFontSize: TYPE.label,
        catAxisLabelFrequency: 1, // every bar keeps its name, however many rows
        chartColors: items.map((i) => (i.highlight ? MARK.focus : MARK.base)),
        showValue: true,
        dataLabelPosition: "outEnd",
        dataLabelFontSize: TYPE.value,
        dataLabelFormatCode: formatCode(d.dp),
        altText: `Ranked bar chart, ${d.unit}`,
      }),
    );
  },
};
