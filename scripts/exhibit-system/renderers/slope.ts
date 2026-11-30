// B2 slope — two-period slope chart, 3–8 items, one accent line.
// Native shapes (lines, dots, text) on a computed scale; values are NOT
// data-bound. End labels are de-collided by a balanced block spread with leaders.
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
    const deltas = d.items.map((it) => it.to - it.from);
    const all = d.items.flatMap((i) => [i.from, i.to]);
    const lo = Math.min(...all);
    const hi = Math.max(...all);
    const crossesZero = lo < 0 && hi > 0;

    // Text measures. Values sit in their own right-aligned column at each end so figures line up like a table;
    // names sit beside them and wrap with a hanging indent when a long name needs it.
    const lineH = (pt: number) => (pt * 1.2) / 72;
    const nameW = Math.max(...d.items.map((it) => textWidth(it.label, TYPE.label, it.highlight)));
    const valW = Math.max(...all.map((v) => textWidth(fmt(v, d.dp), TYPE.value, true))) * 1.06 + 0.04;
    const changeHead = "Change";
    const changeW = Math.max(textWidth(changeHead, TYPE.axis), ...deltas.map((v) => textWidth(fmt(v, d.dp, { sign: true }), TYPE.value, true))) * 1.1 + 0.06;
    const gapNV = 0.1; // value to name
    const xChange = a.x + a.w - changeW;

    // One foot line carries the unit and the scale statement.
    const range = `from ${fmt(lo, d.dp)} (bottom) to ${fmt(hi, d.dp)} (top)`;
    const scaleNote = crossesZero ? `Linear vertical scale ${range}; the dashed rule marks zero` : `Linear vertical scale ${range}; no zero baseline`;
    const unitW = textWidth(d.unit, TYPE.axis) * 0.92 + 0.06;
    const footOneLine = unitW + 0.3 + textWidth(scaleNote, TYPE.axis) * 0.92 <= a.w;
    const footH = footOneLine ? 0.3 : 0.52;
    const headH = 0.34;
    const top = a.y + headH + 0.18;
    const bottom = a.y + a.h - footH - 0.14;
    const sy = scale(lo, hi, bottom, top); // larger value → higher on slide
    const dot = 0.12;

    // Names on both ends when they are short enough to leave the slopes a wide field; otherwise names
    // go to the right end only, wrapping when they would squeeze the field below its minimum.
    const layout = (pad: number) => {
      const fixed = 2 * (valW + pad) + gapNV + changeW + 0.3;
      const bothCol = nameW * 1.04 + 0.04;
      const both = bothCol <= a.w * 0.2 && a.w - fixed - gapNV - 2 * bothCol >= a.w * 0.34;
      const nameCol = both ? bothCol : Math.max(Math.min(nameW * 1.04 + 0.04, a.w - fixed - a.w * 0.3), 1.1);
      const leftX = a.x + (both ? nameCol + gapNV : 0) + valW + pad;
      const rightX = xChange - 0.3 - nameCol - gapNV - valW - pad;
      const linesOf = (it: SlopeData["items"][number]) => Math.ceil((textWidth(it.label, TYPE.label, it.highlight) * 1.04) / nameCol - 1e-9);
      const rowH = (lines: number) => Math.max(0.24, lines * lineH(TYPE.label) + 0.04);
      const leftH = d.items.map((it) => (both ? rowH(linesOf(it)) : 0.24));
      const rightH = d.items.map((it) => rowH(linesOf(it)));
      // The focus label is weighted heavily, so it stays on its point and neighbours give way around it.
      const weights = d.items.map((it) => (it.highlight ? 20 : 1));
      const leftY = balance(d.items.map((i) => sy(i.from)), leftH, weights, top, bottom);
      const rightY = balance(d.items.map((i) => sy(i.to)), rightH, weights, top, bottom);
      const moved = Math.max(...d.items.map((it, i) => Math.max(Math.abs(leftY[i] - sy(it.from)), Math.abs(rightY[i] - sy(it.to)))));
      const lines = d.items.map(linesOf);
      return { pad, both, nameCol, leftX, rightX, leftH, rightH, leftY, rightY, moved, lines };
    };
    // Labels pushed well off their points get a longer leader run, so the leader reads as a tie, not a tick.
    let L = layout(0.14);
    if (L.moved > 0.12) L = layout(0.3);
    const { pad, both, nameCol, leftX, rightX, leftH, rightH, leftY, rightY, lines } = L;

    // Period heads stand on one rule, centred over the vertical axis each period sits on.
    const headW = (t: string) => textWidth(t, TYPE.label, true) * 1.08 + 0.08;
    const headX = (x: number, w: number) => Math.min(Math.max(x - w / 2, a.x), xChange - 0.3 - w);
    const wf = headW(d.fromLabel);
    const wt = headW(d.toLabel);
    h.text("col-from", "axis", d.fromLabel, {
      x: headX(leftX, wf), y: a.y, w: wf, h: 0.26, fontSize: TYPE.label, bold: true, color: C.ink, align: "center", valign: "middle", margin: 0,
    });
    h.text("col-to", "axis", d.toLabel, {
      x: headX(rightX, wt), y: a.y, w: wt, h: 0.26, fontSize: TYPE.label, bold: true, color: C.ink, align: "center", valign: "middle", margin: 0,
    });
    h.text("change-head", "axis", changeHead, {
      x: xChange - 0.4, y: a.y, w: changeW + 0.4, h: 0.26, fontSize: TYPE.axis, color: C.faint, align: "right", valign: "middle", margin: 0,
    });
    const ruleY = a.y + headH - 0.04;
    hairline(h, "head-rule", "axis", a.x, ruleY, a.w, C.borderStrong);
    vline(h, "axis-from", "axis", leftX - 0.006, ruleY, bottom + 0.06 - ruleY, C.border);
    vline(h, "axis-to", "axis", rightX - 0.006, ruleY, bottom + 0.06 - ruleY, C.border);

    // Foot: the unit, then the scale statement, on one line when they fit.
    h.text("unit", "axis", d.unit, {
      x: a.x, y: a.y + a.h - footH + 0.02, w: Math.min(unitW, a.w), h: 0.24, fontSize: TYPE.axis, color: C.faint, valign: "middle", margin: 0,
    });
    h.text("scale-note", "axis", scaleNote, footOneLine
      ? { x: a.x + unitW + 0.3, y: a.y + a.h - footH + 0.02, w: a.w - unitW - 0.3, h: 0.24, fontSize: TYPE.axis, color: C.faint, valign: "middle", margin: 0 }
      : { x: a.x, y: a.y + a.h - 0.26, w: a.w, h: 0.24, fontSize: TYPE.axis, color: C.faint, valign: "middle", margin: 0 });

    // Mixed signs keep a visible zero: a dashed rule between the two axes. Its "0" is set after the lines.
    if (crossesZero) {
      const yz = sy(0);
      h.line("zero-rule", "axis", {
        x: leftX, y: yz, w: rightX - leftX, h: 0,
        line: { color: C.borderStrong, width: 0.75, dashType: "dash" },
      });
    }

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

    // The zero's "0" is drawn over the lines on a plaster ground, so no line crosses it.
    if (crossesZero) {
      const zw = textWidth("0", TYPE.axis) + 0.1;
      h.text("zero-label", "axis", "0", {
        x: (leftX + rightX) / 2 - zw / 2, y: sy(0) - 0.09, w: zw, h: 0.18, fontSize: TYPE.axis, color: C.muted,
        align: "center", valign: "middle", margin: 0, fill: { color: C.paper },
      });
    }

    d.items.forEach((it, i) => {
      const focus = it.highlight;
      const colour = focus ? MARK.focus : C.ink;
      const yL = leftY[i];
      const yR = rightY[i];
      // A label moved off its point to clear a neighbour is tied back with a hairline leader.
      for (const [tag, xDot, yDot, yLab, dir] of [["left", leftX, sy(it.from), yL, -1], ["right", rightX, sy(it.to), yR, 1]] as const) {
        if (Math.abs(yLab - yDot) > 0.03) {
          const xa = xDot + dir * (dot / 2 + 0.02);
          const xb = xDot + dir * (pad - 0.03);
          h.line(`leader-${tag}-${i}`, "annot", {
            x: Math.min(xa, xb), y: Math.min(yDot, yLab), w: Math.abs(xb - xa), h: Math.abs(yLab - yDot),
            flipV: (yLab < yDot) !== (dir < 0),
            line: { color: C.borderStrong, width: 0.5 },
          });
        }
      }
      // Each figure stands against its axis (right-aligned on the left end, left-aligned on the right end), so
      // a leader always lands on the figure it ties back; names keep a common column edge beyond.
      const valueStyle = { fontSize: TYPE.value, bold: focus, color: colour, valign: "middle" as const, margin: 0 };
      const spacing = lines[i] > 1 ? { lineSpacingMultiple: 0.92 } : {};
      h.text(`end-left-${i}`, "label", fmt(it.from, d.dp), {
        x: leftX - pad - valW, y: yL - leftH[i] / 2, w: valW, h: leftH[i], align: "right", ...valueStyle,
      });
      h.text(`end-right-${i}`, "label", fmt(it.to, d.dp), {
        x: rightX + pad, y: yR - rightH[i] / 2, w: valW, h: rightH[i], align: "left", ...valueStyle,
      });
      if (both) {
        h.text(`name-left-${i}`, "label", it.label, {
          x: leftX - pad - valW - gapNV - nameCol, y: yL - leftH[i] / 2, w: nameCol, h: leftH[i],
          fontSize: TYPE.label, bold: focus, color: colour, align: "right", valign: "middle", margin: 0, ...spacing,
        });
      }
      h.text(`name-right-${i}`, "label", it.label, {
        x: rightX + pad + valW + gapNV, y: yR - rightH[i] / 2, w: nameCol, h: rightH[i],
        fontSize: TYPE.label, bold: focus, color: colour, valign: "middle", margin: 0, ...spacing,
      });
      h.text(`change-${i}`, "label", fmt(deltas[i], d.dp, { sign: true }), {
        x: xChange - 0.2, y: yR - rightH[i] / 2, w: changeW + 0.2, h: rightH[i],
        fontSize: TYPE.value, bold: focus, color: focus ? MARK.focus : deltas[i] < 0 ? MARK.negative : C.ink, align: "right", valign: "middle", margin: 0,
      });
    });
  },
};

