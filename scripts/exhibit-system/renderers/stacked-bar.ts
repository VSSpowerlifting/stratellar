// D1 stacked-bar — absolute composition of a few totals, one additive measure.
// Native horizontal stacked bar chart (data-bound segments). Segment labels are
// native and hidden by a number-format condition where a segment is narrow;
// the total at each bar end is positioned text (not data-bound).
import { arr, num, obj, oneOf, optNum, optStr, str } from "../contract";
import { maxItems, minItems, nonNegative, sameLength, uniqueLabels } from "../integrity";
import { C, MARK, TYPE, chartDefaults, fmt, legendItem, textWidth, tint } from "../primitives";
import type { Renderer } from "../types";

export interface StackedBarData {
  unit: string;
  dp: number;
  components: string[];
  /** Name of the single highlighted component (optional). */
  accent?: string;
  rows: { label: string; values: number[] }[];
}

/**
 * Non-focus segment fills, dark to mid. Every step keeps 3:1 against the plaster ground and
 * carries a light value label, so one native label colour serves all segments and the focus.
 */
function greys(k: number): string[] {
  if (k <= 1) return [MARK.base];
  if (k === 2) return [C.neutralDark, MARK.base];
  return [C.neutralDark, tint(C.neutralDark, 0.17), MARK.base, C.neutral].slice(0, k);
}

