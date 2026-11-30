// B1 dumbbell — two observations per category on one shared magnitude axis.
// Native shapes on a computed linear scale: geometry and labels are editable,
// values are NOT data-bound (no embedded workbook).
import { arr, num, obj, optNum, str } from "../contract";
import { maxItems, minItems, nonNegative, uniqueLabels } from "../integrity";
import { C, MARK, TYPE, fmt, hairline, legendItem, niceMax, scale, textWidth, vline } from "../primitives";
import type { Renderer } from "../types";

export interface DumbbellData {
  unit: string;
  dp: number;
  fromLabel: string;
  toLabel: string;
  axisMax?: number;
  items: { label: string; from: number; to: number }[];
}

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

export const dumbbell: Renderer<DumbbellData> = {
  id: "dumbbell",
  parse(d) {
    const o = obj(d, "data");
    return {
      unit: str(o.unit, "data.unit"),
      dp: optNum(o.dp, "data.dp") ?? 0,
      fromLabel: str(o.fromLabel, "data.fromLabel"),
      toLabel: str(o.toLabel, "data.toLabel"),
      axisMax: optNum(o.axisMax, "data.axisMax"),
      items: arr(o.items, "data.items").map((x, i) => {
        const r = obj(x, `data.items[${i}]`);
        return {
          label: str(r.label, `data.items[${i}].label`),
          from: num(r.from, `data.items[${i}].from`),
          to: num(r.to, `data.items[${i}].to`),
        };
      }),
    };
  },
  check(d) {
    const all = d.items.flatMap((i) => [i.from, i.to]);
    const issues = [
      ...nonNegative(all),
      ...minItems(d.items.length, 3, "rows"),
      ...maxItems(d.items.length, 10, "rows"),
      ...uniqueLabels(d.items.map((i) => i.label)),
    ];
    if (d.axisMax !== undefined && (!(d.axisMax > 0) || Math.max(...all) > d.axisMax)) {
      issues.push({ rule: "bounded-values", message: `axisMax ${d.axisMax} is below the largest value` });
    }
    return issues;
  },
  render(h, d) {
    const a = h.area;
    const items = [...d.items].sort((p, q) => q.to - p.to);
    const n = items.length;
    const changeHead = "Change";
    const deltas = items.map((it) => it.to - it.from);

    // Columns: label column sized from the longest label, the plot, then a right-aligned change column.
    // Rows too shallow for a wrapped name get a wider label column instead, so names stay on one line.
    const headH = 0.42;
    const footH = 0.6;
    const top = a.y + headH;
    const rowH = Math.min((a.y + a.h - footH - top) / n, 0.8);
    const dot = 0.18;
    const longest = Math.max(...items.map((it) => textWidth(it.label, TYPE.label)));
    const labelW = clamp(longest * 1.1 + 0.4, 1.3, a.w * (rowH >= 0.42 ? 0.3 : 0.44));
    const changeW = Math.max(textWidth(changeHead, TYPE.axis), ...deltas.map((v) => textWidth(fmt(v, d.dp, { sign: true }), TYPE.value))) * 1.15 + 0.1;
    const valueRoom = Math.max(...items.flatMap((it) => [it.from, it.to]).map((v) => textWidth(fmt(v, d.dp), TYPE.value))) * 1.15 + 0.2;
    const xCol = a.x + a.w - changeW;
    const x1 = xCol - 0.3 - valueRoom;
    const max = d.axisMax ?? niceMax(Math.max(...items.flatMap((i) => [i.from, i.to])) * 1.05);
    // The figure on the low side of each pair is set to the left of its dot. Where that dot sits at
    // or near zero the figure would cross the zero rule, so the rule moves right by what is needed.
    const leftNeed = (plotW: number) =>
      Math.max(0, ...items.map((it) => {
        const lowIsFrom = it.from <= it.to;
        const v = lowIsFrom ? it.from : it.to;
        const w = textWidth(fmt(v, d.dp), lowIsFrom ? TYPE.axis : TYPE.value, !lowIsFrom) * 1.12;
        return w + dot / 2 + 0.07 + 0.08 - (v / max) * plotW;
      }));
    let x0 = a.x + labelW;
    for (let k = 0; k < 3; k++) x0 = a.x + labelW + leftNeed(x1 - x0);
    const sx = scale(0, max, x0, x1);

    // Rows: period names on top, tick labels and the unit beneath.
    const bottom = top + rowH * n;
    const cyOf = (i: number) => top + rowH * (i + 0.5);

    // Scale: zero rule and tick labels. Every dot is labelled, so there are no gridlines.
    vline(h, "grid-0", "axis", x0 - 0.006, top, bottom - top, C.borderStrong);
    for (let i = 0; i <= 4; i++) {
      const value = (max * i) / 4;
      h.text(`tick-${i}`, "axis", fmt(value, Number.isInteger(value) ? 0 : Math.max(d.dp, 1)), {
        x: sx(value) - 0.5, y: bottom + 0.06, w: 1.0, h: 0.24, fontSize: TYPE.axis, color: C.faint, align: "center", valign: "middle",
      });
    }
    hairline(h, "axis-rule", "axis", a.x, bottom, a.w, C.borderStrong);
    h.text("unit", "axis", d.unit, {
      x: x0, y: bottom + 0.32, w: a.x + a.w - x0, h: 0.26, fontSize: TYPE.axis, color: C.faint, valign: "middle",
    });
    h.text("change-head", "axis", changeHead, {
      x: xCol - 0.4, y: a.y + 0.02, w: changeW + 0.4, h: 0.24, fontSize: TYPE.axis, color: C.faint, align: "right", valign: "middle",
    });

    // Period names are set directly over the first row's dots with a hairline drop. When those two
    // dots sit too close to label apart, the names fall back to a small key on the plot origin.
    const first = items[0];
    const xf = sx(first.from);
    const xt = sx(first.to);
    const wf = textWidth(d.fromLabel, TYPE.axis) * 1.12 + 0.06;
    const wt = textWidth(d.toLabel, TYPE.axis) * 1.12 + 0.06;
    if (Math.abs(xt - xf) >= 0.3) {
      const mid = (xf + xt) / 2;
      const rising = xt > xf;
      // Each name is centred on its dot unless that would run into the other name; then it moves outward.
      const place = (x: number, w: number, leftSide: boolean) =>
        leftSide ? Math.min(x + w / 2, mid - 0.07) - w : Math.max(x - w / 2, mid + 0.07);
      const entries = [
        { tag: 0, label: d.fromLabel, x: xf, w: wf, left: rising, color: C.muted },
        { tag: 1, label: d.toLabel, x: xt, w: wt, left: !rising, color: C.ink },
      ];
      for (const e of entries) {
        const bx = clamp(place(e.x, e.w, e.left), a.x, a.x + a.w - e.w);
        h.text(`legend-label-${e.tag}`, "legend", e.label, {
          x: bx, y: a.y + 0.02, w: e.w, h: 0.24, fontSize: TYPE.axis, bold: e.tag === 1, color: e.color,
          align: e.left ? "right" : "left", valign: "middle",
        });
        vline(h, `legend-drop-${e.tag}`, "legend", e.x - 0.004, a.y + 0.28, cyOf(0) - dot / 2 - 0.04 - (a.y + 0.28), C.borderStrong);
      }
    } else {
      let lx = a.x + labelW;
      lx = legendItem(h, "legend-0", lx, a.y + 0.04, d.fromLabel, { fill: MARK.context, kind: "dot" });
      legendItem(h, "legend-1", lx, a.y + 0.04, d.toLabel, { fill: C.neutralDark, kind: "dot" });
    }

    items.forEach((it, i) => {
      const cy = cyOf(i);
      if (i > 0) hairline(h, `row-rule-${i}`, "axis", a.x, top + rowH * i, a.w, C.border);
      h.text(`row-label-${i}`, "label", it.label, {
        x: a.x, y: top + rowH * i, w: labelW - 0.3, h: rowH, fontSize: TYPE.label, color: C.ink, valign: "middle",
      });
      const xa = sx(it.from);
      const xb = sx(it.to);
      const lo = Math.min(xa, xb);
      const hi = Math.max(xa, xb);
      const delta = deltas[i];
      const fell = delta < 0;
      h.shape(`connector-${i}`, "data", h.shapes.rect, {
        x: lo, y: cy - 0.012, w: Math.max(hi - lo, 0.001), h: 0.024,
        fill: { color: MARK.context }, line: { color: MARK.context, width: 0 },
      });
      h.shape(`from-${i}`, "data", h.shapes.ellipse, {
        x: xa - dot / 2, y: cy - dot / 2, w: dot, h: dot,
        fill: { color: MARK.context }, line: { color: C.paper, width: 1 },
      });
      h.shape(`to-${i}`, "data", h.shapes.ellipse, {
        x: xb - dot / 2, y: cy - dot / 2, w: dot, h: dot,
        fill: { color: C.neutralDark }, line: { color: C.paper, width: 1 },
      });
      // Values sit outside the pair: the earlier figure on the side it started from, the later on the side it reached.
      const toRight = xb >= xa;
      const side = (right: boolean, x: number) =>
        right ? { x: x + dot / 2 + 0.07, align: "left" as const } : { x: x - dot / 2 - 0.07 - 0.9, align: "right" as const };
      const pf = side(!toRight, xa);
      const pt = side(toRight, xb);
      h.text(`from-value-${i}`, "label", fmt(it.from, d.dp), {
        x: pf.x, y: cy - 0.14, w: 0.9, h: 0.28, fontSize: TYPE.axis, color: C.muted, align: pf.align, valign: "middle",
      });
      h.text(`to-value-${i}`, "label", fmt(it.to, d.dp), {
        x: pt.x, y: cy - 0.14, w: 0.9, h: 0.28, fontSize: TYPE.value, bold: true, color: C.ink, align: pt.align, valign: "middle",
      });
      h.text(`value-${i}`, "label", fmt(delta, d.dp, { sign: true }), {
        x: xCol - 0.2, y: cy - 0.15, w: changeW + 0.2, h: 0.3,
        fontSize: TYPE.value, color: fell ? MARK.negative : C.ink, align: "right", valign: "middle",
      });
    });
  },
};
