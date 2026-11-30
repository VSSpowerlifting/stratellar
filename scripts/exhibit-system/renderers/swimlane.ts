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
    const g = geometry(a.x, a.w, d);
    const keyH = 0.26;
    const headTop = a.y + keyH + 0.08;
    const headH = 0.5;
    const lanesTop = headTop + headH;
    const lanesBottom = a.y + a.h;
    const laneH = Math.min((lanesBottom - lanesTop) / d.lanes.length, 0.9);
    const gridBottom = lanesTop + laneH * d.lanes.length;
    const barH = Math.min(0.24, Math.max(0.13, laneH * 0.32));
    const labelH = 0.22;
    const items = d.lanes.flatMap((l) => l.items);

    // Key: only the states present, as small unboxed keys above the calendar.
    let lx = a.x + GUTTER;
    if (items.some((i) => i.type === "period" && !i.planned)) lx = legendItem(h, "legend-period", lx, a.y, "Period in effect", { kind: "box", fill: MARK.base, line: MARK.base });
    if (items.some((i) => i.planned)) lx = legendItem(h, "legend-planned", lx, a.y, "Planned period", { kind: "box", line: MARK.base, dash: "dash" });
    if (items.some((i) => i.type === "point")) {
      h.shape("legend-point", "legend", h.shapes.diamond, { x: lx + 0.02, y: a.y + 0.055, w: 0.15, h: 0.15, fill: { color: MARK.base }, line: { color: MARK.base, width: 0 } });
      h.text("legend-point-label", "legend", "Point event", { x: lx + 0.26, y: a.y, w: 1.2, h: keyH, fontSize: TYPE.dense, color: C.muted, valign: "middle" });
    }
    h.text("axis-note", "axis", "Dates to scale, day count", {
      x: a.x + a.w - 3.2, y: a.y, w: 3.2, h: keyH, fontSize: TYPE.axis, color: C.faint, align: "right", valign: "middle",
    });

    // Calendar head: years over quarters, one graphite rule beneath; light quarter guides behind the lanes.
    for (let q = g.q0; q < g.q1; q++) {
      const x = g.sx(qIso(Math.floor(q / 4), q % 4));
      const xb = g.sx(qIso(Math.floor((q + 1) / 4), (q + 1) % 4));
      const yearEdge = q % 4 === 0;
      if (q > g.q0) {
        const gy = yearEdge ? headTop : lanesTop;
        h.line(`grid-${q}`, "axis", { x, y: gy, w: 0, h: gridBottom - gy, line: { color: yearEdge ? C.borderStrong : C.border, width: 0.5 } });
      }
      h.text(`quarter-label-${q}`, "axis", `Q${(q % 4) + 1}`, {
        x: x + 0.08, y: headTop + 0.24, w: xb - x - 0.08, h: 0.22, fontSize: TYPE.axis, color: C.faint, valign: "middle",
      });
      if (yearEdge || q === g.q0) {
        const xe = Math.min(g.sx(qIso(Math.floor(q / 4) + 1, 0)), g.x1);
        h.text(`year-label-${Math.floor(q / 4)}`, "axis", String(Math.floor(q / 4)), {
          x: x + 0.08, y: headTop, w: Math.max(xe - x - 0.08, 0.5), h: 0.24, fontSize: TYPE.axis, bold: true, color: C.muted, valign: "middle",
        });
      }
    }
    hairline(h, "header-rule", "axis", a.x, lanesTop - 0.007, a.w, C.neutralDark);

    d.lanes.forEach((lane, li) => {
      const top = lanesTop + laneH * li;
      if (li > 0) hairline(h, `lane-rule-${li}`, "axis", a.x, top - 0.006, a.w, C.border);
      h.text(`lane-name-${li}`, "label", lane.name, {
        x: a.x, y: top, w: GUTTER - 0.12, h: laneH, fontSize: TYPE.label, bold: true, color: C.ink, valign: "middle",
      });
      const barY = top + Math.max(0.05, (laneH - barH - 0.04 - labelH) / 2);
      const sorted = [...lane.items].sort((p, q) => (p.start < q.start ? -1 : p.start > q.start ? 1 : 0));
      lane.items.forEach((it, ii) => {
        const x = g.sx(it.start);
        const color = it.highlight ? MARK.focus : MARK.base;
        if (it.type === "period") {
          const w = Math.max(g.sx(endOf(it)) - x, 0.04);
          h.shape(`period-${li}-${ii}`, "data", h.shapes.rect, it.planned
            ? { x, y: barY, w, h: barH, fill: { color: C.paper }, line: { color, width: 0.75, dashType: "dash" } }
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
        const note = it.highlight && it.type === "period" ? `${fmt(dayNum(endOf(it)) - dayNum(it.start))} days` : "";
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
