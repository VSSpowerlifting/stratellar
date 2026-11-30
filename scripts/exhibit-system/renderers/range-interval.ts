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

    // Rows: key line on top, tick labels and the unit beneath.
    const headH = 0.4;
    const footH = 0.6;
    const top = a.y + headH;
    const rowH = Math.min((a.y + a.h - footH - top) / n, 0.9);
    const bottom = top + rowH * n;
    const barH = 0.1;
    const dot = 0.24;

    // Columns: label column sized from the longest label (long names wrap inside it; shallow rows get a
    // wider column instead), the plot, then a figure column for the width of each stated range.
    const longest = Math.max(...items.map((it) => textWidth(it.label, TYPE.label, it.highlight)));
    let labelW = clamp(longest * 1.1 + 0.3, 1.2, a.w * (rowH >= 0.42 ? 0.3 : 0.44));
    let widthColW = colW(widthHead, widths);
    let x0 = a.x + labelW;
    let xWidth = a.x + a.w - widthColW;
    const max = d.axisMax ?? niceMax(Math.max(...items.map((i) => i.high)) * 1.05);
    const numW = (v: number) => textWidth(fmt(v, d.dp), TYPE.axis) * 1.15;

    // Two compositions. Direct: low, point and high figures sit on the marks. That needs rows deep
    // enough for a figure above the diamond and a low bound far enough from zero to hold its figure.
    // Otherwise the three figures move to columns beside the plot, where they cannot collide.
    const endRoom = Math.max(...items.map((it) => numW(it.high))) + 0.12;
    const x1Direct = xWidth - 0.3 - endRoom;
    const sxDirect = scale(0, max, x0, x1Direct);
    const direct = rowH >= 0.56 && items.every((it) => Math.min(sxDirect(it.low), sxDirect(it.point) - dot / 2) - x0 >= numW(it.low) + 0.14);
    const cols = direct
      ? []
      : ([["low", "Low", items.map((i) => i.low)], ["point", "Point", items.map((i) => i.point)], ["high", "High", items.map((i) => i.high)]] as const);
    const colGap = 0.22;
    const colWs = cols.map(([, head, vals]) => colW(head, [...vals]));
    const colsW = colWs.reduce((w, c) => w + c + colGap, 0);
    // The plot keeps at least a third of the area: the label column narrows first (names wrap), and the
    // derived width column goes before the plot is squeezed out by four columns of long figures.
    let showWidth = true;
    if (!direct) {
      const minPlot = a.w * 0.34;
      const plotW = () => xWidth - colGap - colsW - 0.25 - x0;
      if (plotW() < minPlot) {
        labelW = Math.max(Math.min(labelW, a.w * 0.3), labelW - (minPlot - plotW()));
        x0 = a.x + labelW;
      }
      if (plotW() < minPlot) {
        showWidth = false;
        widthColW = 0;
        xWidth = a.x + a.w + colGap;
      }
    }
    const x1 = direct ? x1Direct : xWidth - colGap - colsW - 0.25;
    const sx = scale(0, max, x0, x1);

    // Key: on the plot origin above the marks when the head line is free, else on the unit line.
    const keyY = direct ? a.y : bottom + 0.32;
    const keyX = direct ? x0 : a.x + a.w - 3.3;
    const lx = legendItem(h, "legend-range", keyX, keyY, "Stated range", { fill: MARK.context, kind: "box", line: MARK.context });
    // The point key matches the mark: a small diamond, drawn here because legendItem has no diamond kind.
    h.shape("legend-point-key", "legend", h.shapes.diamond, {
      x: lx + 0.03, y: keyY + 0.13 - 0.075, w: 0.15, h: 0.15, fill: { color: MARK.base }, line: { color: MARK.base, width: 0 },
    });
    h.text("legend-point-label", "legend", "Point estimate", {
      x: lx + 0.26, y: keyY, w: 1.6, h: 0.26, fontSize: TYPE.dense, color: C.muted, valign: "middle",
    });
    if (showWidth) h.text("width-head", "axis", widthHead, {
      x: xWidth - 0.3, y: a.y, w: widthColW + 0.3, h: 0.26, fontSize: TYPE.axis, color: C.faint, align: "right", valign: "middle",
    });
    const colX: number[] = [];
    cols.forEach(([tag, head], c) => {
      colX.push(x1 + 0.25 + colWs.slice(0, c).reduce((w, v) => w + v + colGap, 0));
      h.text(`${tag}-head`, "axis", head, {
        x: colX[c] - 0.1, y: a.y, w: colWs[c] + 0.1, h: 0.26, fontSize: TYPE.axis, color: C.faint, align: "right", valign: "middle",
      });
    });

    // Scale: zero rule plus hairline guides. Guides stay because the reader checks overlap between rows.
    const step = max / 5;
    const tickDp = Number.isInteger(step) ? 0 : Math.max(d.dp, 1);
    // Tick labels thin out before they touch on a narrow plot.
    const tickEvery = textWidth(fmt(max, tickDp), TYPE.axis) * 1.15 + 0.12 > (x1 - x0) / 5 ? 5 : 1;
    for (let k = 0; k <= 5; k++) {
      const v = step * k;
      vline(h, k === 0 ? "baseline-zero" : `grid-${k}`, "axis", sx(v) - 0.006, top, bottom - top, k === 0 ? C.borderStrong : MARK.grid);
      if (k % tickEvery !== 0) continue;
      h.text(`axis-tick-${k}`, "axis", fmt(v, tickDp), {
        x: sx(v) - 0.5, y: bottom + 0.06, w: 1.0, h: 0.24, fontSize: TYPE.axis, color: C.faint, align: "center", valign: "middle",
      });
    }
    h.text("unit", "axis", d.unit, {
      x: direct ? x0 : a.x, y: bottom + 0.32, w: direct ? a.x + a.w - x0 : keyX - 0.2 - a.x, h: 0.26, fontSize: TYPE.axis, color: C.faint, valign: "middle",
    });

    items.forEach((it, i) => {
      // In the direct composition the mark sits a little below the row centre to leave room for the figure above it.
      const cy = top + rowH * (i + 0.5) + (direct ? 0.07 : 0);
      const focus = it.highlight;
      const ink = focus ? MARK.focus : C.ink;
      h.text(`row-label-${i}`, "label", it.label, {
        x: a.x, y: cy - rowH / 2, w: labelW - 0.2, h: rowH, fontSize: TYPE.label, bold: focus, color: C.ink, valign: "middle",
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
        h.text(`low-${i}`, "label", fmt(it.low, d.dp), {
          x: xl - 0.9, y: cy - 0.14, w: 0.8, h: 0.28, fontSize: TYPE.axis, color: C.muted, align: "right", valign: "middle",
        });
        h.text(`high-${i}`, "label", fmt(it.high, d.dp), {
          x: xr + 0.1, y: cy - 0.14, w: endRoom + 0.2, h: 0.28, fontSize: TYPE.axis, color: C.muted, valign: "middle",
        });
        const pw = textWidth(fmt(it.point, d.dp), TYPE.value, focus) * 1.15 + 0.06;
        h.text(`point-label-${i}`, "label", fmt(it.point, d.dp), {
          x: xp - pw / 2 - 0.2, y: cy - dot / 2 - 0.25, w: pw + 0.4, h: 0.24,
          fontSize: TYPE.value, bold: focus, color: ink, align: "center", valign: "bottom",
        });
      } else {
        if (i > 0) hairline(h, `row-rule-${i}`, "axis", x1 + 0.25, top + rowH * i, a.x + a.w - x1 - 0.25, C.border);
        const figs = [["low", it.low, false], ["point-label", it.point, true], ["high", it.high, false]] as const;
        figs.forEach(([tag, v, key], c) => {
          h.text(`${tag}-${i}`, "label", fmt(v, d.dp), {
            x: colX[c] - 0.1, y: cy - 0.15, w: colWs[c] + 0.1, h: 0.3,
            fontSize: key ? TYPE.value : TYPE.axis, bold: key && focus, color: key ? ink : C.muted, align: "right", valign: "middle",
          });
        });
      }
      if (showWidth) h.text(`width-${i}`, "label", fmt(widths[i], d.dp), {
        x: xWidth - 0.2, y: cy - 0.15, w: widthColW + 0.2, h: 0.3,
        fontSize: TYPE.value, bold: focus, color: ink, align: "right", valign: "middle",
      });
    });
  },
};
