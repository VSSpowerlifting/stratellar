// D2 percent-stacked — composition of each row as shares of 100%, with the base
// (n) of each row shown so unequal bases are visible. Native 100% stacked bar
// chart (data-bound shares). Row bases are positioned text, not data-bound.
import { arr, num, obj, oneOf, optNum, optStr, str } from "../contract";
import { maxItems, minItems, nonNegative, sameLength, sumsTo, uniqueLabels } from "../integrity";
import { C, MARK, TYPE, chartDefaults, fmt, legendItem, textWidth, tint } from "../primitives";
import type { Renderer } from "../types";

export interface PercentStackedData {
  unit: string;
  /** What each n counts, e.g. "awards". */
  baseLabel: string;
  /** "shares": values are percentages that sum to 100. "counts": raw counts; shares are derived and n is their sum. */
  input: "shares" | "counts";
  components: string[];
  accent?: string;
  rows: { label: string; n?: number; values: number[] }[];
}

/** Non-focus segment fills, dark to mid; each keeps 3:1 on plaster and carries a light label. */
function greys(k: number): string[] {
  if (k <= 1) return [MARK.base];
  if (k === 2) return [C.neutralDark, MARK.base];
  return [C.neutralDark, tint(C.neutralDark, 0.17), MARK.base, C.neutral].slice(0, k);
}

interface Row {
  label: string;
  n: number;
  shares: number[];
}

function resolve(d: PercentStackedData): Row[] {
  return d.rows.map((r) => {
    if (d.input === "counts") {
      const n = r.values.reduce((s, v) => s + v, 0);
      return { label: r.label, n, shares: r.values.map((v) => (n > 0 ? (v / n) * 100 : 0)) };
    }
    return { label: r.label, n: r.n ?? 0, shares: r.values };
  });
}

