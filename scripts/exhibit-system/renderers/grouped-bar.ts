// A3 grouped-bar — 2–3 series per category on one zero-based axis.
// Native clustered column chart with an embedded workbook.
import { arr, num, obj, optNum, str, strList } from "../contract";
import { maxItems, minItems, nonNegative, sameLength, uniqueLabels } from "../integrity";
import { C, GRID_LINE, MARK, TYPE, chartDefaults, fmt, formatCode, legendItem, niceMax, textWidth } from "../primitives";
import type { IntegrityIssue, Renderer } from "../types";

export interface GroupedBarData {
  unit: string;
  dp: number;
  series: string[];
  categories: { label: string; values: number[] }[];
}

export const groupedBar: Renderer<GroupedBarData> = {
  id: "grouped-bar",
  parse(d) {
    const o = obj(d, "data");
    return {
      unit: str(o.unit, "data.unit"),
      dp: optNum(o.dp, "data.dp") ?? 0,
      series: strList(o.series, "data.series"),
      categories: arr(o.categories, "data.categories").map((x, i) => {
        const r = obj(x, `data.categories[${i}]`);
        return {
          label: str(r.label, `data.categories[${i}].label`),
          values: arr(r.values, `data.categories[${i}].values`).map((v, j) => num(v, `data.categories[${i}].values[${j}]`)),
        };
      }),
    };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...nonNegative(d.categories.flatMap((c) => c.values)),
      ...minItems(d.categories.length, 2, "categories"),
      ...maxItems(d.categories.length, 6, "categories"),
      ...uniqueLabels(d.categories.map((c) => c.label)),
      ...uniqueLabels(d.series, "series names"),
    ];
    if (d.series.length < 2 || d.series.length > 3) {
      issues.push({ rule: "series-count", message: `${d.series.length} series; grouped bars need 2 or 3` });
    }
    for (const c of d.categories) issues.push(...sameLength(c.values, d.series, `category ${c.label}`));
    return issues;
  },
  render(h, d) {
    const a = h.area;
    // Series colours: the first-listed series is the subject of the comparison and takes the focus
    // colour; the others stay graphite-grey (SERIES order in primitives, without a second accent).
    const colours = [MARK.focus, MARK.base, MARK.context];
    const nS = d.series.length;
    const nC = d.categories.length;
    // Key and unit share one line when they fit; otherwise the unit takes its own line beneath the key.
    const keyW = d.series.reduce((w, name) => w + 0.26 + textWidth(name, TYPE.dense) * 1.12 + 0.34, 0);
    const unitW = textWidth(d.unit, TYPE.axis) * 1.12 + 0.1;
    const oneLine = keyW + 0.2 + unitW <= a.w;
    const keyH = oneLine ? 0.36 : 0.62;
    const area = { x: a.x, y: a.y + keyH, w: a.w, h: a.h - keyH };
    const all = d.categories.flatMap((c) => c.values);
    const maxV = Math.max(...all, 0) || 1;

    // Bar geometry (clustered columns): slot = bar * (series + overlap gaps + cluster gap).
    // With few clusters the chart narrows rather than letting bars grow into slabs.
    const gapPct = 70;
    const overlapPct = -8;
    const slotBars = nS - ((nS - 1) * overlapPct) / 100 + gapPct / 100;
    const maxBar = 1.0;
    const chartW = Math.min(a.w, nC * maxBar * slotBars + 0.3);
    area.w = chartW;
    const barW = chartW / nC / slotBars;
    const longest = Math.max(...all.map((v) => textWidth(fmt(v, d.dp), TYPE.dense)));
    const labelPt = Math.max(...all.map((v) => textWidth(fmt(v, d.dp), TYPE.label))) <= barW * 1.05 ? TYPE.label : TYPE.dense;
    // Every bar is labelled when the figures fit over their bars. When they cannot (many clusters,
    // long figures), the labels would collide, so the chart falls back to a value axis with hairline gridlines.
    const direct = longest <= barW * 1.5;
    const plotH = area.h - 0.34;
    const axisMax = direct ? maxV / Math.max(1 - 0.3 / plotH, 0.6) : niceMax(maxV);

    h.chart(
      "grouped-bars",
      h.charts.bar,
      d.series.map((name, s) => ({
        name,
        labels: d.categories.map((c) => c.label),
        values: d.categories.map((c) => c.values[s] ?? 0),
      })),
      chartDefaults(area, {
        barDir: "col",
        barGrouping: "clustered",
        barGapWidthPct: gapPct,
        barOverlapPct: overlapPct,
        // With the value axis hidden the plot is pinned to the chart edges, so the baseline starts on the area's left edge.
        ...(direct ? { layout: { x: 0.001, y: 0.02, w: 0.998, h: (area.h - 0.36) / area.h - 0.02 } } : {}),
        valAxisHidden: direct,
        valAxisMinVal: 0,
        valAxisMaxVal: axisMax,
        ...(direct ? {} : { valGridLine: GRID_LINE, valAxisLabelFormatCode: formatCode(maxV >= 20 ? 0 : d.dp) }),
        catAxisLabelFontSize: TYPE.label,
        chartColors: colours.slice(0, nS),
        showValue: direct,
        dataLabelPosition: "outEnd",
        dataLabelFontSize: labelPt,
        dataLabelFormatCode: formatCode(d.dp),
        altText: `Grouped bar chart, ${d.unit}`,
      }),
    );

    // Small unboxed key, left-aligned with the first cluster; unit note on the same line, right.
    let x = a.x;
    d.series.forEach((name, s) => {
      x = legendItem(h, `legend-${s}`, x, a.y, name, { fill: colours[s] });
    });
    const right = a.x + chartW;
    const fitsRight = oneLine && right - unitW >= x + 0.2;
    const ux = !oneLine ? a.x : fitsRight ? right - unitW : x + 0.2;
    h.text("unit", "axis", d.unit, {
      x: ux, y: oneLine ? a.y : a.y + 0.28, w: oneLine ? unitW : a.w, h: 0.26,
      fontSize: TYPE.axis, color: C.faint, align: fitsRight ? "right" : "left", valign: "middle",
    });
  },
};
