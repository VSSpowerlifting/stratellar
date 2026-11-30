// I2 swimlane — 3 to 6 lanes (actors or instruments), dated periods as bars and
// point events as diamonds on one quarterly date axis. Native shapes on a computed
// date scale (day counts via Date.UTC): positions are derived at build time, NOT
// data-bound. Planned (not yet in effect) periods are drawn hollow and dashed.
import { arr, bool, isoDate, obj, oneOf, str } from "../contract";
import { dateOrder, maxItems, minItems, uniqueLabels } from "../integrity";
import { C, MARK, TYPE, fmt, hairline, legendItem, textWidth, vline } from "../primitives";
import type { IntegrityIssue, RenderHelpers, Renderer } from "../types";

const ITEM_TYPES = ["period", "point"] as const;
type ItemType = (typeof ITEM_TYPES)[number];

export interface SwimItem {
  type: ItemType;
  label: string;
  /** Period start, or the date of a point event. */
  start: string;
  /** Period end (periods only). */
  end?: string;
  /** Period not yet in effect: drawn hollow and dashed. */
  planned: boolean;
  highlight: boolean;
}
export interface SwimLane {
  name: string;
  items: SwimItem[];
}
export interface SwimlaneData {
  lanes: SwimLane[];
}

const dayNum = (iso: string): number => {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
};
const quarterStart = (iso: string): { y: number; q: number } => {
  const [y, m] = iso.split("-").map(Number);
  return { y, q: Math.floor((m - 1) / 3) };
};
const qIso = (y: number, q: number): string => {
  const yy = y + Math.floor(q / 4);
  return `${yy}-${String(((q % 4) * 3) + 1).padStart(2, "0")}-01`;
};

const LABEL_MAX = 24;
const dayCount = (n: number): string => `${fmt(n)} ${n === 1 ? "day" : "days"}`;
const GUTTER = 1.4;
const labelW = (s: string): number => s.length * 0.076 + 0.08;
const endOf = (it: SwimItem): string => it.end ?? it.start;

function geometry(areaX: number, areaW: number, d: SwimlaneData) {
  const dates = d.lanes.flatMap((l) => l.items.flatMap((i) => [i.start, endOf(i)])).sort();
  const first = quarterStart(dates[0]);
  const last = quarterStart(dates[dates.length - 1]);
  const q0 = first.y * 4 + first.q;
  const q1 = last.y * 4 + last.q + 1;
  const d0 = dayNum(qIso(Math.floor(q0 / 4), q0 % 4));
  const d1 = dayNum(qIso(Math.floor(q1 / 4), q1 % 4));
  const x0 = areaX + GUTTER;
  const x1 = areaX + areaW;
  const sx = (iso: string) => x0 + ((dayNum(iso) - d0) * (x1 - x0)) / (d1 - d0);
  return { q0, q1, x0, x1, sx };
}

/** Left edge and width of an item's label (anchored at the item's start). */
function labelSpan(sx: (iso: string) => number, it: SwimItem): [number, number] {
  const a = it.type === "point" ? sx(it.start) - 0.09 : sx(it.start);
  return [a, a + labelW(it.label)];
}

/** Render-only gutter limits: the gutter may widen for long lane names, up to this width. */
const GUTTER_MAX = 2.4;
/** Smallest lane height that still holds a bar and its label. */
const LANE_MIN = 0.42;

/** Render-only geometry with a chosen gutter (check() keeps the fixed-gutter geometry above). */
function renderGeometry(areaX: number, areaW: number, d: SwimlaneData, gutter: number) {
  // geometry() puts x0 at its areaX + GUTTER and x1 at its right edge: shift the origin right by
  // the extra gutter and narrow the width by the same amount, so x0 = areaX + gutter and x1 is kept.
  const extra = gutter - GUTTER;
  return geometry(areaX + extra, areaW - extra, d);
}

/** True when no two item labels in a lane collide and none runs past the axis end. */
function labelsClear(g: { sx: (iso: string) => number; x1: number }, d: SwimlaneData): boolean {
  return d.lanes.every((l) => {
    const items = [...l.items].sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
    for (let i = 1; i < items.length; i++) if (labelSpan(g.sx, items[i])[0] < labelSpan(g.sx, items[i - 1])[1] + 0.05) return false;
    return labelSpan(g.sx, items[items.length - 1])[1] <= g.x1 + 0.02;
  });
}