export const percentStacked: Renderer<PercentStackedData> = {
  id: "percent-stacked",
  parse(d) {
    const o = obj(d, "data");
    const components = arr(o.components, "data.components").map((c, i) => str(c, `data.components[${i}]`));
    const accent = optStr(o.accent, "data.accent");
    if (accent !== undefined) oneOf(accent, components, "data.accent");
    return {
      unit: str(o.unit, "data.unit"),
      baseLabel: str(o.baseLabel, "data.baseLabel"),
      input: oneOf(o.input, ["shares", "counts"] as const, "data.input"),
      components,
      accent,
      rows: arr(o.rows, "data.rows").map((x, i) => {
        const r = obj(x, `data.rows[${i}]`);
        return {
          label: str(r.label, `data.rows[${i}].label`),
          n: optNum(r.n, `data.rows[${i}].n`),
          values: arr(r.values, `data.rows[${i}].values`).map((v, j) => num(v, `data.rows[${i}].values[${j}]`)),
        };
      }),
    };
  },
  check(d) {
    const issues = [
      ...minItems(d.rows.length, 3, "bars"),
      ...maxItems(d.rows.length, 6, "bars"),
      ...minItems(d.components.length, 2, "components"),
      ...maxItems(d.components.length, 4, "components"),
      ...uniqueLabels(d.rows.map((r) => r.label)),
      ...uniqueLabels(d.components, "components"),
      ...d.rows.flatMap((r) => sameLength(r.values, d.components, `row "${r.label}" values vs components`)),
      ...nonNegative(d.rows.flatMap((r) => r.values)),
    ];
    if (d.input === "shares") {
      for (const r of d.rows) {
        issues.push(...sumsTo(r.values, 100, `row "${r.label}" shares`, 0.51));
        if (r.n === undefined || !(r.n > 0)) {
          issues.push({ rule: "base-stated", message: `row "${r.label}" needs a positive base n when shares are supplied` });
        }
      }
    } else {
      for (const r of d.rows) {
        if (!(r.values.reduce((s, v) => s + v, 0) > 0)) {
          issues.push({ rule: "base-stated", message: `row "${r.label}" has a zero base; shares are undefined` });
        }
      }
    }
    return issues;
  },
  render(h, d) {
    const a = h.area;
    const key = d.components.length - 1;
    const accentIdx = d.accent ? d.components.indexOf(d.accent) : key;
    const rows = resolve(d).sort((x, y) => y.shares[accentIdx] - x.shares[accentIdx]);
    const n = rows.length;

    const g = greys(d.components.filter((c) => c !== d.accent).length);
    let gi = 0;
    const colors = d.components.map((c) => (c === d.accent ? MARK.focus : g[gi++]));

    // Columns: row labels, the 100% bars, then each row's base as a figure over a bar drawn to scale.
    const labelW = Math.min(Math.max(...rows.map((r) => textWidth(r.label, TYPE.label))) * 1.14 + 0.22, a.w * 0.3);
    const baseHead = `Base (${d.baseLabel})`;
    const maxN = Math.max(...rows.map((r) => r.n)) || 1;
    const baseTextW = Math.max(textWidth(baseHead, TYPE.axis, true), ...rows.map((r) => textWidth(`n = ${fmt(r.n, 0)}`, TYPE.label))) * 1.14 + 0.06;
    const baseW = Math.max(baseTextW, 1.1);
    const baseGap = 0.3;
    const px0 = a.x + labelW;
    const pw = a.w - labelW - baseGap - baseW;
    const bx = px0 + pw + baseGap;

    const hidePct = Math.max(5, Math.ceil(((textWidth("100%", TYPE.label, true) + 0.1) / pw) * 100));
    const anyHidden = rows.some((r) => r.shares.some((v) => v > 0 && v < hidePct));
    const basis =
      d.input === "counts"
        ? `Shares derived from raw counts; n is the sum of each row's counts.`
        : `Bases differ: each row is its own ${d.baseLabel} total, not a share of one population.`;

    const unitH = 0.26;
    const headH = 0.3;
    const noteH = 0.32;
    const box = { x: a.x, y: a.y + unitH + headH, w: a.w, h: a.h - unitH - headH - noteH };
    const rowH = box.h / n;
    const gap = Math.min(Math.max(60, Math.round((rowH / 0.52 - 1) * 100)), 300);
    const barH = rowH / (1 + gap / 100);

    h.text("unit", "axis", d.unit, {
      x: px0, y: a.y, w: pw, h: unitH, fontSize: TYPE.axis, color: C.faint, valign: "middle",
    });

    // Component names stand over the segments of the first bar; a key row is the fallback when one would not fit.
    let cum = 0;
    const spans = d.components.map((c, j) => {
      const x = px0 + (cum / 100) * pw;
      cum += rows[0].shares[j];
      return { c, x, w: (rows[0].shares[j] / 100) * pw };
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
      "percent-bars",
      h.charts.bar,
      d.components.map((c, j) => ({ name: c, labels: rows.map((r) => r.label), values: rows.map((r) => Math.round(r.shares[j] * 100) / 100) })),
      chartDefaults(box, {
        barDir: "bar",
        barGrouping: "percentStacked",
        barOverlapPct: 100,
        barGapWidthPct: gap,
        catAxisOrientation: "maxMin",
        catAxisLabelFontSize: TYPE.label,
        valAxisHidden: true,
        valAxisMinVal: 0,
        valAxisMaxVal: 1,
        layout: { x: labelW / box.w, y: 0, w: pw / box.w, h: 1 },
        chartColors: colors,
        dataBorder: { pt: 1, color: C.paper },
        showValue: true,
        dataLabelPosition: "ctr",
        dataLabelFontSize: TYPE.label,
        dataLabelFontBold: true,
        dataLabelColor: C.plate,
        dataLabelFormatCode: `[<${hidePct}]"";0"%"`,
        altText: `100% stacked bar chart of ${d.components.join(", ")}`,
      }),
    );

    // Base column: the count as text, and beneath it a thin bar drawn to scale so unequal bases are seen, not only read.
    h.text("base-heading", "axis", baseHead, {
      x: bx, y: headY, w: baseW, h: 0.26, fontSize: TYPE.axis, bold: true, color: C.muted, valign: "bottom",
    });
    rows.forEach((r, i) => {
      const cy = box.y + rowH * (i + 0.5);
      h.text(`base-${i}`, "label", `n = ${fmt(r.n, 0)}`, {
        x: bx, y: cy - 0.2, w: baseW, h: 0.26, fontSize: TYPE.label, color: C.ink, valign: "middle",
      });
      h.shape(`base-bar-${i}`, "data", h.shapes.rect, {
        x: bx, y: cy + 0.1, w: Math.max((r.n / maxN) * baseW, 0.02), h: 0.07,
        fill: { color: MARK.base }, line: { color: MARK.base, width: 0 },
      });
    });
    h.text("basis-note", "axis", `${anyHidden ? `Shares under ${hidePct}% are not labelled. ` : ""}${basis}`, {
      x: px0, y: a.y + a.h - 0.26, w: a.w - labelW, h: 0.26, fontSize: TYPE.axis, color: C.faint, valign: "middle",
    });
  },
};
