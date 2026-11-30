// A4 range-interval — per item a stated low–high range plus a point estimate.
// Native shapes on a zero-based computed scale; values are NOT data-bound.
import { arr, bool, num, obj, optNum, str } from "../contract";
import { maxItems, minItems, nonNegative, ordered, uniqueLabels } from "../integrity";
import { C, MARK, TYPE, fmt, hairline, legendItem, niceMax, scale, textWidth, vline } from "../primitives";
import type { IntegrityIssue, Renderer } from "../types";

export interface RangeIntervalData {
  unit: string;
  dp: number;
  axisMax?: number;
  items: { label: string; low: number; point: number; high: number; highlight: boolean }[];
}

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

export const rangeInterval: Renderer<RangeIntervalData> = {
  id: "range-interval",
  parse(d) {
    const o = obj(d, "data");
    return {
      unit: str(o.unit, "data.unit"),
      dp: optNum(o.dp, "data.dp") ?? 0,
      axisMax: optNum(o.axisMax, "data.axisMax"),
      items: arr(o.items, "data.items").map((x, i) => {
        const r = obj(x, `data.items[${i}]`);
        return {
          label: str(r.label, `data.items[${i}].label`),
          low: num(r.low, `data.items[${i}].low`),
          point: num(r.point, `data.items[${i}].point`),
          high: num(r.high, `data.items[${i}].high`),
          highlight: r.highlight === undefined ? false : bool(r.highlight, `data.items[${i}].highlight`),
        };
      }),
    };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...nonNegative(d.items.flatMap((i) => [i.low, i.point, i.high])),
      ...minItems(d.items.length, 3, "ranges"),
      ...maxItems(d.items.length, 8, "ranges"),
      ...uniqueLabels(d.items.map((i) => i.label)),
    ];
    for (const i of d.items) issues.push(...ordered(i.low, i.point, i.high, i.label));
    if (d.axisMax !== undefined && Math.max(...d.items.map((i) => i.high)) > d.axisMax) {
      issues.push({ rule: "bounded-values", message: `axisMax ${d.axisMax} is below the largest high value` });
    }
    if (d.items.filter((i) => i.highlight).length > 1) {
      issues.push({ rule: "single-highlight", message: "highlight at most one result per chart" });
    }
    return issues;
  },
  render(h, d) {
    const a = h.area;
    const items = [...d.items].sort((p, q) => q.point - p.point);
    const n = items.length;
    const widths = items.map((it) => it.high - it.low);
    const widthHead = "High − low";
    const colW = (head: string, vals: number[]) =>
      Math.max(textWidth(head, TYPE.axis), ...vals.map((v) => textWidth(fmt(v, d.dp), TYPE.value, true))) * 1.15 + 0.1;

    // Rows: key and column heads on top, tick labels and the unit beneath.
    const headH = 0.38;
    const footH = 0.6;
    const top = a.y + headH;
    const rowH = Math.min((a.y + a.h - footH - top) / n, 0.8);
    const bottom = top + rowH * n;
    const barH = 0.1;
    const dot = rowH >= 0.4 ? 0.24 : 0.2;
    const labelPt = rowH >= 0.4 ? TYPE.label : TYPE.axis;

    // Two compositions. Direct: the stated bounds sit beside their caps and the point estimate moves
    // to a figure column, so no figure stacks above a mark. Very shallow rows (a wide slide holding
    // eight ranges) move the bounds to columns too, where they cannot collide.
    const direct = rowH >= 0.34;
    const max = d.axisMax ?? niceMax(Math.max(...items.map((i) => i.high)) * 1.05);
    const numW = (v: number) => textWidth(fmt(v, d.dp), TYPE.axis) * 1.15;
    const cols = direct
      ? ([["point", "Point", items.map((i) => i.point)]] as const)
      : ([["low", "Low", items.map((i) => i.low)], ["point", "Point", items.map((i) => i.point)], ["high", "High", items.map((i) => i.high)]] as const);
    const colGap = 0.24;
    const colWs = cols.map(([, head, vals]) => colW(head, [...vals]));
    let widthColW = colW(widthHead, widths);
    const colsW = () => colWs.reduce((w, c) => w + c + colGap, 0) + (widthColW > 0 ? widthColW : -colGap);

    // Label column: sized from the longest name, wrapping inside a capped width.
    const longest = Math.max(...items.map((it) => textWidth(it.label, labelPt, it.highlight)));
    // Rows deep enough for two lines let long names wrap in a narrower column, leaving the plot its width.
    const twoLines = rowH >= (2 * labelPt * 1.12) / 72 + 0.03;
    let labelW = clamp(longest * 1.05 + 0.3, 1.2, a.w * (twoLines ? 0.3 : 0.42));
    // Room past the plot only for a high figure that would otherwise run past the axis end.
    const plotGuess = a.x + a.w - colsW() - 0.3 - (a.x + labelW) - 0.4;
    const endRoom = direct
      ? Math.max(0.1, ...items.map((it) => numW(it.high) + 0.14 - (1 - it.high / max) * plotGuess))
      : 0.2;
    // The plot keeps at least a third of the area: the label column narrows first (names wrap), and the
    // derived width column goes before the plot is squeezed out by columns of long figures.
    const minPlot = a.w * 0.34;
    const plotSpan = () => a.x + a.w - colsW() - 0.3 - endRoom - (a.x + labelW);
    if (plotSpan() < minPlot) labelW = Math.max(Math.min(labelW, a.w * 0.26), labelW - (minPlot - plotSpan()));
    if (plotSpan() < minPlot && !direct) widthColW = 0;
    const showWidth = widthColW > 0;
    const xFig = a.x + a.w - colsW(); // left edge of the figure columns
    const x1 = xFig - 0.3 - endRoom;

    // Direct bounds need room left of each low cap; a low bound at or near zero shifts the zero rule
    // right (into the label gutter) rather than letting its figure collide with the rule.
    let x0 = a.x + labelW;
    if (direct) {
      for (let pass = 0; pass < 8; pass++) {
        const sxTry = scale(0, max, x0, x1);
        // Measured from the label column's edge: the figure may use the gutter left of the zero rule.
        const need = Math.max(0, ...items.map((it) => numW(it.low) + 0.1 - (Math.min(sxTry(it.low), sxTry(it.point) - dot / 2) - (a.x + labelW))));
        if (need < 0.005) break;
        x0 += need;
      }
    }
    const sx = scale(0, max, x0, x1);

    // Key: on the plot origin above the marks.
    const keyY = direct ? a.y : bottom + 0.32;
    const keyX = direct ? a.x + labelW : xFig - 3.3;
    const lx = legendItem(h, "legend-range", keyX, keyY, "Stated range", { fill: MARK.context, kind: "box", line: MARK.context });
    // The point key matches the mark: a small diamond, drawn here because legendItem has no diamond kind.
    h.shape("legend-point-key", "legend", h.shapes.diamond, {
      x: lx + 0.03, y: keyY + 0.13 - 0.075, w: 0.15, h: 0.15, fill: { color: MARK.base }, line: { color: MARK.base, width: 0 },
    });
    h.text("legend-point-label", "legend", "Point estimate", {
      x: lx + 0.26, y: keyY, w: 1.6, h: 0.26, fontSize: TYPE.dense, color: C.muted, valign: "middle",
    });

    // Figure columns: a small table to the right of the plot, heads on a rule, hairline per row.
    const colX: number[] = [];
    cols.forEach(([tag, head], c) => {
      colX.push(xFig + colWs.slice(0, c).reduce((w, v) => w + v + colGap, 0));
      h.text(`${tag}-head`, "axis", head, {
        x: colX[c] - 0.15, y: top - 0.3, w: colWs[c] + 0.15, h: 0.26, fontSize: TYPE.axis, bold: true, color: C.muted, align: "right", valign: "bottom", margin: 0,
      });
    });
    const xWidth = a.x + a.w - widthColW;
    if (showWidth) h.text("width-head", "axis", widthHead, {
      x: xWidth - 0.3, y: top - 0.3, w: widthColW + 0.3, h: 0.26, fontSize: TYPE.axis, bold: true, color: C.muted, align: "right", valign: "bottom", margin: 0,
    });
    hairline(h, "figures-head-rule", "axis", xFig - 0.06, top - 0.02, a.x + a.w - xFig + 0.06, C.neutralDark);

    // Scale: zero rule plus hairline guides. Guides stay because the reader checks overlap between rows.
    const step = max / 5;
    const tickDp = Number.isInteger(step) ? 0 : Math.max(d.dp, 1);
    // Tick labels thin out before they touch on a narrow plot.
    const tickNeed = textWidth(fmt(max, tickDp), TYPE.axis) * 1.15 + 0.12;
    const tickEvery = tickNeed <= (x1 - x0) / 5 ? 1 : tickNeed <= (2 * (x1 - x0)) / 5 ? 2 : 5;
    for (let k = 0; k <= 5; k++) {
      const v = step * k;
      vline(h, k === 0 ? "baseline-zero" : `grid-${k}`, "axis", sx(v) - 0.006, top, bottom - top, k === 0 ? C.borderStrong : MARK.grid);
      if (k % tickEvery !== 0) continue;
      h.text(`axis-tick-${k}`, "axis", fmt(v, tickDp), {
        x: sx(v) - 0.5, y: bottom + 0.06, w: 1.0, h: 0.24, fontSize: TYPE.axis, color: C.faint, align: "center", valign: "middle",
      });
    }
    h.text("unit", "axis", d.unit, {
      x: a.x + labelW, y: bottom + 0.32, w: (direct ? a.x + a.w : keyX - 0.2) - (a.x + labelW), h: 0.26, fontSize: TYPE.axis, color: C.faint, valign: "middle",
    });

    items.forEach((it, i) => {
      const cy = top + rowH * (i + 0.5);
      const focus = it.highlight;
      const ink = focus ? MARK.focus : C.ink;
      h.text(`row-label-${i}`, "label", it.label, {
        x: a.x, y: cy - rowH / 2, w: labelW - 0.2, h: rowH, fontSize: labelPt, bold: focus, color: C.ink, valign: "middle", margin: 0, lineSpacingMultiple: 0.92,
      });
      const xa = sx(it.low);
      const xb = sx(it.high);
      const xp = sx(it.point);
      h.shape(`range-${i}`, "data", h.shapes.rect, {
        x: xa, y: cy - barH / 2, w: Math.max(xb - xa, 0.02), h: barH,
        fill: { color: focus ? MARK.focusMid : MARK.context }, line: { color: focus ? MARK.focusMid : MARK.context, width: 0 },
      });
      // End caps make the stated bounds read as limits, not as a bar that could run on.
      for (const [tag, x] of [["low", xa], ["high", xb]] as const) {
        h.shape(`cap-${tag}-${i}`, "data", h.shapes.rect, {
          x: x - 0.008, y: cy - 0.1, w: 0.016, h: 0.2,
          fill: { color: focus ? MARK.focus : MARK.base }, line: { color: focus ? MARK.focus : MARK.base, width: 0 },
        });
      }
      h.shape(`point-${i}`, "data", h.shapes.diamond, {
        x: xp - dot / 2, y: cy - dot / 2, w: dot, h: dot,
        fill: { color: focus ? MARK.focus : MARK.base }, line: { color: C.paper, width: 1.25 },
      });
      if (direct) {
        // Bound figures clear the diamond when the point estimate sits on or near a bound.
        const xl = Math.min(xa, xp - dot / 2);
        const xr = Math.max(xb, xp + dot / 2);
        // Figures knock out the guides they cross (a plaster ground sized to the figure), so a bound
        // near zero can sit across the zero rule and stay legible.
        const lw = numW(it.low) + 0.04;
        const hw = numW(it.high) + 0.04;
        h.text(`low-${i}`, "label", fmt(it.low, d.dp), {
          x: xl - 0.07 - lw, y: cy - 0.11, w: lw, h: 0.22, fontSize: TYPE.axis, color: focus ? MARK.focus : C.muted,
          align: "right", valign: "middle", margin: 0, fill: { color: C.paper },
        });
        h.text(`high-${i}`, "label", fmt(it.high, d.dp), {
          x: xr + 0.07, y: cy - 0.11, w: hw, h: 0.22, fontSize: TYPE.axis, color: focus ? MARK.focus : C.muted,
          valign: "middle", margin: 0, fill: { color: C.paper },
        });
      }
      if (i > 0) hairline(h, `row-rule-${i}`, "axis", xFig - 0.06, top + rowH * i, a.x + a.w - xFig + 0.06, C.border);
      const figs = direct
        ? ([["point-label", it.point, true]] as const)
        : ([["low", it.low, false], ["point-label", it.point, true], ["high", it.high, false]] as const);
      figs.forEach(([tag, v, key], c) => {
        h.text(`${tag}-${i}`, "label", fmt(v, d.dp), {
          x: colX[c] - 0.15, y: cy - 0.15, w: colWs[c] + 0.15, h: 0.3,
          fontSize: key ? TYPE.value : TYPE.axis, bold: key && focus, color: key ? ink : C.muted, align: "right", valign: "middle", margin: 0,
        });
      });
      if (showWidth) h.text(`width-${i}`, "label", fmt(widths[i], d.dp), {
        x: xWidth - 0.2, y: cy - 0.15, w: widthColW + 0.2, h: 0.3,
        fontSize: TYPE.value, bold: focus, color: ink, align: "right", valign: "middle", margin: 0,
      });
    });
  },
};
