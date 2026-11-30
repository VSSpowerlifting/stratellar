// C2 small-multiples — 4–6 mini line charts in a grid on one SHARED value axis.
// One native line chart per panel (each with its own embedded workbook); the
// renderer passes the same axis min/max/major unit to every panel.
import { arr, bool, num, obj, optNum, str, strList } from "../contract";
import { maxItems, minItems, sameLength, uniqueLabels, within } from "../integrity";
import { C, GRID_LINE, MARK, TYPE, chartDefaults, fmt, formatCode, scale, textWidth } from "../primitives";
import type { IntegrityIssue, Renderer } from "../types";

export interface SmallMultiplesData {
  unit: string;
  dp: number;
  axisMin: number;
  axisMax: number;
  majorUnit: number;
  periods: string[];
  panels: { title: string; values: number[]; highlight: boolean }[];
}

export const smallMultiples: Renderer<SmallMultiplesData> = {
  id: "small-multiples",
  parse(d) {
    const o = obj(d, "data");
    return {
      unit: str(o.unit, "data.unit"),
      dp: optNum(o.dp, "data.dp") ?? 0,
      axisMin: num(o.axisMin, "data.axisMin"),
      axisMax: num(o.axisMax, "data.axisMax"),
      majorUnit: num(o.majorUnit, "data.majorUnit"),
      periods: strList(o.periods, "data.periods"),
      panels: arr(o.panels, "data.panels").map((x, i) => {
        const r = obj(x, `data.panels[${i}]`);
        return {
          title: str(r.title, `data.panels[${i}].title`),
          values: arr(r.values, `data.panels[${i}].values`).map((v, j) => num(v, `data.panels[${i}].values[${j}]`)),
          highlight: r.highlight === undefined ? false : bool(r.highlight, `data.panels[${i}].highlight`),
        };
      }),
    };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...minItems(d.panels.length, 4, "panels"),
      ...maxItems(d.panels.length, 6, "panels"),
      ...minItems(d.periods.length, 4, "periods"),
      ...uniqueLabels(d.panels.map((p) => p.title), "panel titles"),
      ...uniqueLabels(d.periods, "periods"),
      ...within(d.panels.flatMap((p) => p.values), d.axisMin, d.axisMax, "panel values (shared axis)"),
    ];
    for (const p of d.panels) issues.push(...sameLength(p.values, d.periods, `panel ${p.title}`));
    if (!(d.axisMax > d.axisMin) || !(d.majorUnit > 0)) {
      issues.push({ rule: "axis-range", message: "axisMax must exceed axisMin and majorUnit must be positive" });
    }
    if (d.panels.filter((p) => p.highlight).length > 1) {
      issues.push({ rule: "single-highlight", message: "highlight at most one panel per exhibit" });
    }
    return issues;
  },
  render(h, d) {
    const a = h.area;
    const n = d.panels.length;
    const nPer = d.periods.length;
    // Four panels run in one row on the wide layout and two by two on the split layout.
    const cols = n === 4 ? (a.w > 10 ? 4 : 2) : 3;
    const rows = Math.ceil(n / cols);

    // One shared value axis: tick labels are printed once, beside the first column of each row.
    const ticks: number[] = [];
    for (let v = d.axisMin; v <= d.axisMax + 1e-9; v += d.majorUnit) ticks.push(Math.round(v * 1e6) / 1e6);
    const shownTicks = ticks.length <= 5 ? ticks : [d.axisMin, d.axisMax];
    const axisW = Math.max(...shownTicks.map((v) => textWidth(fmt(v, d.dp), TYPE.axis))) * 1.15 + 0.14;

    const gapX = 0.4;
    const gapY = 0.22;
    const cellW = (a.w - axisW - gapX * (cols - 1)) / cols;
    const cellH = (a.h - gapY * (rows - 1)) / rows;
    const titleLines = Math.max(...d.panels.map((p) => Math.ceil((textWidth(p.title, TYPE.label, true) * 1.12) / cellW)));
    const titleH = 0.1 + 0.2 * titleLines;
    const footH = 0.26;

    // Room at both ends of every line for its first and last value, identical in every panel.
    const need =
      Math.max(
        ...d.panels.flatMap((p) => [
          textWidth(fmt(p.values[0], d.dp), TYPE.label),
          textWidth(fmt(p.values[nPer - 1], d.dp), TYPE.value, true),
        ]),
      ) * 1.15 + 0.16;
    const inset = need <= cellW / nPer / 2 ? 0 : need - (cellW - 2 * need) / (1 - 1 / nPer) / nPer / 2;
    const pw = cellW - 2 * inset;
    const slot = pw / nPer;
    const R = 0.05;

    d.panels.forEach((p, i) => {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const cx = a.x + axisW + c * (cellW + gapX);
      const cy = a.y + r * (cellH + gapY);
      const lastInColumn = i + cols >= n;
      const col = p.highlight ? MARK.focus : MARK.base;
      const px = cx + inset;
      const py = cy + titleH + 0.03;
      const ph = cellH - titleH - footH - 0.03;
      const sy = scale(d.axisMin, d.axisMax, py + ph, py);

      h.text(`panel-title-${i}`, "label", p.title, {
        x: cx, y: cy, w: cellW, h: titleH, fontSize: TYPE.label, bold: true, color: p.highlight ? MARK.focus : C.ink, valign: "top",
      });
      h.chart(
        `panel-${i}`,
        h.charts.line,
        [{ name: p.title, labels: d.periods, values: p.values }],
        chartDefaults({ x: cx, y: py, w: cellW, h: ph }, {
          layout: { x: inset / cellW, y: 0, w: pw / cellW, h: 1 },
          chartColors: [col],
          lineSize: p.highlight ? 2.25 : 1.75,
          lineDataSymbol: "none",
          valAxisMinVal: d.axisMin,
          valAxisMaxVal: d.axisMax,
          valAxisMajorUnit: d.majorUnit,
          valAxisLabelFormatCode: formatCode(d.dp),
          // The shared scale and the period range are printed once as positioned text; native
          // tick labels are off so every panel has the same plot rectangle.
          valAxisLabelPos: "none",
          catAxisLabelPos: "none",
          valGridLine: GRID_LINE,
          altText: `Panel ${p.title}, ${d.unit}, shared axis ${d.axisMin} to ${d.axisMax}`,
        }),
      );

      if (c === 0) {
        shownTicks.forEach((v, k) => {
          h.text(`axis-${r}-${k}`, "axis", fmt(v, d.dp), {
            x: a.x, y: sy(v) - 0.12, w: axisW - 0.1, h: 0.24, fontSize: TYPE.axis, color: C.faint, align: "right", valign: "middle",
          });
        });
      }

      // First and last value at the ends of the line; the box is filled so a gridline never runs through a figure.
      const x0 = px + slot / 2;
      const x1 = px + pw - slot / 2;
      const v0 = p.values[0];
      const v1 = p.values[nPer - 1];
      const ends: [string, number, number, boolean][] = [["first", x0, v0, false], ["last", x1, v1, true]];
      for (const [tag, x, v, end] of ends) {
        const pt = end ? TYPE.value : TYPE.label;
        const w = textWidth(fmt(v, d.dp), pt, end) * 1.15 + 0.06;
        h.shape(`panel-${tag}-dot-${i}`, "annot", h.shapes.ellipse, {
          x: x - R, y: sy(v) - R, w: 2 * R, h: 2 * R,
          fill: { color: end ? col : C.paper }, line: { color: col, width: end ? 0.5 : 1.25 },
        });
        h.text(`panel-${tag}-${i}`, "label", fmt(v, d.dp), {
          x: end ? x + R + 0.05 : x - R - 0.05 - w, y: sy(v) - 0.12, w, h: 0.24,
          fontSize: pt, bold: end && p.highlight, color: end ? (p.highlight ? MARK.focus : C.ink) : C.muted,
          align: end ? "left" : "right", valign: "middle", fill: { color: C.paper },
        });
      }

      if (lastInColumn) {
        const lw = 1.2;
        h.text(`period-first-${i}`, "axis", d.periods[0], {
          x: Math.max(x0 - lw / 2, cx - 0.1), y: py + ph + 0.04, w: lw, h: 0.22, fontSize: TYPE.axis, color: C.faint,
          align: x0 - lw / 2 < cx - 0.1 ? "left" : "center", valign: "middle",
        });
        h.text(`period-last-${i}`, "axis", d.periods[nPer - 1], {
          x: Math.min(x1 - lw / 2, cx + cellW + 0.1 - lw), y: py + ph + 0.04, w: lw, h: 0.22, fontSize: TYPE.axis, color: C.faint,
          align: x1 - lw / 2 > cx + cellW + 0.1 - lw ? "right" : "center", valign: "middle",
        });
      }
    });
  },
};