/** Greedy word-wrap line count at a width (deterministic estimate from textWidth). */
function wrapLines(text: string, pt: number, width: number): number {
  let lines = 1;
  let cur = 0;
  for (const word of text.split(/\s+/)) {
    const w = textWidth(`${word} `, pt, true) * 1.06;
    if (cur > 0 && cur + w > width) { lines += 1; cur = w; } else cur += w;
  }
  return lines;
}

/** Narrowest gutter (in 0.1 in steps) at which a lane name wraps to `maxLines` lines or fewer. */
function gutterFor(name: string, pt: number, maxLines: number): number {
  for (let gw = GUTTER; gw <= GUTTER_MAX + 1e-9; gw += 0.1) if (wrapLines(name, pt, gw - 0.14) <= maxLines) return gw;
  return GUTTER_MAX;
}

export const swimlane: Renderer<SwimlaneData> = {
  id: "swimlane",
  parse(raw) {
    const o = obj(raw, "data");
    return {
      lanes: arr(o.lanes, "data.lanes").map((l, i) => {
        const lo = obj(l, `data.lanes[${i}]`);
        return {
          name: str(lo.name, `data.lanes[${i}].name`),
          items: arr(lo.items, `data.lanes[${i}].items`).map((e, j) => {
            const p = `data.lanes[${i}].items[${j}]`;
            const eo = obj(e, p);
            const type = oneOf(eo.type, ITEM_TYPES, `${p}.type`);
            const start = isoDate(type === "point" ? eo.date : eo.start, `${p}.${type === "point" ? "date" : "start"}`);
            return {
              type,
              label: str(eo.label, `${p}.label`),
              start,
              end: type === "period" ? isoDate(eo.end, `${p}.end`) : undefined,
              planned: eo.planned === undefined ? false : bool(eo.planned, `${p}.planned`),
              highlight: eo.highlight === undefined ? false : bool(eo.highlight, `${p}.highlight`),
            };
          }),
        };
      }),
    };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...minItems(d.lanes.length, 3, "lanes"),
      ...maxItems(d.lanes.length, 6, "lanes"),
      ...uniqueLabels(d.lanes.map((l) => l.name), "lane names"),
      ...uniqueLabels(d.lanes.flatMap((l) => l.items.map((i) => i.label)), "item labels"),
    ];
    if (d.lanes.flatMap((l) => l.items).filter((i) => i.highlight).length > 1) {
      issues.push({ rule: "single-highlight", message: "at most one item may carry the accent highlight" });
    }
    d.lanes.forEach((l) => {
      l.items.forEach((i) => {
        if (i.end !== undefined) issues.push(...dateOrder(i.start, i.end, `${l.name} / ${i.label}`));
        if (i.label.length > LABEL_MAX) issues.push({ rule: "label-length", message: `"${i.label}" exceeds ${LABEL_MAX} characters` });
      });
    });
    if (issues.length === 0) {
      const g = geometry(0, 12.05, d);
      d.lanes.forEach((l) => {
        const items = [...l.items].sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
        for (let i = 1; i < items.length; i++) {
          if (items[i].start < endOf(items[i - 1])) {
            issues.push({ rule: "lane-overlap", message: `${l.name}: "${items[i - 1].label}" and "${items[i].label}" overlap in time` });
          }
          if (labelSpan(g.sx, items[i])[0] < labelSpan(g.sx, items[i - 1])[1] + 0.05) {
            issues.push({ rule: "label-overlap", message: `${l.name}: labels "${items[i - 1].label}" and "${items[i].label}" collide` });
          }
        }
        const last = items[items.length - 1];
        if (labelSpan(g.sx, last)[1] > g.x1 + 0.02) {
          issues.push({ rule: "label-overlap", message: `${l.name}: label "${last.label}" runs past the axis end` });
        }
      });
    }
    return issues;
  },
  render(h: RenderHelpers, d) {
    const a = h.area;
    const keyH = 0.26;
    const headTop = a.y + keyH + 0.08;
    const headH = 0.5;
    const lanesTop = headTop + headH;
    const lanesBottom = a.y + a.h;
    const avail = lanesBottom - lanesTop;
    const items = d.lanes.flatMap((l) => l.items);

    // Lane names: 12 pt when every lane holds two or more lines, else 11 pt. The gutter widens
    // (render only) until each name wraps to the lines its lane can hold, but never so far that
    // the compressed axis makes two item labels collide; the integrity check's 1.4 in gutter
    // always fits, because check() has already passed at that width.
    const evenH = Math.min(avail / d.lanes.length, 0.9);
    const namePt = evenH >= 0.5 ? TYPE.label : TYPE.dense;
    const lineH = (namePt * 1.2) / 72;
    const fitLines = Math.max(1, Math.floor((evenH - 0.06) / lineH));
    const wantGutter = Math.min(GUTTER_MAX, Math.max(GUTTER, ...d.lanes.map((l) => gutterFor(l.name, namePt, fitLines))));
    let gutter = GUTTER;
    for (let gw = wantGutter; gw > GUTTER; gw -= 0.1) {
      if (labelsClear(renderGeometry(a.x, a.w, d, gw), d)) { gutter = gw; break; }
    }
    const g = renderGeometry(a.x, a.w, d, gutter);

    // Lane heights: equal, except a lane whose name still needs more lines takes the height
    // it needs from the others, which keep at least room for a bar and its label.
    const need = d.lanes.map((l) => wrapLines(l.name, namePt, gutter - 0.14) * lineH + 0.08);
    const laneHs = d.lanes.map(() => evenH);
    const over = need.map((n, i) => Math.max(0, n - laneHs[i]));
    const extra = over.reduce((s, v) => s + v, 0);
    if (extra > 0 && evenH * d.lanes.length >= avail - 0.01) {
      const donors = laneHs.filter((_, i) => over[i] === 0).length;
      const give = donors ? Math.min(extra / donors, Math.max(0, evenH - LANE_MIN)) : 0;
      laneHs.forEach((_, i) => { laneHs[i] = over[i] > 0 ? evenH + (over[i] * give * donors) / extra : evenH - give; });
    } else if (extra > 0) {
      laneHs.forEach((_, i) => { laneHs[i] += over[i]; });
    }
    const tops = laneHs.map((_, i) => lanesTop + laneHs.slice(0, i).reduce((s, v) => s + v, 0));
    const gridBottom = lanesTop + laneHs.reduce((s, v) => s + v, 0);
    const barH = Math.min(0.24, Math.max(0.13, Math.min(...laneHs) * 0.32));
    const labelH = 0.22;

    // Key: only the states present, as small unboxed keys over the calendar.
    let lx = g.x0;
    if (items.some((i) => i.type === "period" && !i.planned)) lx = legendItem(h, "legend-period", lx, a.y, "Period in effect", { kind: "box", fill: MARK.base, line: MARK.base });
    if (items.some((i) => i.planned)) lx = legendItem(h, "legend-planned", lx, a.y, "Planned period", { kind: "box", line: MARK.base, dash: "dash" });
    if (items.some((i) => i.type === "point")) {
      h.shape("legend-point", "legend", h.shapes.diamond, { x: lx + 0.02, y: a.y + 0.055, w: 0.15, h: 0.15, fill: { color: MARK.base }, line: { color: MARK.base, width: 0 } });
      h.text("legend-point-label", "legend", "Point event", { x: lx + 0.26, y: a.y, w: 1.2, h: keyH, fontSize: TYPE.dense, color: C.muted, valign: "middle" });
    }
    h.text("axis-note", "axis", "Dates to scale, day count", {
      x: a.x + a.w - 3.2, y: a.y, w: 3.2, h: keyH, fontSize: TYPE.axis, color: C.faint, align: "right", valign: "middle",
    });

    // Calendar head: years over quarters, one graphite rule beneath. Year boundaries run as
    // stronger rules from the year row down through the lanes; quarter guides stay light.
    for (let q = g.q0; q < g.q1; q++) {
      const x = g.sx(qIso(Math.floor(q / 4), q % 4));
      const xb = g.sx(qIso(Math.floor((q + 1) / 4), (q + 1) % 4));
      const yearEdge = q % 4 === 0;
      if (q > g.q0) {
        const gy = yearEdge ? headTop : lanesTop;
        h.line(`grid-${q}`, "axis", { x, y: gy, w: 0, h: gridBottom - gy, line: { color: yearEdge ? C.borderStrong : C.border, width: 0.5 } });
      }
      h.text(`quarter-label-${q}`, "axis", `Q${(q % 4) + 1}`, {
        x, y: headTop + 0.25, w: xb - x, h: 0.22, fontSize: TYPE.axis, color: C.faint, align: "center", valign: "middle",
      });
      if (yearEdge || q === g.q0) {
        const xe = Math.min(g.sx(qIso(Math.floor(q / 4) + 1, 0)), g.x1);
        h.text(`year-label-${Math.floor(q / 4)}`, "axis", String(Math.floor(q / 4)), {
          x: x + 0.08, y: headTop, w: Math.max(xe - x - 0.08, 0.5), h: 0.24, fontSize: TYPE.axis, bold: true, color: C.ink, valign: "middle",
        });
      }
    }
    hairline(h, "header-rule", "axis", a.x, lanesTop - 0.007, a.w, C.neutralDark);
    // Axis start: the calendar begins at a rule, so an item at the first quarter does not float.
    vline(h, "axis-start", "axis", g.x0 - 0.006, headTop, gridBottom - headTop, C.borderStrong);

    d.lanes.forEach((lane, li) => {
      const top = tops[li];
      const laneH = laneHs[li];
      if (li > 0) hairline(h, `lane-rule-${li}`, "axis", a.x, top - 0.006, a.w, C.border);
      h.text(`lane-name-${li}`, "label", lane.name, {
        x: a.x, y: top, w: gutter - 0.14, h: laneH, fontSize: namePt, bold: true, color: C.ink, valign: "middle", lineSpacingMultiple: 0.98,
      });
      const barY = top + Math.max(0.05, (laneH - barH - 0.04 - labelH) / 2);
      const sorted = [...lane.items].sort((p, q) => (p.start < q.start ? -1 : p.start > q.start ? 1 : 0));
      lane.items.forEach((it, ii) => {
        const x = g.sx(it.start);
        const color = it.highlight ? MARK.focus : MARK.base;
        if (it.type === "period") {
          const xe = g.sx(endOf(it));
          // A planned period whose end meets the axis end stops just short of it, so its dashed
          // right edge stays visible against the end of the calendar.
          const w = Math.max((it.planned && xe >= g.x1 - 0.01 ? xe - 0.03 : xe) - x, 0.04);
          h.shape(`period-${li}-${ii}`, "data", h.shapes.rect, it.planned
            ? { x, y: barY, w, h: barH, fill: { color: C.paper }, line: { color, width: 1, dashType: "dash" } }
            : { x, y: barY, w, h: barH, fill: { color }, line: { color, width: 0 } });
        } else {
          const s = barH * 1.05;
          h.shape(`point-${li}-${ii}`, "data", h.shapes.diamond, {
            x: x - s / 2, y: barY + (barH - s) / 2, w: s, h: s, fill: { color }, line: { color: C.paper, width: 0.5 },
          });
        }
        // Label under the mark, anchored at its start. A highlighted period also states its length when there is room.
        const [lx0, lx1] = labelSpan(g.sx, it);
        const next = sorted[sorted.indexOf(it) + 1];
        const limit = next ? labelSpan(g.sx, next)[0] - 0.05 : g.x1;
        const note = it.highlight && it.type === "period" ? dayCount(dayNum(endOf(it)) - dayNum(it.start)) : "";
        const noteW = note ? textWidth(note, TYPE.dense) * 1.12 + 0.14 : 0;
        const withNote = note !== "" && lx1 + noteW <= limit;
        h.text(`item-label-${li}-${ii}`, "label", withNote
          ? [
              { text: it.label, options: { bold: true, color: C.ink } },
              { text: `   ${note}`, options: { color: MARK.focus, bold: true } },
            ]
          : [{ text: it.label, options: { bold: it.highlight, color: it.planned ? C.muted : C.ink } }],
        { x: lx0, y: barY + barH + 0.04, w: lx1 - lx0 + (withNote ? noteW : 0) + 0.12, h: labelH, fontSize: TYPE.dense, valign: "top", wrap: false, fit: "none", fill: { color: C.paper } });
      });
    });
  },
};
