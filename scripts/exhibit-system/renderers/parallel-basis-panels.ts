// E3 parallel-basis-panels — side-by-side panels for figures that sit on
// non-comparable bases. Each panel is its own native bar chart with its own
// zero-based axis and unit label; nothing is shared or totalled across panels.
import { arr, num, obj, optNum, optStr, str } from "../contract";
import { maxItems, minItems, nonNegative, uniqueLabels } from "../integrity";
import { C, chartDefaults, fmt, formatCode, hairline, MARK, textWidth, TYPE } from "../primitives";
import type { IntegrityIssue, Renderer } from "../types";

export interface BasisPanel {
  basis: string;
  unit: string;
  dp: number;
  items: { label: string; value: number }[];
}

export interface ParallelBasisData {
  panels: BasisPanel[];
  /** Label of the single highlighted item, repeated across panels (optional). */
  accent?: string;
}

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

export const parallelBasisPanels: Renderer<ParallelBasisData> = {
  id: "parallel-basis-panels",
  parse(d) {
    const o = obj(d, "data");
    return {
      accent: optStr(o.accent, "data.accent"),
      panels: arr(o.panels, "data.panels").map((p, i) => {
        const r = obj(p, `data.panels[${i}]`);
        return {
          basis: str(r.basis, `data.panels[${i}].basis`),
          unit: str(r.unit, `data.panels[${i}].unit`),
          dp: optNum(r.dp, `data.panels[${i}].dp`) ?? 0,
          items: arr(r.items, `data.panels[${i}].items`).map((x, j) => {
            const it = obj(x, `data.panels[${i}].items[${j}]`);
            return { label: str(it.label, `data.panels[${i}].items[${j}].label`), value: num(it.value, `data.panels[${i}].items[${j}].value`) };
          }),
        };
      }),
    };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...minItems(d.panels.length, 2, "panels"),
      ...maxItems(d.panels.length, 3, "panels"),
      ...uniqueLabels(d.panels.map((p) => norm(p.basis)), "panel bases"),
    ];
    // Same basis in two panels means they are one chart, not parallel bases.
    const seen = new Set<string>();
    for (const p of d.panels) {
      const k = norm(p.basis);
      if (seen.has(k)) {
        issues.push({ rule: "distinct-bases", message: `panels share the basis "${p.basis}"; they belong in one chart` });
      }
      seen.add(k);
    }
    for (const p of d.panels) {
      issues.push(
        ...minItems(p.items.length, 3, `bars in panel "${p.basis}"`),
        ...maxItems(p.items.length, 6, `bars in panel "${p.basis}"`),
        ...uniqueLabels(p.items.map((i) => i.label)),
        ...nonNegative(p.items.map((i) => i.value)),
      );
    }
    if (d.accent !== undefined) {
      for (const p of d.panels) {
        if (!p.items.some((i) => i.label === d.accent)) {
          issues.push({ rule: "single-highlight", message: `accent "${d.accent}" is absent from panel "${p.basis}"` });
        }
      }
    }
    return issues;
  },
  render(h, d) {
    const a = h.area;
    const n = d.panels.length;
    // Three or more panels close up the gutter so each keeps room for its bars.
    const gap = n >= 3 ? 0.42 : 0.56;
    const pw = (a.w - gap * (n - 1)) / n;
    const headH = 0.68;
    const rankW = 0.24;
    const rows = Math.max(...d.panels.map((p) => p.items.length));
    const rowH = Math.min(0.66, (a.h - headH) / rows);
    // Dense panels (rows under half an inch) set names at 11 pt.
    const pt = rowH < 0.5 ? TYPE.axis : TYPE.label;
    const spacing = 0.9;
    const lineH = (pt / 72) * 1.2 * spacing;
    // Lines a row can hold; a name may use the row's share of the bar gap but never reach the next name.
    const cap = Math.max(2, Math.floor((rowH + 0.03) / lineH));
    const names = d.panels.flatMap((p) => p.items.map((it) => ({ label: it.label, bold: it.label === d.accent })));
    const linesAt = (w: number) => Math.max(...names.map((x) => wrapCount(x.label, w, pt, x.bold)));
    // One label column for every panel: as narrow as the longest name allows on one line, widened
    // (up to 56% of the panel) until every name fits the row's line capacity.
    const oneLine = Math.max(...names.map((x) => textWidth(x.label, pt, x.bold))) + 0.12;
    let labW = Math.min(pw * 0.42, oneLine);
    while (labW < pw * 0.56 && linesAt(labW - 0.12) > cap) labW += 0.05;

    d.panels.forEach((p, i) => {
      const x = a.x + i * (pw + gap);
      // Panel head: basis, its own unit, then one rule. Whitespace separates the panels.
      h.text(`panel-basis-${i}`, "label", p.basis, {
        x, y: a.y, w: pw, h: 0.3, fontSize: TYPE.value, bold: true, color: C.ink, valign: "middle",
      });
      h.text(`panel-unit-${i}`, "axis", p.unit, {
        x, y: a.y + 0.3, w: pw, h: 0.26, fontSize: TYPE.axis, color: C.faint, valign: "middle",
      });
      hairline(h, `panel-rule-${i}`, "axis", x, a.y + 0.62, pw, C.neutralDark);

      const plotX = x + rankW + labW;
      const plotW = pw - rankW - labW;
      const top = Math.max(...p.items.map((it) => it.value), 1e-9);
      // Axis maximum leaves room for the widest value label beyond the longest bar.
      const room = textWidth(fmt(top, p.dp), TYPE.value) + 0.2;
      const max = (top * plotW) / Math.max(plotW - room, plotW * 0.4);
      const chartH = rowH * p.items.length;
      const chartY = a.y + headH;
      h.chart(
        `panel-chart-${i}`,
        h.charts.bar,
        [{ name: `${p.basis} (${p.unit})`, labels: p.items.map((it) => it.label), values: p.items.map((it) => it.value) }],
        chartDefaults({ x: plotX, y: chartY, w: plotW, h: chartH }, {
          barDir: "bar",
          catAxisOrientation: "maxMin",
          catAxisLabelPos: "none",
          valAxisHidden: true,
          valAxisMinVal: 0,
          valAxisMaxVal: max,
          barGapWidthPct: 64,
          layout: { x: 0, y: 0, w: 1, h: 1 },
          chartColors: p.items.map((it) => (it.label === d.accent ? MARK.focus : MARK.base)),
          showValue: true,
          dataLabelPosition: "outEnd",
          dataLabelFontSize: TYPE.value,
          dataLabelFormatCode: formatCode(p.dp),
          altText: `Bar chart, ${p.basis}, ${p.unit}`,
        }),
      );
      // Rank within the panel (ties share a rank) and the subject name; the focus subject is bold malachite in every panel.
      p.items.forEach((it, j) => {
        const focus = it.label === d.accent;
        const rank = 1 + p.items.filter((o) => o.value > it.value).length;
        const y = chartY + j * rowH;
        h.text(`panel-${i}-rank-${j}`, "axis", String(rank), {
          x, y, w: rankW, h: rowH, fontSize: TYPE.axis, bold: focus, color: focus ? MARK.focus : C.faint, valign: "middle",
        });
        h.text(`panel-${i}-item-${j}`, "label", it.label, {
          x: x + rankW, y, w: labW - 0.12, h: rowH, fontSize: pt, bold: focus, color: focus ? MARK.focus : C.ink, valign: "middle",
          lineSpacingMultiple: spacing,
        });
      });
    });
  },
};

/** Greedy word-wrap estimate: how many lines `text` takes at `pt` in a box `w` inches wide. */
function wrapCount(text: string, w: number, pt: number, bold: boolean): number {
  let lines = 1;
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && textWidth(next, pt, bold) > w) {
      lines += 1;
      line = word;
    } else line = next;
  }
  return lines;
}
