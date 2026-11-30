// D1 stacked-bar — absolute composition of a few totals, one additive measure.
// Native horizontal stacked bar chart (data-bound segments). Segment labels are
// native and hidden by a number-format condition where a segment is narrow;
// the total at each bar end is positioned text (not data-bound).
import { arr, num, obj, oneOf, optNum, optStr, str } from "../contract";
import { maxItems, minItems, nonNegative, sameLength, uniqueLabels } from "../integrity";
import { C, MARK, TYPE, chartDefaults, fmt, legendItem, textWidth, vline } from "../primitives";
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
 * Non-focus segment fills, graphite to faint (all publication tokens). Every step keeps at least
 * 5.6:1 under a plate value label, so one native label colour serves all segments and the focus.
 */
function greys(k: number): string[] {
  if (k <= 1) return [C.muted];
  if (k === 2) return [C.ink, C.faint];
  // Three greys stay at least 1.65:1 apart as any pair, so each is told apart in the key too.
  if (k === 3) return [C.ink, C.faint, C.neutralDark];
  // Four greys that hold a plate label must include slate and faint, only 1.19:1 apart. They are
  // kept apart (never neighbours); the key then leans on order, so four unfocused series should
  // be labelled directly.
  return [C.muted, C.ink, C.faint, C.neutralDark];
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

    // Row-label column: sized from the longest label up to a cap; longer names wrap onto a second line.
    const labelNatural = Math.max(...rows.map((r) => textWidth(r.label, TYPE.label))) * 1.12 + 0.16;
    const labelW = Math.min(Math.max(labelNatural, 0.9), a.w * 0.3);
    const labelLines = Math.max(...rows.map((r) => Math.ceil((textWidth(r.label, TYPE.label) * 1.12) / (labelW - 0.16))));
    const totalW = textWidth(fmt(maxTotal, d.dp), TYPE.value, true) * 1.15 + 0.22;
    const px0 = a.x + labelW;
    // The total sits 0.1 in past its bar end, so that gap is reserved with the total column.
    const pw = a.w - labelW - totalW - 0.1;
    const axisMax = maxTotal;
    const xv = (v: number) => px0 + (v / axisMax) * pw;

    // A segment is labelled only when its figure fits inside it.
    const widest = Math.max(...rows.flatMap((r) => r.values.map((v) => textWidth(fmt(v, d.dp), TYPE.label, true))));
    const k = 10 ** d.dp;
    // The cut-off is rounded up to a readable step (1, 1.5, 2, 2.5 or a whole 3–9, × 10ⁿ); the same number drives
    // the label format and the note, so the note stays exact.
    const rawCut = Math.ceil(((widest + 0.12) / pw) * axisMax * k) / k;
    const mag = 10 ** Math.floor(Math.log10(Math.max(rawCut, 1 / k)));
    const step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10].find((m) => m * mag >= rawCut - 1e-9) ?? 10;
    const hideBelow = Math.max(Math.round(step * mag * k) / k, rawCut);
    const anyHidden = rows.some((r) => r.values.some((v) => v > 0 && v < hideBelow));

    const g = greys(d.components.filter((c) => c !== d.accent).length);
    let gi = 0;
    const colors = d.components.map((c) => (c === d.accent ? MARK.focus : g[gi++]));

    // Component key. First choice: each name centred over its segment of the longest bar. When a name
    // is wider than its segment, a row of small keys (wrapping to a second row) replaces it.
    const top = rows[0];
    let cum = 0;
    const spans = d.components.map((c, j) => {
      const x = xv(cum);
      cum += top.values[j];
      return { c, j, x, w: xv(cum) - x };
    });
    const direct = spans.every((sp) => textWidth(sp.c, TYPE.axis, sp.c === d.accent) * 1.12 + 0.08 <= sp.w);
    const keyW = (c: string) => 0.26 + textWidth(c, TYPE.dense) * 1.12 + 0.34;
    const keyRows: { c: string; j: number; x: number }[][] = [[]];
    if (!direct) {
      let lx = px0;
      d.components.forEach((c, j) => {
        if (lx > px0 && lx + keyW(c) > px0 + pw + totalW) {
          keyRows.push([]);
          lx = px0;
        }
        keyRows[keyRows.length - 1].push({ c, j, x: lx });
        lx += keyW(c);
      });
    }

    const unitH = 0.26;
    const headH = direct ? 0.26 : 0.26 * keyRows.length;
    const noteH = anyHidden ? 0.3 : 0;
    const headTop = a.y + unitH + 0.04;
    const barsTop = headTop + headH + 0.06;
    const bottom = a.y + a.h - noteH;
    // Bars read as a set: gap about 60% of bar width, opened further only to stop few bars growing fat.
    // The chart box is lifted so the first bar's top edge, not the box, sits under the key.
    let rowH = (bottom - barsTop) / n;
    let gap = 60;
    for (let it = 0; it < 4; it++) {
      gap = Math.min(Math.max(60, Math.round((rowH / 0.52 - 1) * 100)), 300);
      const off = (rowH - rowH / (1 + gap / 100)) / 2;
      rowH = (bottom - (barsTop - off)) / n;
    }
    const box = { x: a.x, y: bottom - rowH * n, w: a.w, h: rowH * n };
    const barY = (i: number) => box.y + rowH * (i + 0.5);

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
        // Row labels are positioned text so long names wrap the same way in every renderer.
        catAxisLabelPos: "none",
        // The native category axis spans the gaps above the first bar and below the last; a positioned rule
        // of exactly the bars' extent replaces it.
        catAxisLineShow: false,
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
    const barT = rowH / (1 + gap / 100);
    vline(h, "baseline", "axis", px0 - 0.006, barY(0) - barT / 2, barY(n - 1) - barY(0) + barT, C.borderStrong);

    // Everything below is drawn after the chart: the chart area is opaque and would cover it otherwise.
    h.text("unit", "axis", d.unit, {
      x: px0, y: a.y, w: a.w - labelW, h: unitH, fontSize: TYPE.axis, color: C.faint, valign: "middle",
    });
    if (direct) {
      spans.forEach((sp) => {
        const focus = sp.c === d.accent;
        const w = Math.max(sp.w, textWidth(sp.c, TYPE.axis, focus) * 1.12 + 0.08);
        h.text(`legend-${sp.j}-label`, "legend", sp.c, {
          x: sp.x + sp.w / 2 - w / 2, y: headTop, w, h: headH, fontSize: TYPE.axis, bold: focus,
          color: focus ? MARK.focus : C.muted, align: "center", valign: "bottom",
        });
      });
    } else {
      keyRows.forEach((kr, r) => {
        kr.forEach((it) => legendItem(h, `legend-${it.j}`, it.x, headTop + 0.26 * r, it.c, { fill: colors[it.j] }, keyW(it.c)));
      });
    }

    const lh = 0.06 + 0.19 * labelLines;
    rows.forEach((r, i) => {
      h.text(`row-label-${i}`, "label", r.label, {
        x: a.x, y: barY(i) - lh / 2, w: labelW - 0.14, h: lh, fontSize: TYPE.label, color: C.ink, align: "right", valign: "middle",
      });
      // Positioned total at each bar end (geometry derived from the explicit axis range and plot layout).
      h.text(`total-${i}`, "label", fmt(r.total, d.dp), {
        x: xv(r.total) + 0.1, y: barY(i) - 0.14, w: totalW, h: 0.28,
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
