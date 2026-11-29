// A1 ranked-bar — horizontal magnitude bars, sorted, zero baseline, one highlight.
import { arr, bool, num, obj, optNum, str } from "../contract";
import { maxItems, minItems, nonNegative, uniqueLabels } from "../integrity";
import { C, MARK, TYPE, chartDefaults, fmt, formatCode, hairline, textWidth, vline } from "../primitives";
import type { Renderer } from "../types";

export interface RankedBarData {
  unit: string;
  dp: number;
  items: { label: string; value: number; highlight: boolean }[];
}

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

export const rankedBar: Renderer<RankedBarData> = {
  id: "ranked-bar",
  parse(d) {
    const o = obj(d, "data");
    return {
      unit: str(o.unit, "data.unit"),
      dp: optNum(o.dp, "data.dp") ?? 0,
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
    const issues = [
      ...nonNegative(d.items.map((i) => i.value)),
      ...minItems(d.items.length, 3, "bars"),
      ...maxItems(d.items.length, 12, "bars"),
      ...uniqueLabels(d.items.map((i) => i.label)),
    ];
    if (d.items.filter((i) => i.highlight).length > 1) {
      issues.push({ rule: "single-highlight", message: "highlight at most one result per chart" });
    }
    return issues;
  },
  render(h, d) {
    const a = h.area;
    const items = [...d.items].sort((x, y) => y.value - x.value);
    const n = items.length;
    const focusAt = items.findIndex((i) => i.highlight);

    // Head band: the unit note on the left edge, and (when the focus leads) a dimension bracket
    // that measures the focus bar's lead over the runner-up on the bar scale itself.
    const headH = 0.34;
    const avail = a.h - headH;
    const slot = Math.min(avail / n, 0.86);
    const chartH = slot * n;
    const y0 = a.y + headH;
    const gap = Math.round(clamp((slot / 0.46 - 1) * 100, 48, 95));
    const barT = slot / (1 + gap / 100);

    // Label column. Short names use the native category axis (they stay in Edit Data and on one
    // line); names that would wrap are set as text beside the bars, because native axes drop or
    // truncate wrapped labels when every row is shown.
    const lh = (pt: number) => (pt * 1.18) / 72;
    const longestOf = (pt: number) => Math.max(...items.map((i) => textWidth(i.label, pt, i.highlight)));
    let labelW = clamp(longestOf(TYPE.label) * 1.08 + 0.2, 1.1, a.w * 0.36);
    const nativeLabels = longestOf(TYPE.label) * 1.08 + 0.2 <= a.w * 0.36;
    let labelPt: number = TYPE.label;
    if (!nativeLabels) {
      const linesAt = (pt: number, w: number) => Math.max(...items.map((i) => Math.ceil((textWidth(i.label, pt, i.highlight) * 1.08) / (w - 0.16))));
      labelW = a.w * 0.42;
      if (linesAt(TYPE.label, labelW) * lh(TYPE.label) > slot) labelW = a.w * 0.46;
      if (linesAt(TYPE.label, labelW) * lh(TYPE.label) > slot) labelPt = TYPE.axis;
    }
    const plotW = a.w - labelW;
    const x0 = a.x + labelW;

    // Leave room inside the plot for the longest bar's value label.
    const maxV = Math.max(...items.map((i) => i.value), 0) || 1;
    const room = textWidth(fmt(maxV, d.dp), TYPE.value, true) * 1.15 + 0.2;
    const axisMax = (maxV * plotW) / Math.max(plotW - room, plotW * 0.5);
    const xv = (v: number) => x0 + (v / axisMax) * plotW;
    const cy = (i: number) => y0 + (i + 0.5) * slot;

    const unitW = textWidth(d.unit, TYPE.axis) * 1.1 + 0.1;
    h.text("unit", "axis", d.unit, {
      x: a.x, y: a.y, w: Math.min(unitW, a.w), h: 0.26, fontSize: TYPE.axis, color: C.faint, valign: "middle", margin: 0,
    });

    h.chart(
      "ranked-bars",
      h.charts.bar,
      [{ name: d.unit, labels: items.map((i) => i.label), values: items.map((i) => i.value) }],
      chartDefaults({ x: a.x, y: y0, w: a.w, h: chartH }, {
        barDir: "bar",
        catAxisOrientation: "maxMin",
        layout: { x: labelW / a.w, y: 0.001, w: plotW / a.w, h: 0.998 },
        valAxisHidden: true,
        valAxisMinVal: 0,
        valAxisMaxVal: axisMax,
        barGapWidthPct: gap,
        catAxisHidden: !nativeLabels,
        catAxisLabelFontSize: TYPE.label,
        catAxisLabelFrequency: 1, // every bar keeps its name, however many rows
        chartColors: items.map((i) => (i.highlight ? MARK.focus : MARK.base)),
        showValue: true,
        dataLabelPosition: "outEnd",
        dataLabelFontSize: TYPE.value,
        dataLabelFormatCode: formatCode(d.dp),
        altText: `Ranked bar chart, ${d.unit}`,
      }),
    );

    if (!nativeLabels) {
      // Drawn labels: right-aligned against the baseline, wrapped, never truncated.
      vline(h, "baseline", "axis", x0, y0, chartH, C.borderStrong);
      items.forEach((it, i) => {
        h.text(`label-${i}`, "label", it.label, {
          x: a.x, y: cy(i) - slot / 2, w: labelW - 0.12, h: slot, fontSize: labelPt, color: C.ink,
          bold: it.highlight, align: "right", valign: "middle", margin: 0, lineSpacingMultiple: 0.92,
        });
      });
    }

    // Lead bracket: only when the focus is the largest bar and a runner-up exists.
    if (focusAt === 0 && n > 1 && items[0].value > items[1].value) {
      const lead = items[0].value - items[1].value;
      const xa = xv(items[1].value);
      const xb = xv(items[0].value);
      const by = y0 + (slot - barT) / 2 - 0.1; // just above the focus bar
      const full = `+${fmt(lead, d.dp)} more than ${items[1].label}`;
      const short = `+${fmt(lead, d.dp)} more than the next`;
      const unitEnd = a.x + Math.min(textWidth(d.unit, TYPE.axis), a.w) + 0.15; // estimate runs wide of the glyphs
      const clearOfValue = by + 0.09 <= cy(0) - 0.1; // right of the bar, above its value label
      type Spot = { x: number; w: number; align: "left" | "right" | "center"; inGap: boolean };
      const fits = (t: string): Spot | null => {
        const w = textWidth(t, TYPE.axis) * 1.1 + 0.1;
        if (xa - 0.1 - w >= unitEnd) return { x: xa - 0.1 - w, w, align: "right", inGap: false };
        if (w + 0.3 <= xb - xa && xa + (xb - xa - w) / 2 >= unitEnd - 0.15) return { x: xa + (xb - xa - w) / 2, w, align: "center", inGap: true };
        if (clearOfValue && xb + 0.1 + w <= a.x + a.w) return { x: xb + 0.1, w, align: "left", inGap: false };
        return null;
      };
      const spot = fits(full) ?? fits(short);
      const place = spot ? { t: fits(full) ? full : short, p: spot } : null;
      if (place && xb - xa >= 0.12) {
        if (place.p.inGap) {
          hairline(h, "lead-rule", "annot", xa, by, place.p.x - 0.06 - xa, MARK.focus);
          hairline(h, "lead-rule-end", "annot", place.p.x + place.p.w + 0.06, by, xb - (place.p.x + place.p.w + 0.06), MARK.focus);
        } else {
          hairline(h, "lead-rule", "annot", xa, by, xb - xa, MARK.focus);
        }
        vline(h, "lead-tick-from", "annot", xa, by, 0.1, MARK.focus);
        vline(h, "lead-tick-to", "annot", xb - 0.012, by, 0.1, MARK.focus);
        // A plaster notch marks the runner-up's level on the focus bar; a dotted guide carries it down.
        h.shape("lead-notch", "annot", h.shapes.rect, {
          x: xa - 0.012, y: cy(0) - barT / 2, w: 0.024, h: barT, fill: { color: C.paper }, line: { color: C.paper, width: 0 },
        });
        h.shape("lead-guide", "annot", h.shapes.line, {
          x: xa, y: cy(0) + barT / 2, w: 0, h: Math.max(cy(1) - barT / 2 - (cy(0) + barT / 2), 0.01),
          line: { color: C.borderStrong, width: 0.75, dashType: "sysDot" },
        });
        const label = place.t;
        const head = `+${fmt(lead, d.dp)}`;
        h.text("lead-label", "annot", [
          { text: head, options: { bold: true, color: MARK.focus } },
          { text: label.slice(head.length), options: { color: C.muted } },
        ], {
          x: place.p.x, y: by - 0.13, w: place.p.w, h: 0.22, fontSize: TYPE.axis, align: place.p.align, valign: "middle", margin: 0,
        });
      }
    }
  },
};
