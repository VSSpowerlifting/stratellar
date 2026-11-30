// E2 sources-and-uses — two stacked columns that must total the same amount.
// Native stacked column chart; each component is its own series so the
// workbook carries every figure. Labels are native text beside the columns.
import { arr, num, obj, optNum, str } from "../contract";
import { maxItems, nonNegative, totalsMatch, uniqueLabels } from "../integrity";
import { contrastRatio } from "../../publication/tokens";
import { C, chartDefaults, fmt, hairline, MARK, textWidth, TYPE } from "../primitives";
import type { RenderHelpers } from "../types";
import type { Renderer } from "../types";

interface Component { label: string; value: number }
export interface SourcesUsesData {
  unit: string;
  dp: number;
  sources: Component[];
  uses: Component[];
}

const components = (x: unknown, path: string): Component[] =>
  arr(x, path).map((v, i) => {
    const r = obj(v, `${path}[${i}]`);
    return { label: str(r.label, `${path}[${i}].label`), value: num(r.value, `${path}[${i}].value`) };
  });

/**
 * Graphite steps, darkest at the base of each column. The fixture names no focus, so both
 * columns use base and context greys only; side is carried by position and the column heads.
 */
function tones(n: number): string[] {
  if (n <= 1) return [C.neutralDark];
  if (n === 2) return [C.neutralDark, MARK.context];
  if (n === 3) return [C.neutralDark, MARK.base, MARK.context];
  // Dark and light steps alternate so neighbouring segments stay at least 1.9:1 apart.
  return [C.ink, MARK.base, C.neutralDark, MARK.context];
}

/** Estimated line count of `text` at `pt` wrapped to `w` inches (greedy by word). */
function wrapLines(text: string, pt: number, w: number, bold = false): number {
  let lines = 1;
  let cur = 0;
  const space = textWidth(" ", pt, bold);
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const ww = textWidth(word, pt, bold) * 1.08;
    if (cur > 0 && cur + space + ww > w) {
      lines += 1;
      cur = 0;
    }
    if (ww > w) {
      lines += Math.ceil(ww / w) - 1;
      cur = ww % w;
    } else {
      cur += (cur > 0 ? space : 0) + ww;
    }
  }
  return lines;
}

/** Push label boxes apart so none overlap, keeping them inside [top, bottom] and in their given order (top to bottom). */
function relax(centres: number[], heights: number[], top: number, bottom: number): number[] {
  const y = centres.map((c, i) => c - heights[i] / 2);
  const gap = 0.05;
  for (let i = 0; i < y.length; i++) {
    const min = i === 0 ? top : y[i - 1] + heights[i - 1] + gap;
    if (y[i] < min) y[i] = min;
  }
  for (let i = y.length - 1; i >= 0; i--) {
    const max = i === y.length - 1 ? bottom - heights[i] : y[i + 1] - heights[i] - gap;
    if (y[i] > max) y[i] = max;
  }
  return y;
}

