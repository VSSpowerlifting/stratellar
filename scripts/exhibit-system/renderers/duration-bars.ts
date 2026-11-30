// I5 duration bars — elapsed time between two dated stages per item, as bars that
// start at zero days and are sorted by duration. Native shapes on a computed linear
// scale (day counts via Date.UTC): lengths are derived at build time, NOT data-bound.
// The two stage dates are written under each item name so the bar stays checkable.
// v2: a ruled list. The longest bar runs the full track and carries the focus colour;
// every bar is labelled with its day count, so there is no axis, legend or gridline.
import { arr, isoDate, obj, str } from "../contract";
import { dateOrder, maxItems, minItems, uniqueLabels } from "../integrity";
import { C, MARK, TYPE, fmt, hairline, scale, textWidth, vline } from "../primitives";
import type { IntegrityIssue, RenderHelpers, Renderer } from "../types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export interface DurationItem {
  label: string;
  from: string;
  to: string;
}
export interface DurationBarsData {
  fromLabel: string;
  toLabel: string;
  items: DurationItem[];
}

const dayNum = (iso: string): number => {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
};
const longDate = (iso: string): string => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};
const days = (it: DurationItem): number => dayNum(it.to) - dayNum(it.from);
const LABEL_MAX = 28;

/**
 * A stage name set mid-sentence: lower-case its first letter unless the first word is an acronym.
 * A word counts as an acronym when a capital follows its first letter ("DoD", "MoU") or when a
 * hyphenated part is all capitals ("US-China", "EU-level"). A proper noun ("Commission") cannot be
 * told apart from an ordinary word, so a fixture whose stage starts with one must say so in the label.
 */
function midSentence(label: string): string {
  const first = label.split(/\s/)[0] ?? "";
  const acronym = /^.[^\s]*[A-Z]/.test(first) || first.split("-").some((p) => p.length > 1 && p === p.toUpperCase() && /[A-Z]/.test(p));
  return acronym ? label : label.charAt(0).toLowerCase() + label.slice(1);
}

export const durationBars: Renderer<DurationBarsData> = {
  id: "duration-bars",
  parse(raw) {
    const o = obj(raw, "data");
    return {
      fromLabel: str(o.fromLabel, "data.fromLabel"),
      toLabel: str(o.toLabel, "data.toLabel"),
      items: arr(o.items, "data.items").map((x, i) => {
        const p = `data.items[${i}]`;
        const r = obj(x, p);
        return { label: str(r.label, `${p}.label`), from: isoDate(r.from, `${p}.from`), to: isoDate(r.to, `${p}.to`) };
      }),
    };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...minItems(d.items.length, 3, "items"),
      ...maxItems(d.items.length, 10, "items"),
      ...uniqueLabels(d.items.map((i) => i.label), "item labels"),
    ];
    d.items.forEach((i) => {
      issues.push(...dateOrder(i.from, i.to, i.label));
      if (i.label.length > LABEL_MAX) issues.push({ rule: "label-length", message: `"${i.label}" exceeds ${LABEL_MAX} characters` });
    });
    return issues;
  },
  render(h: RenderHelpers, d) {
    const a = h.area;
    const items = [...d.items].sort((p, q) => days(q) - days(p) || p.label.localeCompare(q.label));
    const n = items.length;
    const headH = 0.32;
    const top = a.y + headH;
    const rowH = Math.min((a.y + a.h - top) / n, 0.8);
    const bottom = top + rowH * n;
    const dense = rowH < 0.46;
    const namePt = dense ? TYPE.dense : TYPE.label;
    const valuePt = dense ? TYPE.label : TYPE.value;
    const dates = (it: DurationItem): string => `${longDate(it.from)} → ${longDate(it.to)}`;
    // Days are the measure; months are a reading aid only from one month up (30 days or more).
    // A zero duration has no bar, so its label says "same day" to show the zero is a value, not a gap.
    const valueText = (it: DurationItem): [string, string] => {
      const n = days(it);
      return [`${fmt(n)} ${n === 1 ? "day" : "days"}`, n === 0 ? "same day" : n >= 30 ? `${fmt(n / 30.4375, 1)} months` : ""];
    };

    // Columns are sized from the content: the label column from the longest name or date pair,
    // the value gutter from the widest value label, so the longest bar runs the full track.
    // textWidth() is a generous estimate for Archivo (about 1.2 times the set width), so the
    // columns scale it down slightly and keep a margin; long names still wrap rather than clip.
    const labelW = Math.min(3.4, Math.max(1.9, ...items.map((it) => Math.max(textWidth(it.label, namePt, true), textWidth(dates(it), TYPE.dense)) * 0.94 + 0.3)));
    const valueW = Math.max(...items.map((it) => {
      const [v, m] = valueText(it);
      return textWidth(v, valuePt, true) * 0.98 + (m ? textWidth(`   ${m}`, TYPE.dense) * 0.98 : 0) + 0.24;
    }));
    const x0 = a.x + labelW;
    const x1 = a.x + a.w - valueW;
    const maxDays = Math.max(days(items[0]), 1);
    const sx = scale(0, maxDays, x0, x1);
    const barH = Math.min(0.26, Math.max(0.14, rowH * 0.4));

    // Head: the measure is named once, over the bars, on a single graphite rule.
    h.text("measure-head", "axis", `Elapsed days, ${midSentence(d.fromLabel)} to ${midSentence(d.toLabel)}`, {
      x: x0, y: a.y, w: a.x + a.w - x0, h: headH - 0.07, fontSize: TYPE.axis, bold: true, color: C.muted, valign: "bottom",
    });
    h.shape("head-rule", "axis", h.shapes.rect, {
      x: a.x, y: top - 0.014, w: a.w, h: 0.014, fill: { color: C.neutralDark }, line: { color: C.neutralDark, width: 0 },
    });

    items.forEach((it, i) => {
      const cy = top + rowH * (i + 0.5);
      const focus = i === 0;
      if (i > 0) hairline(h, `row-rule-${i}`, "axis", a.x, top + rowH * i - 0.006, a.w, C.border);
      h.text(`row-label-${i}`, "label", [
        { text: it.label, options: { fontSize: namePt, bold: focus, color: C.ink, breakLine: true } },
        { text: dates(it), options: { fontSize: TYPE.dense, color: C.muted } },
      ], { x: a.x, y: top + rowH * i, w: labelW - 0.15, h: rowH, valign: "middle" });
      const color = focus ? MARK.focus : MARK.base;
      // Bar length is exactly proportional; a zero duration draws no bar at all.
      const xe = sx(days(it));
      if (days(it) > 0) {
        h.shape(`bar-${i}`, "data", h.shapes.rect, {
          x: x0, y: cy - barH / 2, w: Math.max(xe - x0, 0.001), h: barH, fill: { color }, line: { color, width: 0 },
        });
      }
      const [v, m] = valueText(it);
      h.text(`value-${i}`, "label", [
        { text: v, options: { bold: focus, fontSize: valuePt, color: C.ink } },
        ...(m ? [{ text: `   ${m}`, options: { fontSize: TYPE.dense, color: C.muted } }] : []),
      ], { x: xe + 0.1, y: cy - 0.15, w: a.x + a.w - xe - 0.1, h: 0.3, valign: "middle", wrap: false, fit: "none" });
    });
    // Zero baseline, drawn last so it sits over the row rules.
    vline(h, "baseline-zero", "axis", x0 - 0.006, top, bottom - top, C.borderStrong);
  },
};
