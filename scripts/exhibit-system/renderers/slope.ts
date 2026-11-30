// B2 slope — two-period slope chart, 3–8 items, one accent line.
// Native shapes (lines, dots, text) on a computed scale; values are NOT
// data-bound. End labels get a simple vertical de-collision.
import { arr, bool, num, obj, optNum, str } from "../contract";
import { maxItems, minItems, uniqueLabels } from "../integrity";
import { C, MARK, TYPE, fmt, hairline, scale, textWidth, vline } from "../primitives";
import type { IntegrityIssue, Renderer } from "../types";

export interface SlopeData {
  unit: string;
  dp: number;
  fromLabel: string;
  toLabel: string;
  items: { label: string; from: number; to: number; highlight: boolean }[];
}

/** Push positions apart so neighbours are at least `gap` apart, staying inside [lo, hi]. */
export function spread(ys: number[], gap: number, lo: number, hi: number): number[] {
  const order = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y || a.i - b.i);
  const out = order.map((o) => Math.min(Math.max(o.y, lo), hi));
  for (let k = 1; k < out.length; k++) out[k] = Math.max(out[k], out[k - 1] + gap);
  const last = out.length - 1;
  if (out[last] > hi) {
    out[last] = hi;
    for (let k = last - 1; k >= 0; k--) out[k] = Math.min(out[k], out[k + 1] - gap);
  }
  const res = new Array<number>(ys.length).fill(0);
  order.forEach((o, k) => {
    res[o.i] = out[k];
  });
  return res;
}

