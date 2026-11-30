// D2 percent-stacked — composition of each row as shares of 100%, with the base
// (n) of each row shown so unequal bases are visible. Native 100% stacked bar
// chart (data-bound shares). Row bases are positioned text, not data-bound.
import { arr, num, obj, oneOf, optNum, optStr, str } from "../contract";
import { maxItems, minItems, nonNegative, sameLength, sumsTo, uniqueLabels } from "../integrity";
import { C, MARK, TYPE, chartDefaults, fmt, legendItem, textWidth, vline } from "../primitives";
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

/** Non-focus segment fills, graphite to faint (publication tokens); each holds a plate label at 5.6:1 or more. */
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

    // Columns: row labels (wrapping past a cap), the 100% bars, then each row's base as a figure over a bar drawn to scale.
    const labelNatural = Math.max(...rows.map((r) => textWidth(r.label, TYPE.label))) * 1.12 + 0.16;
    const labelW = Math.min(Math.max(labelNatural, 0.9), a.w * 0.28);
    const labelLines = Math.max(...rows.map((r) => Math.ceil((textWidth(r.label, TYPE.label) * 1.12) / (labelW - 0.16))));
    const baseHead = `Base (${d.baseLabel})`;
    const maxN = Math.max(...rows.map((r) => r.n)) || 1;
    const baseTextW = Math.max(textWidth(baseHead, TYPE.axis, true), ...rows.map((r) => textWidth(`n = ${fmt(r.n, 0)}`, TYPE.label))) * 1.14 + 0.06;
    const baseW = Math.max(baseTextW, 1.1);
    const baseGap = 0.3;
    const px0 = a.x + labelW;
    const pw = a.w - labelW - baseGap - baseW;
    const bx = px0 + pw + baseGap;
    const xv = (v: number) => px0 + (v / 100) * pw;

    const hidePct = Math.max(5, Math.ceil(((textWidth("100%", TYPE.label, true) + 0.1) / pw) * 100));
    const anyHidden = rows.some((r) => r.shares.some((v) => v > 0 && v < hidePct));
    const basis =
      d.input === "counts"
        ? `Shares derived from raw counts; n is the sum of each row's counts.`
        : `Bases differ: each row is its own ${d.baseLabel} total, not a share of one population.`;
    const note = `${anyHidden ? `Shares under ${hidePct}% are not labelled. ` : ""}${basis}`;
    const noteLines = Math.ceil((textWidth(note, TYPE.axis) * 1.1) / (a.w - labelW));

    // Component key: names centred over the segments of the first bar; a wrapping row of keys when one would not fit.
    let cum = 0;
    const spans = d.components.map((c, j) => {
      const x = xv(cum);
      cum += rows[0].shares[j];
      return { c, j, x, w: xv(cum) - x };
    });
    const direct = spans.every((sp) => textWidth(sp.c, TYPE.axis, sp.c === d.accent) * 1.12 + 0.08 <= sp.w);
    const keyW = (c: string) => 0.26 + textWidth(c, TYPE.dense) * 1.12 + 0.34;
    const keyRows: { c: string; j: number; x: number }[][] = [[]];
    if (!direct) {
      let lx = px0;
      d.components.forEach((c, j) => {
        if (lx > px0 && lx + keyW(c) > px0 + pw) {
          keyRows.push([]);
          lx = px0;
        }
        keyRows[keyRows.length - 1].push({ c, j, x: lx });
        lx += keyW(c);
      });
    }

    const unitH = 0.26;
    const headH = direct ? 0.26 : 0.26 * keyRows.length;
    const noteH = 0.06 + 0.22 * noteLines;
    const headTop = a.y + unitH + 0.04;
    const barsTop = headTop + headH + 0.06;
    const bottom = a.y + a.h - noteH;
    // Gap about 60% of bar width; the chart box is lifted so the first bar's top edge sits under the key.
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
      "percent-bars",
      h.charts.bar,
      d.components.map((c, j) => ({ name: c, labels: rows.map((r) => r.label), values: rows.map((r) => Math.round(r.shares[j] * 100) / 100) })),
      chartDefaults(box, {
        barDir: "bar",
        barGrouping: "percentStacked",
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
    const barT = rowH / (1 + gap / 100);
    vline(h, "baseline", "axis", px0 - 0.006, barY(0) - barT / 2, barY(n - 1) - barY(0) + barT, C.borderStrong);

    // Everything below is drawn after the chart: the chart area is opaque and would cover it otherwise.
    h.text("unit", "axis", d.unit, {
      x: px0, y: a.y, w: pw, h: unitH, fontSize: TYPE.axis, color: C.faint, valign: "middle",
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

    // Base column: the count as text, and beneath it a thin bar drawn to scale so unequal bases are seen, not only read.
    h.text("base-heading", "axis", baseHead, {
      x: bx, y: headTop + headH - 0.26, w: baseW, h: 0.26, fontSize: TYPE.axis, bold: true, color: C.muted, valign: "bottom",
    });
    const lh = 0.06 + 0.19 * labelLines;
    rows.forEach((r, i) => {
      const cy = barY(i);
      h.text(`row-label-${i}`, "label", r.label, {
        x: a.x, y: cy - lh / 2, w: labelW - 0.14, h: lh, fontSize: TYPE.label, color: C.ink, align: "right", valign: "middle",
      });
      h.text(`base-${i}`, "label", `n = ${fmt(r.n, 0)}`, {
        x: bx, y: cy - 0.2, w: baseW, h: 0.26, fontSize: TYPE.label, color: C.ink, valign: "middle",
      });
      h.shape(`base-bar-${i}`, "data", h.shapes.rect, {
        x: bx, y: cy + 0.1, w: Math.max((r.n / maxN) * baseW, 0.02), h: 0.07,
        fill: { color: MARK.base }, line: { color: MARK.base, width: 0 },
      });
    });
    h.text("basis-note", "axis", note, {
      x: px0, y: a.y + a.h - noteH + 0.04, w: a.w - labelW, h: noteH - 0.04, fontSize: TYPE.axis, color: C.faint, valign: "top",
    });
  },
};