export const sourcesAndUses: Renderer<SourcesUsesData> = {
  id: "sources-and-uses",
  parse(d) {
    const o = obj(d, "data");
    return {
      unit: str(o.unit, "data.unit"),
      dp: optNum(o.dp, "data.dp") ?? 0,
      sources: components(o.sources, "data.sources"),
      uses: components(o.uses, "data.uses"),
    };
  },
  check(d) {
    const s = d.sources.reduce((a, c) => a + c.value, 0);
    const u = d.uses.reduce((a, c) => a + c.value, 0);
    return [
      ...nonNegative([...d.sources, ...d.uses].map((c) => c.value)),
      ...totalsMatch(s, u, "sources total vs uses total"),
      ...maxItems(d.sources.length, 4, "source components"),
      ...maxItems(d.uses.length, 4, "use components"),
      ...uniqueLabels(d.sources.map((c) => c.label), "source labels"),
      ...uniqueLabels(d.uses.map((c) => c.label), "use labels"),
    ];
  },
  render(h, d) {
    const a = h.area;
    const total = d.sources.reduce((acc, c) => acc + c.value, 0);
    const share = (v: number) => shareText(v, total);

    // Composition: label column | Sources | gap | Uses | label column. The two columns are the
    // exhibit, so they take the width: label columns are sized from the longest component name
    // (long names wrap), the gap stays well under a bar width so the pair reads as one identity,
    // and the bars take everything else.
    const LEAD = 0.2; // bar edge to label
    const MID = 0.84; // gap between the two columns
    const longest = Math.max(...[...d.sources, ...d.uses].map((c) => textWidth(c.label, TYPE.label)));
    const labW = Math.min(2.3, Math.max(1.45, longest * 1.04 + 0.1));
    const bw = Math.min(2.5, (a.w - 2 * labW - 2 * LEAD - MID) / 2);
    const used = 2 * labW + 2 * LEAD + 2 * bw + MID;
    const x0 = a.x + (a.w - used) / 2;
    const barL = [x0 + labW + LEAD, x0 + labW + LEAD + bw + MID];
    // The chart box spans both columns; the category gap equals MID so the bars land on barL.
    const cw = bw + MID;
    const chartX = barL[0] - MID / 2;
    const headH = 0.42;
    const footH = 0.5;
    const plotTop = a.y + headH;
    const plotBottom = a.y + a.h - footH;
    const plotH = plotBottom - plotTop;
    const ky = total > 0 ? plotH / total : 0;

    const cats = ["Sources", "Uses"];
    const sTones = tones(d.sources.length);
    const uTones = tones(d.uses.length);
    const series = [
      ...d.sources.map((c) => ({ name: `Source: ${c.label}`, labels: cats, values: [c.value, 0] })),
      ...d.uses.map((c) => ({ name: `Use: ${c.label}`, labels: cats, values: [0, c.value] })),
    ];
    h.chart(
      "sources-uses",
      h.charts.bar,
      series,
      chartDefaults({ x: chartX, y: plotTop, w: 2 * cw, h: plotH }, {
        barDir: "col",
        barGrouping: "stacked",
        barOverlapPct: 100,
        barGapWidthPct: (MID / bw) * 100,
        valAxisHidden: true,
        valAxisMinVal: 0,
        valAxisMaxVal: total > 0 ? total : 1,
        catAxisLabelPos: "none",
        catAxisLineShow: false,
        layout: { x: 0, y: 0, w: 1, h: 1 },
        chartColors: [...sTones, ...uTones],
        dataBorder: { pt: 1, color: C.paper },
        altText: `Sources and uses, ${d.unit}`,
      }),
    );

    // Column heads stand on the columns; the baseline and the level rule tie the two equal totals together.
    cats.forEach((c, i) => {
      h.text(`column-head-${i}`, "label", c, {
        x: barL[i], y: a.y, w: bw, h: headH - 0.1, fontSize: TYPE.value, bold: true, color: C.ink, align: "center", valign: "bottom",
      });
    });
    hairline(h, "baseline", "axis", barL[0] - 0.1, plotBottom - 0.006, barL[1] + bw - barL[0] + 0.2, C.borderStrong);
    hairline(h, "level-rule", "axis", barL[0] + bw, plotTop - 0.006, MID, C.borderStrong);

    // Shares sit inside the segments that can hold them (plate on the dark steps, graphite on the light);
    // a segment too short for its share carries it in the outside label instead.
    const inside = (list: Component[], key: "source" | "use", x: number, palette: string[]): boolean[] =>
      list.map((c, i) => {
        const segH = c.value * ky;
        if (segH < 0.3) return false;
        const below = list.slice(0, i).reduce((s, v) => s + v.value, 0);
        const fill = palette[i];
        const color = contrastRatio(C.plate, fill) >= contrastRatio(C.ink, fill) ? C.plate : C.ink;
        h.text(`${key}-share-${i}`, "label", share(c.value), {
          x, y: plotBottom - (below + c.value) * ky, w: bw, h: segH, fontSize: TYPE.value, bold: true, color,
          align: "center", valign: "middle",
        });
        return true;
      });
    const sIn = inside(d.sources, "source", barL[0], sTones);
    const uIn = inside(d.uses, "use", barL[1], uTones);

    sideLabels(h, d.sources, sIn, "source", x0, labW, "right", barL[0], plotTop, plotBottom, ky, d.dp, share);
    sideLabels(h, d.uses, uIn, "use", barL[1] + bw + LEAD, labW, "left", barL[1] + bw, plotTop, plotBottom, ky, d.dp, share);

    h.text("total", "label", [
      { text: `Total ${fmt(total, d.dp)} on each side`, options: { bold: true, color: C.ink, fontSize: TYPE.value } },
      { text: `  ${d.unit}`, options: { color: C.muted, fontSize: TYPE.axis } },
    ], {
      x: barL[0] - 0.5, y: plotBottom + 0.12, w: barL[1] + bw - barL[0] + 1, h: 0.3, align: "center", valign: "middle",
    });
  },
};