export const slope: Renderer<SlopeData> = {
  id: "slope",
  parse(d) {
    const o = obj(d, "data");
    return {
      unit: str(o.unit, "data.unit"),
      dp: optNum(o.dp, "data.dp") ?? 0,
      fromLabel: str(o.fromLabel, "data.fromLabel"),
      toLabel: str(o.toLabel, "data.toLabel"),
      items: arr(o.items, "data.items").map((x, i) => {
        const r = obj(x, `data.items[${i}]`);
        return {
          label: str(r.label, `data.items[${i}].label`),
          from: num(r.from, `data.items[${i}].from`),
          to: num(r.to, `data.items[${i}].to`),
          highlight: r.highlight === undefined ? false : bool(r.highlight, `data.items[${i}].highlight`),
        };
      }),
    };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...minItems(d.items.length, 3, "lines"),
      ...maxItems(d.items.length, 8, "lines"),
      ...uniqueLabels(d.items.map((i) => i.label)),
    ];
    if (d.items.filter((i) => i.highlight).length > 1) {
      issues.push({ rule: "single-highlight", message: "highlight at most one result per chart" });
    }
    if (d.fromLabel === d.toLabel) {
      issues.push({ rule: "distinct-periods", message: "the two observation labels must differ" });
    }
    return issues;
  },
  render(h, d) {
    const a = h.area;
    const n = d.items.length;
    const deltas = d.items.map((it) => it.to - it.from);

    // Columns are sized from the text they hold, so the slopes take all the width the labels leave.
    const nameW = Math.max(...d.items.map((it) => textWidth(it.label, TYPE.label, it.highlight))) * 1.1;
    const valW = Math.max(...d.items.flatMap((it) => [it.from, it.to]).map((v) => textWidth(fmt(v, d.dp), TYPE.value, true))) * 1.15 + 0.06;
    const changeHead = "Change";
    const changeW = Math.max(textWidth(changeHead, TYPE.axis), ...deltas.map((v) => textWidth(fmt(v, d.dp, { sign: true }), TYPE.value, true))) * 1.15 + 0.06;
    const pad = 0.14; // dot to value
    const gapNV = 0.12; // value to name
    const xChange = a.x + a.w - changeW;

    // The unit sits between the period heads when it fits there, else on its own line above the scale note.
    const headHalf = Math.max(textWidth(d.fromLabel, TYPE.label, true), textWidth(d.toLabel, TYPE.label, true)) * 0.6 + 0.15;
    const unitNeed = textWidth(d.unit, TYPE.axis) * 1.15 + 0.1;
    const headH = 0.4;
    const fixed = 2 * (gapNV + valW + pad) + changeW + 0.3;
    // Names on both ends when short names leave the slopes a wide field; long names go to the right end
    // only, in a wider column that wraps to as many lines as the row pitch allows.
    const bothCol = Math.min(nameW, a.w * 0.22);
    const both = nameW <= bothCol * 1.02 && a.w - fixed - 2 * bothCol >= a.w * 0.3;
    const minSpan = a.w * 0.28;
    const roomFor = (footH: number) => a.h - headH - footH - 0.4;
    const maxLines = Math.max(1, Math.floor((roomFor(0.62) / Math.max(n - 1, 1) - 0.06) / 0.2));
    const nameCol = both
      ? bothCol
      : Math.max(Math.min(nameW, Math.max((nameW * 1.2) / maxLines, a.w * 0.2), a.w - fixed + gapNV - minSpan), 0.9);
    const nameLines = nameW <= nameCol ? 1 : Math.ceil((nameW * 1.2) / nameCol);
    const leftX = a.x + (both ? nameCol + gapNV : 0) + valW + pad;
    const rightX = xChange - 0.3 - nameCol - gapNV - valW - pad;
    const unitInHead = rightX - leftX - 2 * headHalf >= unitNeed;
    const footH = unitInHead ? 0.36 : 0.62;
    const labelH = Math.max(0.28, 0.2 * nameLines + 0.06);
    const top = a.y + headH + 0.2;
    const bottom = a.y + a.h - footH - 0.2;
    const all = d.items.flatMap((i) => [i.from, i.to]);
    const lo = Math.min(...all);
    const hi = Math.max(...all);
    const sy = scale(lo, hi, bottom, top); // larger value → higher on slide
    const gap = Math.min(labelH, (bottom - top) / Math.max(n - 1, 1));
    const dot = 0.12;

    // Period heads stand on one rule; each period is a vertical axis the lines run between.
    h.text("col-from", "axis", d.fromLabel, {
      x: both ? leftX - 1.5 : a.x, y: a.y, w: both ? 3.0 : rightX - a.x - 0.2, h: 0.28,
      fontSize: TYPE.label, bold: true, color: C.ink, align: both ? "center" : "left", valign: "middle",
    });
    h.text("col-to", "axis", d.toLabel, {
      x: rightX - 1.5, y: a.y, w: 3.0, h: 0.28, fontSize: TYPE.label, bold: true, color: C.ink, align: "center", valign: "middle",
    });
    h.text("unit", "axis", d.unit, unitInHead
      ? { x: leftX + headHalf, y: a.y, w: rightX - leftX - 2 * headHalf, h: 0.28, fontSize: TYPE.axis, color: C.faint, align: "center", valign: "middle" }
      : { x: a.x, y: a.y + a.h - 0.54, w: a.w, h: 0.26, fontSize: TYPE.axis, color: C.faint, valign: "middle" });
    h.text("change-head", "axis", changeHead, {
      x: xChange - 0.4, y: a.y, w: changeW + 0.4, h: 0.28, fontSize: TYPE.axis, color: C.faint, align: "right", valign: "middle",
    });
    hairline(h, "head-rule", "axis", a.x, a.y + headH - 0.06, a.w, C.borderStrong);
    vline(h, "axis-from", "axis", leftX - 0.006, a.y + headH - 0.06, bottom + 0.2 - (a.y + headH - 0.06), C.border);
    vline(h, "axis-to", "axis", rightX - 0.006, a.y + headH - 0.06, bottom + 0.2 - (a.y + headH - 0.06), C.border);
    h.text("scale-note", "axis", `Vertical positions are linear in value, from ${fmt(lo, d.dp)} (bottom) to ${fmt(hi, d.dp)} (top); no zero baseline`, {
      x: a.x, y: a.y + a.h - 0.28, w: a.w, h: 0.26, fontSize: TYPE.axis, color: C.faint, valign: "middle",
    });

    const leftY = spread(d.items.map((i) => sy(i.from)), gap, top, bottom);
    const rightY = spread(d.items.map((i) => sy(i.to)), gap, top, bottom);

    // Context lines first so the focus line sits on top.
    const order = d.items.map((_, i) => i).sort((p, q) => Number(d.items[p].highlight) - Number(d.items[q].highlight));
    for (const i of order) {
      const it = d.items[i];
      const focus = it.highlight;
      const y0 = sy(it.from);
      const y1 = sy(it.to);
      h.line(`slope-${i}`, "data", {
        x: leftX, y: Math.min(y0, y1), w: rightX - leftX, h: Math.abs(y1 - y0),
        flipV: y1 < y0,
        line: { color: focus ? MARK.focus : MARK.context, width: focus ? 2.25 : 1.25 },
      });
      for (const [tag, x, y] of [["from", leftX, y0], ["to", rightX, y1]] as const) {
        const s = focus ? dot + 0.03 : dot;
        h.shape(`dot-${tag}-${i}`, "data", h.shapes.ellipse, {
          x: x - s / 2, y: y - s / 2, w: s, h: s,
          fill: { color: focus ? MARK.focus : MARK.base }, line: { color: C.paper, width: 0.75 },
        });
      }
    }

    d.items.forEach((it, i) => {
      const focus = it.highlight;
      const colour = focus ? MARK.focus : C.ink;
      const yL = leftY[i];
      const yR = rightY[i];
      // A label moved off its dot to clear a neighbour is tied back with a hairline leader.
      for (const [tag, xDot, yDot, yLab, dir] of [["left", leftX, sy(it.from), yL, -1], ["right", rightX, sy(it.to), yR, 1]] as const) {
        if (Math.abs(yLab - yDot) > 0.035) {
          const xa = xDot + dir * 0.05;
          const xb = xDot + dir * (pad - 0.02);
          h.line(`leader-${tag}-${i}`, "annot", {
            x: Math.min(xa, xb), y: Math.min(yDot, yLab), w: Math.abs(xb - xa), h: Math.abs(yLab - yDot),
            flipV: (yLab < yDot) !== (dir < 0),
            line: { color: C.borderStrong, width: 0.5 },
          });
        }
      }
      h.text(`end-left-${i}`, "label", [
        ...(both ? [{ text: `${it.label}  `, options: { bold: focus, fontSize: TYPE.label } }] : []),
        { text: fmt(it.from, d.dp), options: { bold: focus, fontSize: TYPE.value } },
      ], {
        x: a.x, y: yL - labelH / 2, w: leftX - pad - a.x, h: labelH, color: colour, align: "right", valign: "middle",
      });
      h.text(`end-right-${i}`, "label", [
        { text: fmt(it.to, d.dp), options: { bold: true, fontSize: TYPE.value } },
        { text: `  ${it.label}`, options: { bold: focus, fontSize: TYPE.label } },
      ], {
        x: rightX + pad, y: yR - labelH / 2, w: xChange - 0.2 - rightX - pad, h: labelH, color: colour, valign: "middle",
      });
      h.text(`change-${i}`, "label", fmt(deltas[i], d.dp, { sign: true }), {
        x: xChange - 0.2, y: yR - labelH / 2, w: changeW + 0.2, h: labelH,
        fontSize: TYPE.value, bold: focus, color: focus ? MARK.focus : deltas[i] < 0 ? MARK.negative : C.ink, align: "right", valign: "middle",
      });
    });
  },
};