/**
 * Set labels as close to their points as the gaps allow. Labels that would overlap merge into a block
 * centred on the mean of its points (pool-adjacent-violators), so a cluster spreads both ways instead of
 * cascading in one direction. `hs` are label heights and `ws` weights (a heavier label moves less); centres
 * stay inside [lo, hi].
 */
function balance(ys: number[], hs: number[], ws: number[], lo: number, hi: number): number[] {
  const n = ys.length;
  const idx = ys.map((_, i) => i).sort((p, q) => ys[p] - ys[q] || p - q);
  const off: number[] = [0];
  for (let k = 1; k < n; k++) off.push(off[k - 1] + (hs[idx[k - 1]] + hs[idx[k]]) / 2);
  const span = off[n - 1];
  const res = new Array<number>(n).fill(0);
  if (span >= hi - lo) {
    const f = span > 0 ? (hi - lo) / span : 0;
    idx.forEach((i, k) => {
      res[i] = lo + off[k] * f;
    });
    return res;
  }
  type Block = { s: number; e: number; base: number };
  const fit = (b: Block) => {
    let sum = 0;
    let wsum = 0;
    for (let k = b.s; k <= b.e; k++) {
      sum += ws[idx[k]] * (ys[idx[k]] - off[k]);
      wsum += ws[idx[k]];
    }
    b.base = Math.min(Math.max(sum / wsum, lo - off[b.s]), hi - off[b.e]);
  };
  const blocks: Block[] = [];
  for (let k = 0; k < n; k++) {
    const b: Block = { s: k, e: k, base: 0 };
    fit(b);
    blocks.push(b);
    while (blocks.length > 1 && blocks[blocks.length - 1].base < blocks[blocks.length - 2].base) {
      const last = blocks.pop() as Block;
      const prev = blocks[blocks.length - 1];
      prev.e = last.e;
      fit(prev);
    }
  }
  for (const b of blocks) for (let k = b.s; k <= b.e; k++) res[idx[k]] = b.base + off[k];
  return res;
}