/** Share of the total: whole percent, one decimal under 1%, never a bare 0% for a non-zero component. */
function shareText(v: number, total: number): string {
  if (!(total > 0)) return "";
  const p = (v / total) * 100;
  if (p > 0 && p < 0.05) return "<0.1%";
  return p > 0 && p < 1 ? `${fmt(p, 1)}%` : `${fmt(p, 0)}%`;
}

/** Component labels beside one column: name, then value (and share when the segment could not hold it), with a leader where a label had to move. */
function sideLabels(
  h: RenderHelpers,
  list: Component[],
  shareInside: boolean[],
  key: "source" | "use",
  x: number,
  w: number,
  align: "left" | "right",
  edge: number,
  plotTop: number,
  plotBottom: number,
  ky: number,
  dp: number,
  share: (v: number) => string,
): void {
  // Stack order is bottom to top; lay labels out top to bottom so the relaxation keeps that order.
  const rows = list
    .map((c, i) => {
      const below = list.slice(0, i).reduce((s, v) => s + v.value, 0);
      const lines = wrapLines(c.label, TYPE.label, w - 0.04);
      return { c, i, mid: plotBottom - (below + c.value / 2) * ky, hh: lines * 0.2 + 0.27 };
    })
    .reverse();
  const ys = relax(rows.map((r) => r.mid), rows.map((r) => r.hh), plotTop - 0.08, plotBottom + 0.04);
  rows.forEach((r, j) => {
    const cy = ys[j] + r.hh / 2;
    h.text(`${key}-label-${r.i}`, "label", [
      { text: r.c.label, options: { fontSize: TYPE.label, color: C.ink, breakLine: true } },
      { text: fmt(r.c.value, dp), options: { fontSize: TYPE.value, bold: true, color: C.ink } },
      ...(shareInside[r.i] ? [] : [{ text: `  ${share(r.c.value)}`, options: { fontSize: TYPE.axis, color: C.muted } }]),
    ], { x, y: ys[j], w, h: r.hh, align, valign: "middle", lineSpacingMultiple: 1.02 });
    // Leader from the segment edge to its label, drawn only when the label was displaced.
    if (Math.abs(cy - r.mid) > 0.05) {
      const x0 = align === "right" ? x + w + 0.03 : edge + 0.03;
      const x1 = align === "right" ? edge - 0.03 : x - 0.03;
      const up = align === "right" ? cy > r.mid : cy < r.mid;
      h.line(`${key}-leader-${r.i}`, "axis", {
        x: Math.min(x0, x1), y: Math.min(cy, r.mid), w: Math.abs(x1 - x0), h: Math.abs(cy - r.mid),
        flipV: up, line: { color: C.borderStrong, width: 0.5 },
      });
    }
  });
}
