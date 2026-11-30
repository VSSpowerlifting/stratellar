// C2 small-multiples — 4–6 mini line charts in a grid on one SHARED value axis.
// One native line chart per panel (each with its own embedded workbook); the
// renderer passes the same axis min/max/major unit to every panel.
import { arr, bool, num, obj, optNum, str, strList } from "../contract";
import { maxItems, minItems, sameLength, uniqueLabels, within } from "../integrity";
import { C, GRID_LINE, MARK, TYPE, chartDefaults, fmt, formatCode, hairline, scale, textWidth } from "../primitives";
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

    // One shared scale, stated once above the grid instead of tick labels repeated on every panel.
    // Every panel draws the same gridlines; the first and last value of each line are printed.
    const ticks: number[] = [];
    for (let v = d.axisMin; v <= d.axisMax + 1e-9; v += d.majorUnit) ticks.push(Math.round(v * 1e6) / 1e6);
    const zeroInside = d.axisMin < 0 && d.axisMax > 0;
    const list = (xs: string[]) => (xs.length <= 2 ? xs.join(" and ") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
    const grid = ticks.length <= 5
      ? `gridlines at ${list(ticks.map((v) => fmt(v, d.dp)))}`
      : `${fmt(d.axisMin, d.dp)} to ${fmt(d.axisMax, d.dp)}, gridlines every ${fmt(d.majorUnit, d.dp)}`;
    const scaleText = `Same scale in every panel: ${grid}${zeroInside ? "; the darker rule is zero" : ""}`;
    const noteH = 0.3;

    const gapX = 0.42;
    const gapY = 0.2;
    const top = a.y + noteH;
    const cellW = (a.w - gapX * (cols - 1)) / cols;
    const cellH = (a.h - noteH - gapY * (rows - 1)) / rows;
    const titleLines = Math.max(...d.panels.map((p) => Math.ceil((textWidth(p.title, TYPE.label, true) * 1.12) / cellW)));
    const titleH = 0.08 + 0.2 * titleLines;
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

    h.text("scale-note", "axis", scaleText, {
      x: a.x, y: a.y, w: a.w, h: 0.24, fontSize: TYPE.axis, color: C.faint, valign: "top",
    });

    d.panels.forEach((p, i) => {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const cx = a.x + c * (cellW + gapX);
      const cy = top + r * (cellH + gapY);
      const lastInColumn = i + cols >= n;
      const col = p.highlight ? MARK.focus : MARK.base;
      const px = cx + inset;
      const py = cy + titleH + 0.04;
      const ph = cellH - titleH - footH - 0.04;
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
          // The baseline (zero, or the axis floor) is a positioned rule, so it sits at zero when the axis spans it.
          catAxisLineShow: false,
          valGridLine: GRID_LINE,
          altText: `Panel ${p.title}, ${d.unit}, shared axis ${d.axisMin} to ${d.axisMax}`,
        }),
      );
      const baseY = zeroInside ? sy(0) : sy(d.axisMin);
      hairline(h, `panel-baseline-${i}`, "axis", cx, baseY - 0.006, cellW, zeroInside ? C.neutralDark : C.borderStrong);

      // First and last value at the ends of the line; the box is filled so a gridline never runs through a figure.
      const x0 = px + slot / 2;
      const x1 = px + pw - slot / 2;
      const v0 = p.values[0];
      const v1 = p.values[nPer - 1];
      const ends: [string, number, number, boolean][] = [["first", x0, v0, false], ["last", x1, v1, true]];
      for (const [tag, x, v, end] of ends) {
        const pt = end ? TYPE.value : TYPE.label;
        const w = textWidth(fmt(v, d.dp), pt, end) * 1.15 + 0.06;
        // A figure near the baseline or the top gridline is lifted (or dropped) clear of the rule.
        // Values below a zero rule move down from it; values above move up. Neither crosses it.
        const ly = sy(v) <= baseY ? Math.max(Math.min(sy(v), baseY - 0.14), py + 0.02) : Math.min(Math.max(sy(v), baseY + 0.14), py + ph - 0.02);
        h.shape(`panel-${tag}-dot-${i}`, "annot", h.shapes.ellipse, {
          x: x - R, y: sy(v) - R, w: 2 * R, h: 2 * R,
          fill: { color: end ? col : C.paper }, line: { color: col, width: end ? 0.5 : 1.25 },
        });
        h.text(`panel-${tag}-${i}`, "label", fmt(v, d.dp), {
          x: end ? x + R + 0.05 : x - R - 0.05 - w, y: ly - 0.1, w, h: 0.2,
          fontSize: pt, bold: end && p.highlight, color: end ? (p.highlight ? MARK.focus : C.ink) : C.muted,
          align: end ? "left" : "right", valign: "middle", fill: { color: C.paper },
        });
      }

      if (lastInColumn) {
        const lw = 1.2;
        h.text(`period-first-${i}`, "axis", d.periods[0], {
          x: Math.max(x0 - lw / 2, cx), y: py + ph + 0.04, w: lw, h: 0.22, fontSize: TYPE.axis, color: C.faint,
          align: x0 - lw / 2 < cx ? "left" : "center", valign: "middle",
        });
        h.text(`period-last-${i}`, "axis", d.periods[nPer - 1], {
          x: Math.min(x1 - lw / 2, cx + cellW - lw), y: py + ph + 0.04, w: lw, h: 0.22, fontSize: TYPE.axis, color: C.faint,
          align: x1 - lw / 2 > cx + cellW - lw ? "right" : "center", valign: "middle",
        });
      }
    });
  },
};