export const stackedBar: Renderer<StackedBarData> = {
  id: "stacked-bar",
  parse(d) {
    const o = obj(d, "data");
    const components = arr(o.components, "data.components").map((c, i) => str(c, `data.components[${i}]`));
    const accent = optStr(o.accent, "data.accent");
    if (accent !== undefined) oneOf(accent, components, "data.accent");
    return {
      unit: str(o.unit, "data.unit"),
      dp: optNum(o.dp, "data.dp") ?? 0,
      components,
      accent,
      rows: arr(o.rows, "data.rows").map((x, i) => {
        const r = obj(x, `data.rows[${i}]`);
        return {
          label: str(r.label, `data.rows[${i}].label`),
          values: arr(r.values, `data.rows[${i}].values`).map((v, j) => num(v, `data.rows[${i}].values[${j}]`)),
        };
      }),
    };
  },
  check(d) {
    return [
      ...minItems(d.rows.length, 3, "bars"),
      ...maxItems(d.rows.length, 6, "bars"),
      ...minItems(d.components.length, 2, "components"),
      ...maxItems(d.components.length, 4, "components"),
      ...uniqueLabels(d.rows.map((r) => r.label)),
      ...uniqueLabels(d.components, "components"),
      ...d.rows.flatMap((r) => sameLength(r.values, d.components, `row "${r.label}" values vs components`)),
      ...nonNegative(d.rows.flatMap((r) => r.values)),
    ];
  },
  render(h, d) {
    const a = h.area;
    const rows = d.rows
      .map((r) => ({ ...r, total: r.values.reduce((s, v) => s + v, 0) }))
      .sort((x, y) => y.total - x.total);
    const n = rows.length;
    const maxTotal = Math.max(...rows.map((r) => r.total)) || 1;

    // Label column from the longest row label; total column from the largest total.
    const labelW = Math.min(Math.max(...rows.map((r) => textWidth(r.label, TYPE.label))) * 1.14 + 0.22, a.w * 0.32);
    const totalW = textWidth(fmt(maxTotal, d.dp), TYPE.value, true) * 1.15 + 0.22;
    const px0 = a.x + labelW;
    const pw = a.w - labelW - totalW;
    const axisMax = maxTotal;

    // A segment is labelled only when its figure fits inside it.
    const widest = Math.max(...rows.flatMap((r) => r.values.map((v) => textWidth(fmt(v, d.dp), TYPE.label, true))));
    const k = 10 ** d.dp;
    const hideBelow = Math.ceil(((widest + 0.12) / pw) * axisMax * k) / k;
    const anyHidden = rows.some((r) => r.values.some((v) => v > 0 && v < hideBelow));

    const g = greys(d.components.filter((c) => c !== d.accent).length);
    let gi = 0;
    const colors = d.components.map((c) => (c === d.accent ? MARK.focus : g[gi++]));

    const unitH = 0.26;
    const headH = 0.3;
    const noteH = anyHidden ? 0.32 : 0;
    const box = { x: a.x, y: a.y + unitH + headH, w: a.w, h: a.h - unitH - headH - noteH };
    const rowH = box.h / n;
    // Bars read as a set: gap about 60% of bar width, opened further only to stop few bars growing fat.
    const gap = Math.min(Math.max(60, Math.round((rowH / 0.52 - 1) * 100)), 300);
    const barH = rowH / (1 + gap / 100);

    h.text("unit", "axis", d.unit, {
      x: px0, y: a.y, w: a.w - labelW, h: unitH, fontSize: TYPE.axis, color: C.faint, valign: "middle",
    });

    // Component names stand directly over the segments of the longest bar; a key row is the fallback when one would not fit.
    const top = rows[0];
    let cum = 0;
    const spans = d.components.map((c, j) => {
      const x = px0 + (cum / axisMax) * pw;
      cum += top.values[j];
      return { c, x, w: (top.values[j] / axisMax) * pw };
    });
    const direct = spans.every((sp) => textWidth(sp.c, TYPE.axis, true) * 1.12 + 0.06 <= sp.w);
    const headY = box.y + (rowH - barH) / 2 - 0.3;
    if (direct) {
      spans.forEach((sp, j) => {
        const focus = sp.c === d.accent;
        h.text(`legend-${j}-label`, "legend", sp.c, {
          x: sp.x + 0.02, y: headY, w: sp.w, h: 0.26, fontSize: TYPE.axis, bold: focus, color: focus ? MARK.focus : C.muted, valign: "bottom",
        });
      });
    } else {
      let lx = px0;
      d.components.forEach((c, j) => {
        lx = legendItem(h, `legend-${j}`, lx, headY, c, { fill: colors[j] });
      });
    }

    h.chart(
      "stacked-bars",
      h.charts.bar,
      d.components.map((c, j) => ({ name: c, labels: rows.map((r) => r.label), values: rows.map((r) => r.values[j]) })),
      chartDefaults(box, {
        barDir: "bar",
        barGrouping: "stacked",
        barOverlapPct: 100,
        barGapWidthPct: gap,
        catAxisOrientation: "maxMin",
        catAxisLabelFontSize: TYPE.label,
        valAxisHidden: true,
        valAxisMinVal: 0,
        valAxisMaxVal: axisMax,
        layout: { x: labelW / box.w, y: 0, w: pw / box.w, h: 1 },
        chartColors: colors,
        dataBorder: { pt: 1, color: C.paper },
        showValue: true,
        dataLabelPosition: "ctr",
        dataLabelFontSize: TYPE.label,
        dataLabelFontBold: true,
        dataLabelColor: C.plate,
        dataLabelFormatCode: `[<${hideBelow}]"";#,##0${d.dp > 0 ? "." + "0".repeat(d.dp) : ""}`,
        altText: `Stacked bar chart of ${d.components.join(", ")}, ${d.unit}`,
      }),
    );

    // Positioned totals at each bar end (geometry derived from the explicit axis range and plot layout).
    rows.forEach((r, i) => {
      h.text(`total-${i}`, "label", fmt(r.total, d.dp), {
        x: px0 + (r.total / axisMax) * pw + 0.1, y: box.y + rowH * (i + 0.5) - 0.14, w: totalW, h: 0.28,
        fontSize: TYPE.value, bold: true, color: C.ink, valign: "middle",
      });
    });
    if (anyHidden) {
      h.text("label-note", "axis", `Segments under ${fmt(hideBelow, d.dp)} are not labelled; the bar-end figure is the row total.`, {
        x: px0, y: a.y + a.h - 0.26, w: a.w - labelW, h: 0.26, fontSize: TYPE.axis, color: C.faint, valign: "middle",
      });
    }
  },
};
