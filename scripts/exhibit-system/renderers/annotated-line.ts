// C1 annotated-line — one time series with 1–3 dated event markers.
// Native line chart (embedded workbook) with a manual inner plot layout and an
// explicit value axis, so marker positions are deterministic. Markers and their
// labels are positioned native shapes, NOT bound to the chart data.
import { arr, bool, isoDate, num, obj, optNum, str } from "../contract";
import { datesAscending, maxItems, minItems, uniqueLabels, within } from "../integrity";
import { C, GRID_LINE, MARK, TYPE, chartDefaults, fmt, formatCode, scale, textWidth } from "../primitives";
import type { IntegrityIssue, Renderer } from "../types";

export interface AnnotatedLineData {
  unit: string;
  dp: number;
  axisMin: number;
  axisMax: number;
  majorUnit: number;
  tickEvery: number;
  points: { date: string; value: number }[];
  events: { date: string; label: string; highlight: boolean }[];
}

const DAY = 86_400_000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const t = (iso: string) => Date.parse(`${iso}T00:00:00Z`);

export const annotatedLine: Renderer<AnnotatedLineData> = {
  id: "annotated-line",
  parse(d) {
    const o = obj(d, "data");
    return {
      unit: str(o.unit, "data.unit"),
      dp: optNum(o.dp, "data.dp") ?? 0,
      axisMin: num(o.axisMin, "data.axisMin"),
      axisMax: num(o.axisMax, "data.axisMax"),
      majorUnit: num(o.majorUnit, "data.majorUnit"),
      tickEvery: optNum(o.tickEvery, "data.tickEvery") ?? 3,
      points: arr(o.points, "data.points").map((x, i) => {
        const r = obj(x, `data.points[${i}]`);
        return { date: isoDate(r.date, `data.points[${i}].date`), value: num(r.value, `data.points[${i}].value`) };
      }),
      events: arr(o.events, "data.events").map((x, i) => {
        const r = obj(x, `data.events[${i}]`);
        return {
          date: isoDate(r.date, `data.events[${i}].date`),
          label: str(r.label, `data.events[${i}].label`),
          highlight: r.highlight === undefined ? false : bool(r.highlight, `data.events[${i}].highlight`),
        };
      }),
    };
  },
  check(d) {
    const dates = d.points.map((p) => p.date);
    const issues: IntegrityIssue[] = [
      ...minItems(d.points.length, 8, "points"),
      ...maxItems(d.points.length, 24, "points"),
      ...datesAscending(dates, "series dates"),
      ...uniqueLabels(dates, "series dates"),
      ...within(d.points.map((p) => p.value), d.axisMin, d.axisMax, "series values"),
      ...datesAscending(d.events.map((e) => e.date), "event dates"),
    ];
    if (d.events.length < 1 || d.events.length > 3) {
      issues.push({ rule: "event-count", message: `${d.events.length} event markers; use 1 to 3` });
    }
    if (!(d.axisMax > d.axisMin) || !(d.majorUnit > 0)) {
      issues.push({ rule: "axis-range", message: "axisMax must exceed axisMin and majorUnit must be positive" });
    }
    if (dates.length > 0) {
      const first = dates[0];
      const last = dates[dates.length - 1];
      for (const e of d.events) {
        if (e.date < first || e.date > last) {
          issues.push({ rule: "event-in-range", message: `event ${e.date} lies outside the series span ${first} to ${last}` });
        }
      }
    }
    if (d.events.filter((e) => e.highlight).length > 1) {
      issues.push({ rule: "single-highlight", message: "highlight at most one event per chart" });
    }
    return issues;
  },
  render(h, d) {
    const a = h.area;
    const n = d.points.length;
    const vals = d.points.map((q) => q.value);
    const times = d.points.map((p) => t(p.date));

    // Horizontal budget: value-axis labels on the left, room for the closing value on the right.
    const axisW = Math.max(textWidth(fmt(d.axisMax, d.dp), TYPE.axis), textWidth(fmt(d.axisMin, d.dp), TYPE.axis)) * 1.15 + 0.16;
    const lastW = textWidth(fmt(vals[n - 1], d.dp), TYPE.value, true) * 1.15 + 0.2;
    const pw0 = a.w - axisW;
    const gutter = Math.max(0.06, lastW - pw0 / n / 2);
    const px = a.x + axisW;
    const pw = a.w - axisW - gutter;
    const slot = pw / n;
    const xOf = (k: number) => px + (k + 0.5) * slot;
    /** Event x: by date, interpolated between the surrounding observations. */
    const xAt = (iso: string): number => {
      const ti = t(iso);
      let k = 0;
      while (k < n - 2 && times[k + 1] <= ti) k++;
      const span = Math.max(times[k + 1] - times[k], DAY);
      const frac = Math.min(Math.max((ti - times[k]) / span, 0), 1);
      return px + (k + frac + 0.5) * slot;
    };

    // Event flags: date over label, set beside the rule at its head, to the right or the left of it, in one of up
    // to three tiers. With at most three events every arrangement is tried; the one that leaves the plot tallest
    // wins (ties: fewer left-hand flags, then lower tiers). An arrangement is valid when flags in a tier clear one
    // another and no event's rule runs through another event's flag.
    const unitW = textWidth(d.unit, TYPE.axis) * 1.12 + 0.25;
    const LINE = 0.2;
    const capW = Math.min(3.1, a.w * 0.27);
    const flags = d.events.map((e) => {
      const x = xAt(e.date);
      const natural = Math.max(textWidth(e.label, TYPE.label, e.highlight), textWidth(e.date, TYPE.axis)) * 1.14 + 0.08;
      const w = Math.min(natural, capW);
      const lines = Math.ceil(natural / w);
      return { e, x, w, lines, fh: 0.24 + LINE * lines + 0.04, left: false, x0: x + 0.09, tier: 0 };
    });
    type Slot = { tier: number; left: boolean; x0: number };
    const slotOf = (k: number, code: number): Slot => {
      const left = code % 2 === 1;
      return { tier: Math.floor(code / 2), left, x0: left ? flags[k].x - 0.09 - flags[k].w : flags[k].x + 0.09 };
    };
    const valid = (slots: Slot[]) =>
      slots.every((sl, k) => {
        const f = flags[k];
        if (sl.x0 < px - 0.02 || sl.x0 + f.w > a.x + a.w + 0.02) return false;
        return slots.every((sg, j) => {
          if (j === k) return true;
          const g = flags[j];
          if (sg.tier === sl.tier && sl.x0 < sg.x0 + g.w + 0.12 && sg.x0 < sl.x0 + f.w + 0.12) return false;
          // g's rule runs from g's tier down to the plot, through every lower tier.
          return !(sg.tier < sl.tier && g.x > sl.x0 - 0.05 && g.x < sl.x0 + f.w + 0.05);
        });
      });
    const heightOf = (slots: Slot[]) => {
      const hs = [0, 0, 0];
      slots.forEach((sl, k) => (hs[sl.tier] = Math.max(hs[sl.tier], flags[k].fh)));
      return hs.reduce((s, v) => s + v, 0);
    };
    let best: Slot[] | null = null;
    let bestKey = [Infinity, Infinity, Infinity];
    const total = 6 ** flags.length;
    for (let c = 0; c < total; c++) {
      const slots = flags.map((_, k) => slotOf(k, Math.floor(c / 6 ** k) % 6));
      if (!valid(slots)) continue;
      const key = [
        Math.round(heightOf(slots) * 1000),
        slots.filter((sl) => sl.left).length,
        slots.reduce((s, sl) => s + sl.tier, 0),
      ];
      if (key[0] < bestKey[0] || (key[0] === bestKey[0] && (key[1] < bestKey[1] || (key[1] === bestKey[1] && key[2] < bestKey[2])))) {
        best = slots;
        bestKey = key;
      }
    }
    // No valid arrangement (only possible with very long labels on a crowded axis): stack one flag per tier.
    (best ?? flags.map((f, k) => {
      const left = f.x + 0.09 + f.w > a.x + a.w;
      return { tier: Math.min(k, 2), left, x0: left ? f.x - 0.09 - f.w : f.x + 0.09 };
    })).forEach((sl, k) => Object.assign(flags[k], sl));
    const unitClash = flags.some((f) => f.tier === 0 && f.x0 < a.x + unitW);
    const flagsTop = a.y + (unitClash ? 0.28 : 0);
    const tiers = Math.max(...flags.map((f) => f.tier)) + 1;
    // Each tier is as tall as its tallest flag, not the tallest flag on the slide.
    const tierH = Array.from({ length: tiers }, (_, k) => Math.max(0, ...flags.filter((f) => f.tier === k).map((f) => f.fh)));
    const tierY = tierH.map((_, k) => flagsTop + tierH.slice(0, k).reduce((s, v) => s + v, 0));
    const flagsH = tierH.reduce((s, v) => s + v, 0);

    const py = flagsTop + flagsH + 0.1;
    const axisH = 0.5;
    const ph = a.y + a.h - axisH - py;
    const sy = scale(d.axisMin, d.axisMax, py + ph, py);

    h.chart(
      "series-line",
      h.charts.line,
      [{ name: d.unit, labels: d.points.map((p) => p.date), values: vals }],
      chartDefaults(a, {
        layout: { x: (px - a.x) / a.w, y: (py - a.y) / a.h, w: pw / a.w, h: ph / a.h },
        chartColors: [C.neutralDark],
        lineSize: 2.25,
        lineDataSymbol: "none",
        valAxisMinVal: d.axisMin,
        valAxisMaxVal: d.axisMax,
        valAxisMajorUnit: d.majorUnit,
        valAxisLabelFormatCode: formatCode(d.dp),
        valGridLine: GRID_LINE,
        // Category labels are drawn as positioned text (two tiers: period over year) so the
        // tick interval holds in every renderer; the native labels are switched off.
        catAxisLabelPos: "none",
        altText: `Line chart with dated event markers, ${d.unit}`,
      }),
    );

    h.text("unit", "axis", d.unit, { x: a.x, y: a.y, w: unitW, h: 0.24, fontSize: TYPE.axis, color: C.faint, valign: "middle" });

    // Category axis: a label every `tickEvery` observations, with the year stated once beneath.
    const md = new Set(d.points.map((p) => p.date.slice(5)));
    const ym = new Set(d.points.map((p) => p.date.slice(0, 7)));
    const annual = md.size === 1 && n > 1;
    const subMonthly = ym.size < n;
    const step = Math.max(1, Math.round(d.tickEvery));
    let shownYear = "";
    d.points.forEach((p, k) => {
      if (k % step !== 0) return;
      const year = p.date.slice(0, 4);
      const mon = MONTHS[Number(p.date.slice(5, 7)) - 1];
      const primary = annual ? year : subMonthly ? `${Number(p.date.slice(8, 10))} ${mon}` : mon;
      const w = Math.max(slot * step, 0.9);
      h.text(`tick-${k}`, "axis", primary, {
        x: xOf(k) - w / 2, y: py + ph + 0.06, w, h: 0.22, fontSize: TYPE.axis, color: C.muted, align: "center", valign: "middle",
      });
      if (!annual && year !== shownYear) {
        h.text(`tick-year-${k}`, "axis", year, {
          x: xOf(k) - w / 2, y: py + ph + 0.27, w, h: 0.22, fontSize: TYPE.axis, bold: true, color: C.muted, align: "center", valign: "middle",
        });
        shownYear = year;
      }
    });

    // Event rules and flags. One event may carry the focus colour; the others stay graphite.
    flags.forEach((f, i) => {
      const y0 = tierY[f.tier];
      const col = f.e.highlight ? MARK.focus : C.neutral;
      h.line(`event-line-${i}`, "annot", {
        x: f.x, y: y0 + 0.03, w: 0, h: py + ph - y0 - 0.03, line: { color: col, width: f.e.highlight ? 1.25 : 0.75 },
      });
      h.text(`event-label-${i}`, "annot", [
        { text: f.e.date, options: { fontSize: TYPE.axis, color: f.e.highlight ? MARK.focus : C.muted, align: f.left ? "right" : "left", breakLine: true } },
        { text: f.e.label, options: { fontSize: TYPE.label, bold: f.e.highlight, color: f.e.highlight ? MARK.focus : C.ink, align: f.left ? "right" : "left" } },
      ], { x: f.x0, y: y0, w: f.w, h: f.fh - 0.04, align: f.left ? "right" : "left", valign: "top" });
    });

    // First, lowest and last observation: a dot on the line and the value beside it. Positioned, not bound.
    const lowAt = vals.indexOf(Math.min(...vals));
    const marks: { tag: string; k: number; key: boolean }[] = [
      { tag: "first", k: 0, key: false },
      { tag: "last", k: n - 1, key: true },
    ];
    if (lowAt > 0 && lowAt < n - 1) marks.push({ tag: "low", k: lowAt, key: true });
    const R = 0.055;
    for (const m of marks) {
      const v = vals[m.k];
      const x = xOf(m.k);
      const y = sy(v);
      h.shape(`dot-${m.tag}`, "annot", h.shapes.ellipse, {
        x: x - R, y: y - R, w: 2 * R, h: 2 * R, fill: { color: C.neutralDark }, line: { color: C.paper, width: 0.75 },
      });
      const opts = { fontSize: TYPE.value, bold: m.key, color: C.ink, valign: "middle" } as const;
      if (m.tag === "last") {
        h.text("value-last", "label", fmt(v, d.dp), { ...opts, x: x + 0.1, y: y - 0.14, w: lastW, h: 0.28, align: "left" });
        continue;
      }
      // The lowest point is labelled beneath (the line rises away on both sides) unless it sits on the axis floor;
      // the first point is labelled on the side the line moves away from.
      const below = m.tag === "low" ? y + 0.36 < py + ph : vals[1] >= v ? y + 0.36 < py + ph : y - 0.36 < py;
      // The first value starts at its dot rather than centring on it, so it stays clear of the axis labels.
      const first = m.tag === "first";
      h.text(`value-${m.tag}`, "label", fmt(v, d.dp), {
        ...opts, x: first ? Math.max(x - 0.06, px + 0.1) : x - 0.5, y: below ? y + 0.08 : y - 0.36, w: 1.0, h: 0.28,
        align: first ? "left" : "center",
      });
    }
  },
};
