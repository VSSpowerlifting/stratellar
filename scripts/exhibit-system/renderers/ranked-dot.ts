// A2 ranked-dot — Cleveland dot plot: one dot per item on a shared axis that
// need not start at zero. Native shapes on a computed linear scale; values are
// NOT data-bound. The axis range is stated on the slide.
import { arr, bool, num, obj, optNum, str } from "../contract";
import { maxItems, minItems, uniqueLabels, within } from "../integrity";
import { C, MARK, TYPE, fmt, scale, textWidth, vline } from "../primitives";
import type { IntegrityIssue, Renderer } from "../types";

export interface RankedDotData {
  unit: string;
  dp: number;
  axisMin: number;
  axisMax: number;
  tickStep: number;
  items: { label: string; value: number; highlight: boolean }[];
}

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

export const rankedDot: Renderer<RankedDotData> = {
  id: "ranked-dot",
  parse(d) {
    const o = obj(d, "data");
    return {
      unit: str(o.unit, "data.unit"),
      dp: optNum(o.dp, "data.dp") ?? 0,
      axisMin: num(o.axisMin, "data.axisMin"),
      axisMax: num(o.axisMax, "data.axisMax"),
      tickStep: num(o.tickStep, "data.tickStep"),
      items: arr(o.items, "data.items").map((x, i) => {
        const r = obj(x, `data.items[${i}]`);
        return {
          label: str(r.label, `data.items[${i}].label`),
          value: num(r.value, `data.items[${i}].value`),
          highlight: r.highlight === undefined ? false : bool(r.highlight, `data.items[${i}].highlight`),
        };
      }),
    };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...minItems(d.items.length, 4, "dots"),
      ...maxItems(d.items.length, 12, "dots"),
      ...uniqueLabels(d.items.map((i) => i.label)),
      ...within(d.items.map((i) => i.value), d.axisMin, d.axisMax, "dot values"),
    ];
    if (!(d.axisMax > d.axisMin) || !(d.tickStep > 0)) {
      issues.push({ rule: "axis-range", message: "axisMax must exceed axisMin and tickStep must be positive" });
    }
    if (d.items.filter((i) => i.highlight).length > 1) {
      issues.push({ rule: "single-highlight", message: "highlight at most one result per chart" });
    }
    return issues;
  },
  render(h, d) {
    const a = h.area;
    const items = [...d.items].sort((p, q) => q.value - p.value);
    const n = items.length;
    // Tick labels carry the decimals the stated scale needs (40, 45 ... or 48.0, 48.5 ...), not the data's.
    const decimals = (v: number) => (String(v).split(".")[1] ?? "").length;
    const axisDp = Math.min(Math.max(decimals(d.axisMin), decimals(d.tickStep)), Math.max(d.dp, 1));

    // Columns: label column sized from the longest label, plot, room for the last value label.
    // Rows too shallow for a wrapped name get a wider label column instead, so names stay on one line.
    const top = a.y + 0.36;
    const rowH = Math.min((a.y + a.h - 0.6 - top) / n, 0.7);
    // Shallow rows (dense lists) set names at 11 pt and widen the column so each stays on one line.
    const labelPt = rowH >= 0.4 ? TYPE.label : TYPE.axis;
    const longest = Math.max(...items.map((it) => textWidth(it.label, labelPt, it.highlight)));
    const labelW = clamp(longest * (rowH >= 0.4 ? 1.1 : 0.94) + 0.3, 1.2, a.w * (rowH >= 0.4 ? 0.36 : 0.52));
    const valueRoom = Math.max(...items.map((it) => textWidth(fmt(it.value, d.dp), TYPE.value, true))) * 1.15 + 0.3;
    const x0 = a.x + labelW;
    const x1 = a.x + a.w - valueRoom;
    const sx = scale(d.axisMin, d.axisMax, x0, x1);

    // Rows: unit note on top, tick labels and the axis statement beneath.
    const bottom = top + rowH * n;

    h.text("unit", "axis", d.unit, {
      x: x0, y: a.y, w: a.x + a.w - x0, h: 0.26, fontSize: TYPE.axis, color: C.faint, valign: "middle",
    });

    // Scale: hairline gridlines at the stated ticks; the axis start is a stronger rule because it is not zero.
    const ticks: number[] = [];
    for (let k = 0; d.axisMin + k * d.tickStep <= d.axisMax + 1e-9 && k < 40; k++) ticks.push(d.axisMin + k * d.tickStep);
    // Gridlines stay at every stated tick; when their labels would touch, every other one is named.
    const spacing = ticks.length > 1 ? sx(ticks[1]) - sx(ticks[0]) : Infinity;
    const every = spacing < textWidth(fmt(d.axisMax, axisDp), TYPE.axis) + 0.24 ? 2 : 1;
    ticks.forEach((v, i) => {
      vline(h, `grid-${i}`, "axis", sx(v) - 0.006, top, bottom - top, i === 0 ? C.borderStrong : MARK.grid);
      if (i % every !== 0) return;
      h.text(`tick-${i}`, "axis", fmt(v, axisDp), {
        x: sx(v) - 0.5, y: bottom + 0.05, w: 1.0, h: 0.24, fontSize: TYPE.axis, color: C.faint, align: "center", valign: "middle",
      });
    });
    h.text("axis-note", "axis", `Axis runs from ${fmt(d.axisMin, axisDp)} to ${fmt(d.axisMax, axisDp)}; it does not start at zero`, {
      x: x0, y: bottom + 0.31, w: a.x + a.w - x0, h: 0.26, fontSize: TYPE.axis, color: C.faint, valign: "middle",
    });

    const cyOf = (i: number) => top + rowH * (i + 0.5);
    items.forEach((it, i) => {
      const cy = cyOf(i);
      const focus = it.highlight;
      const dot = focus ? 0.2 : 0.16;
      h.text(`row-label-${i}`, "label", it.label, {
        x: a.x, y: cy - rowH / 2, w: labelW - 0.18, h: rowH, fontSize: labelPt, bold: focus, color: C.ink, valign: "middle", margin: 0,
      });
      // A full-width dotted row guide ties the label to its dot. It spans the whole scale, so its
      // length encodes nothing: position alone carries the value on this truncated axis.
      h.line(`guide-${i}`, "axis", {
        x: x0, y: cy, w: x1 - x0, h: 0, line: { color: C.borderStrong, width: 0.5, dashType: "sysDot" },
      });
      h.shape(`dot-${i}`, "data", h.shapes.ellipse, {
        x: sx(it.value) - dot / 2, y: cy - dot / 2, w: dot, h: dot,
        fill: { color: focus ? MARK.focus : MARK.base }, line: { color: C.paper, width: 1 },
      });
      h.text(`value-${i}`, "label", fmt(it.value, d.dp), {
        x: sx(it.value) + dot / 2 + 0.08, y: cy - 0.15, w: valueRoom, h: 0.3,
        fontSize: TYPE.value, bold: focus, color: focus ? MARK.focus : C.ink, valign: "middle",
      });
    });

    // When the highlighted item leads, dimension its lead over the runner-up: that gap is the finding.
    const lead = items[0];
    const next = items[1];
    if (lead.highlight && next && n >= 2) {
      const xa = sx(next.value);
      const xb = sx(lead.value) - 0.1;
      const gapText = fmt(lead.value - next.value, d.dp, { sign: true });
      const need = textWidth(gapText, TYPE.axis, true) * 1.2 + 0.1;
      if (xb - xa >= need) {
        const cy = cyOf(0);
        h.shape("lead-rule", "annot", h.shapes.rect, {
          x: xa, y: cy - 0.008, w: xb - xa - 0.04, h: 0.016, fill: { color: MARK.focus }, line: { color: MARK.focus, width: 0 },
        });
        h.line("lead-drop", "annot", {
          x: xa, y: cy, w: 0, h: cyOf(1) - cy - 0.11, line: { color: MARK.focus, width: 0.75 },
        });
        h.text("lead-label", "annot", gapText, {
          x: xa, y: cy - 0.27, w: xb - xa - 0.04, h: 0.24, fontSize: TYPE.axis, bold: true, color: MARK.focus, align: "center", valign: "bottom",
        });
      }
    }
  },
};
