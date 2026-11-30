// J1 state-diagram — the legal or administrative states of one instrument and
// the labelled transitions between them. Native shapes on a deterministic
// grid (snake order over at most two rows); geometry and text are editable,
// nothing is data-bound. Transitions between rows that change column share the
// channel between the rows: each takes its own lane, the lane order is the one
// with the fewest crossings, and every trigger label sits on a clear stretch
// of its own line.
import { arr, isoDate, obj, optStr, str } from "../contract";
import { edgesResolve, maxItems, minItems, uniqueLabels } from "../integrity";
import { C, MARK, TYPE, textWidth } from "../primitives";
import type { IntegrityIssue, RenderHelpers, Renderer, TextRun } from "../types";

export interface StateDiagramData {
  asOf: string;
  currentId: string;
  states: { id: string; label: string; note?: string }[];
  transitions: { from: string; to: string; label: string }[];
}

/** Connector colour: one quiet grey step above the border so direction stays legible on plaster. */
const EDGE = MARK.base;

/** Straight line from (x1,y1) to (x2,y2); the arrowhead sits at the end point. */
function seg(
  h: RenderHelpers, name: string, x1: number, y1: number, x2: number, y2: number,
  arrow: boolean,
): void {
  h.line(name, "data", {
    x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
    flipH: x2 < x1, flipV: y2 < y1,
    line: { color: EDGE, width: 0.75, ...(arrow ? { endArrowType: "triangle" } : {}) },
  });
}

/** Polyline through the points; arrowhead on the last segment. */
function path(h: RenderHelpers, name: string, pts: [number, number][]): void {
  for (let i = 0; i < pts.length - 1; i++) {
    seg(h, `${name}-${i}`, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], i === pts.length - 2);
  }
}

/** Longest single word of a label: a trigger label wraps between words, never inside one. */
function longestWord(t: string): string {
  return t.split(/\s+/).reduce((m, w) => (w.length > m.length ? w : m), "");
}

/** Every ordering of 0..n-1, in a fixed (lexicographic) sequence. */
function permutations(n: number): number[][] {
  if (n <= 1) return [Array.from({ length: n }, (_, i) => i)];
  const out: number[][] = [];
  const go = (rest: number[], acc: number[]) => {
    if (!rest.length) { out.push(acc); return; }
    rest.forEach((v, i) => go([...rest.slice(0, i), ...rest.slice(i + 1)], [...acc, v]));
  };
  go(Array.from({ length: n }, (_, i) => i), []);
  return out;
}

interface Pos { r: number; c: number; x: number; y: number; cx: number }
interface Elbow { i: number; label: string; down: boolean; up: Pos; lo: Pos; upId: string; loId: string; xu: number; xl: number; lane: number }

export const stateDiagram: Renderer<StateDiagramData> = {
  id: "state-diagram",
  parse(d) {
    const o = obj(d, "data");
    return {
      asOf: isoDate(o.asOf, "data.asOf"),
      currentId: str(o.currentId, "data.currentId"),
      states: arr(o.states, "data.states").map((x, i) => {
        const r = obj(x, `data.states[${i}]`);
        return {
          id: str(r.id, `data.states[${i}].id`),
          label: str(r.label, `data.states[${i}].label`),
          note: optStr(r.note, `data.states[${i}].note`),
        };
      }),
      transitions: arr(o.transitions, "data.transitions").map((x, i) => {
        const r = obj(x, `data.transitions[${i}]`);
        return {
          from: str(r.from, `data.transitions[${i}].from`),
          to: str(r.to, `data.transitions[${i}].to`),
          label: str(r.label, `data.transitions[${i}].label`),
        };
      }),
    };
  },
  check(d) {
    const ids = d.states.map((s) => s.id);
    const issues: IntegrityIssue[] = [
      ...minItems(d.states.length, 3, "states"),
      ...maxItems(d.states.length, 6, "states"),
      ...uniqueLabels(d.states.map((s) => s.label), "state labels"),
      ...uniqueLabels(ids, "state ids"),
      ...edgesResolve(ids, d.transitions),
    ];
    if (!ids.includes(d.currentId)) {
      issues.push({ rule: "current-state-resolves", message: `current state ${d.currentId} is not a declared state` });
    }
    const seen = new Set<string>();
    for (const t of d.transitions) {
      const k = `${t.from}>${t.to}`;
      if (seen.has(k)) issues.push({ rule: "no-duplicate-edges", message: `transition ${t.from}→${t.to} is declared twice` });
      seen.add(k);
    }
    return issues;
  },
  render(h, d) {
    const A = h.area;
    const n = d.states.length;
    const cols = n <= 3 ? n : Math.ceil(n / 2);
    const rows = Math.ceil(n / cols);
    const cell = new Map<string, { r: number; c: number }>();
    d.states.forEach((s, i) => {
      const r = Math.floor(i / cols);
      const j = i % cols;
      cell.set(s.id, { r, c: r % 2 === 0 ? j : cols - 1 - j });
    });
    const live = d.transitions.map((t, i) => ({ t, i, a: cell.get(t.from), b: cell.get(t.to) }))
      .filter((e): e is { t: StateDiagramData["transitions"][number]; i: number; a: { r: number; c: number }; b: { r: number; c: number } } => !!e.a && !!e.b && e.t.from !== e.t.to);
    const has = (a: string, b: string) => d.transitions.some((t) => t.from === a && t.to === b);

    // Horizontal gap from the longest word a neighbour-to-neighbour label carries; nodes take the rest.
    const sideWords = live.filter((e) => e.a.r === e.b.r && Math.abs(e.a.c - e.b.c) === 1).map((e) => textWidth(longestWord(e.t.label), TYPE.axis) * 1.18 + 0.3);
    const wantGap = Math.min(1.9, Math.max(1.15, ...sideWords));
    const nodeW = Math.max(1.7, Math.min(2.5, (A.w - (cols - 1) * wantGap) / cols));
    const gapX = cols > 1 ? Math.min(2.2, (A.w - cols * nodeW) / (cols - 1)) : 0;
    const terminal = new Set(d.states.filter((s) => !d.transitions.some((t) => t.from === s.id)).map((s) => s.id));
    const noteOf = (s: StateDiagramData["states"][number]): string =>
      [s.note, terminal.has(s.id) ? "End state" : undefined].filter((x): x is string => !!x).join(" · ");
    // Height from the longest wrapped label so a long state name wraps instead of shrinking.
    const tw = nodeW - 0.28;
    const lines = (s: StateDiagramData["states"][number]) => Math.max(1, Math.ceil((textWidth(s.label, TYPE.value, true) * 1.1) / tw));
    const noteLines = (s: StateDiagramData["states"][number]) => (noteOf(s) ? Math.max(1, Math.ceil((textWidth(noteOf(s), TYPE.axis) * 1.08) / tw)) : 0);
    const nodeH = Math.max(0.9, ...d.states.map((s) => 0.34 + lines(s) * 0.21 + noteLines(s) * 0.18));

    // Transitions between non-neighbours of one row run in a lane outside that row.
    const arcs = live.filter((e) => e.a.r === e.b.r && Math.abs(e.a.c - e.b.c) > 1);
    const arcTop = arcs.some((e) => e.a.r === 0);
    const arcBottom = arcs.some((e) => e.a.r === rows - 1 && e.a.r !== 0);
    const laneRoom = 0.56;
    const capH = 0.34; // direct "current state" caption above (or below) the current node
    const curCell = cell.get(d.currentId) ?? { r: 0, c: 0 };
    const capBelow = rows > 1 ? curCell.r === rows - 1 : arcTop;
    const padTop = (arcTop ? laneRoom : 0) + (!capBelow ? capH : 0);
    const padBottom = (arcBottom ? laneRoom : 0) + (capBelow ? capH : 0);
    const rowGap = rows > 1 ? Math.min(2.4, (A.h - padTop - padBottom - rows * nodeH) / (rows - 1)) : 0;
    // A single row sits in the upper part of the area rather than floating at mid-height.
    const top = A.y + padTop + (rows > 1 ? 0 : Math.max(0, (A.h - padTop - padBottom - nodeH) * 0.28));
    const pos = new Map<string, Pos>();
    for (const s of d.states) {
      const g = cell.get(s.id);
      if (!g) continue;
      const x = A.x + g.c * (nodeW + gapX);
      pos.set(s.id, { ...g, x, y: top + g.r * (nodeH + rowGap), cx: x + nodeW / 2 });
    }

    // Nodes: plain rectangles. The current state is the one malachite mark; end states stand on a graphite rule.
    d.states.forEach((s, i) => {
      const p = pos.get(s.id);
      if (!p) return;
      const cur = s.id === d.currentId;
      const end = terminal.has(s.id);
      h.shape(`state-box-${i}`, "data", h.shapes.rect, {
        x: p.x, y: p.y, w: nodeW, h: nodeH,
        fill: { color: cur ? MARK.focus : C.paper },
        line: { color: cur ? MARK.focus : C.borderStrong, width: 0.75 },
      });
      if (end && !cur) {
        h.shape(`state-end-${i}`, "data", h.shapes.rect, {
          x: p.x, y: p.y + nodeH - 0.04, w: nodeW, h: 0.04,
          fill: { color: C.neutralDark }, line: { color: C.neutralDark, width: 0 },
        });
      }
      const note = noteOf(s);
      const runs: TextRun[] = [{ text: s.label, options: { bold: true, fontSize: TYPE.value, color: cur ? C.plate : C.ink, breakLine: !!note } }];
      if (note) runs.push({ text: note, options: { bold: false, fontSize: TYPE.axis, color: cur ? C.plate : C.muted, breakLine: false } });
      h.text(`state-label-${i}`, "label", runs, {
        x: p.x + 0.14, y: p.y, w: tw, h: nodeH - (end && !cur ? 0.04 : 0), align: "left", valign: "middle",
      });
      if (cur) {
        // Direct label instead of a legend: the caption sits on the node it describes.
        const text = `Current state, as of ${d.asOf}`;
        const w = Math.max(nodeW, textWidth(text, TYPE.axis, true) * 1.12 + 0.1);
        const right = p.c === cols - 1 && cols > 1;
        h.text("legend-current", "legend", text, {
          x: right ? p.x + nodeW - w : p.x, y: capBelow ? p.y + nodeH + 0.06 : p.y - capH + 0.02, w, h: capH - 0.08,
          fontSize: TYPE.axis, bold: true, color: MARK.focus, align: right ? "right" : "left", valign: capBelow ? "top" : "bottom",
        });
      }
    });

    const lbl = (id: string, text: string, x: number, y: number, w: number, hh: number, o: Record<string, unknown>) =>
      h.text(id, "label", text, { x, y, w, h: hh, fontSize: TYPE.axis, color: C.ink, ...o });
    const labelH = (text: string, w: number) => Math.max(1, Math.ceil((textWidth(text, TYPE.axis) * 1.1) / Math.max(w, 0.3))) * 0.18 + 0.04;

    // Channel between two rows: elbows first, so straight labels can avoid their lanes.
    const elbowsByGap = new Map<number, Elbow[]>();
    for (const e of live) {
      if (e.a.r === e.b.r || e.a.c === e.b.c) continue;
      const a = pos.get(e.t.from);
      const b = pos.get(e.t.to);
      if (!a || !b) continue;
      const down = b.r > a.r;
      const g = Math.min(a.r, b.r);
      const list = elbowsByGap.get(g) ?? [];
      list.push({ i: e.i, label: e.t.label, down, up: down ? a : b, lo: down ? b : a, upId: down ? e.t.from : e.t.to, loId: down ? e.t.to : e.t.from, xu: 0, xl: 0, lane: 0 });
      elbowsByGap.set(g, list);
    }
    const half = nodeW / 2;
    const base = Math.min(0.44, half - 0.2);
    for (const list of elbowsByGap.values()) {
      // Ports: on each node side the farthest partner takes the outermost port, so same-side elbows nest.
      const port = (key: "up" | "lo") => {
        const ids = [...new Set(list.map((e) => (key === "up" ? e.upId : e.loId)))];
        for (const id of ids) {
          const mine = list.filter((e) => (key === "up" ? e.upId : e.loId) === id);
          for (const sgn of [-1, 1]) {
            const side = mine
              .filter((e) => Math.sign((key === "up" ? e.lo.cx : e.up.cx) - (key === "up" ? e.up.cx : e.lo.cx)) === sgn)
              .sort((p, q) => Math.abs((key === "up" ? p.lo.cx : p.up.cx) - (key === "up" ? p.up.cx : p.lo.cx)) - Math.abs((key === "up" ? q.lo.cx : q.up.cx) - (key === "up" ? q.up.cx : q.lo.cx)) || p.i - q.i);
            const step = side.length > 1 ? Math.min(0.26, (half - 0.14 - base) / (side.length - 1)) : 0;
            side.forEach((e, k) => {
              const x = (key === "up" ? e.up.cx : e.lo.cx) + sgn * (base + k * step);
              if (key === "up") e.xu = x; else e.xl = x;
            });
          }
        }
      };
      port("up");
      port("lo");
      // Lane order with the fewest crossings (exhaustive for the handful a six-state diagram can hold).
      const span = (e: Elbow): [number, number] => [Math.min(e.xu, e.xl), Math.max(e.xu, e.xl)];
      const inside = (x: number, e: Elbow) => x > span(e)[0] + 0.001 && x < span(e)[1] - 0.001;
      const cost = (order: number[]) => {
        let k = 0;
        for (let p = 0; p < list.length; p++) for (let q = 0; q < list.length; q++) {
          if (p === q) continue;
          const e = list[p];
          const f = list[q];
          if (inside(e.xu, f) && order[q] < order[p]) k += 1;
          if (inside(e.xl, f) && order[q] > order[p]) k += 1;
        }
        return k;
      };
      let best = list.map((_, k) => k);
      if (list.length <= 6) {
        let bestCost = cost(best);
        for (const perm of permutations(list.length)) {
          const k = cost(perm);
          if (k < bestCost) { best = perm; bestCost = k; }
        }
      }
      list.forEach((e, k) => { e.lane = best[k]; });
    }

    // Straight transitions.
    const straightV: { x: number; g: number }[] = [];
    live.forEach((e) => {
      const a = pos.get(e.t.from);
      const b = pos.get(e.t.to);
      if (!a || !b) return;
      const name = `edge-${e.i}`;
      const pair = has(e.t.to, e.t.from);
      if (a.r === b.r && Math.abs(a.c - b.c) === 1) {
        const dir = b.c > a.c ? 1 : -1;
        const off = pair ? (dir > 0 ? -0.14 : 0.14) : 0;
        const y = a.y + nodeH / 2 + off;
        const xa = dir > 0 ? a.x + nodeW : a.x;
        const xb = dir > 0 ? b.x : b.x + nodeW;
        seg(h, name, xa, y, xb, y, true);
        const lw = gapX - 0.2;
        const lh = labelH(e.t.label, lw);
        lbl(`${name}-label`, e.t.label, Math.min(xa, xb) + 0.08, off <= 0 ? y - lh - 0.05 : y + 0.06, lw, lh, {
          align: "center", valign: off <= 0 ? "bottom" : "top",
        });
      } else if (a.r === b.r) {
        // Non-neighbours of one row: out through the far corner, along a lane outside the row, back in.
        const dir = b.c > a.c ? 1 : -1;
        const above = a.r === 0;
        const yNode = above ? a.y : a.y + nodeH;
        const yLane = above ? a.y - (capBelow ? 0 : capH) - 0.2 : a.y + nodeH + (capBelow ? capH : 0) + 0.2;
        const off = pair ? (dir > 0 ? 0.12 : -0.12) : 0;
        const xa = a.cx + dir * (half - 0.3) + off;
        const xb = b.cx - dir * (half - 0.3) + off;
        const yl = yLane + (above ? -1 : 1) * (pair && dir < 0 ? 0.12 : 0);
        path(h, name, [[xa, yNode], [xa, yl], [xb, yl], [xb, yNode]]);
        const lw = Math.abs(xb - xa) - 0.2;
        const lh = labelH(e.t.label, lw);
        lbl(`${name}-label`, e.t.label, Math.min(xa, xb) + 0.1, above ? yl - lh - 0.04 : yl + 0.05, lw, lh, {
          align: "center", valign: above ? "bottom" : "top",
        });
      } else if (a.c === b.c) {
        const dir = b.r > a.r ? 1 : -1;
        const off = pair ? (dir > 0 ? -0.14 : 0.14) : 0;
        const x = a.cx + off;
        const ya = dir > 0 ? a.y + nodeH : a.y;
        const yb = dir > 0 ? b.y : b.y + nodeH;
        seg(h, name, x, ya, x, yb, true);
        straightV.push({ x, g: Math.min(a.r, b.r) });
      }
    });

    // Elbow geometry, then every label in the channel on a stretch that nothing else runs through.
    for (const [g, list] of elbowsByGap) {
      const gapTop = top + g * (nodeH + rowGap) + nodeH;
      const gapBot = gapTop + rowGap;
      const m = list.length;
      const step = m > 1 ? Math.min(0.62, (rowGap - 0.8) / (m - 1)) : 0;
      const first = gapTop + (rowGap - (m - 1) * step) / 2 + 0.1;
      const laneY = (e: Elbow) => first + e.lane * step;
      const verticals: { x: number; y0: number; y1: number; owner: number }[] = [
        ...straightV.filter((v) => v.g === g).map((v) => ({ x: v.x, y0: gapTop, y1: gapBot, owner: -1 })),
        ...list.flatMap((e) => [
          { x: e.xu, y0: gapTop, y1: laneY(e), owner: e.i },
          { x: e.xl, y0: laneY(e), y1: gapBot, owner: e.i },
        ]),
      ];
      for (const e of list) {
        const y = laneY(e);
        const name = `edge-${e.i}`;
        if (e.down) path(h, name, [[e.xu, gapTop], [e.xu, y], [e.xl, y], [e.xl, gapBot]]);
        else path(h, name, [[e.xl, gapBot], [e.xl, y], [e.xu, y], [e.xu, gapTop]]);
        // Longest stretch of the lane that no other vertical crosses at label height.
        const x0 = Math.min(e.xu, e.xl);
        const x1 = Math.max(e.xu, e.xl);
        const cuts = verticals
          .filter((v) => v.owner !== e.i && v.x > x0 + 0.01 && v.x < x1 - 0.01 && v.y0 < y - 0.02 && v.y1 > y - 0.36)
          .map((v) => v.x).sort((p, q) => p - q);
        const stops = [x0, ...cuts, x1];
        let bi = 0;
        for (let k = 1; k < stops.length - 1; k++) if (stops[k + 1] - stops[k] > stops[bi + 1] - stops[bi] + 0.001) bi = k;
        const lw = Math.max(0.5, stops[bi + 1] - stops[bi] - 0.16);
        const lh = labelH(e.label, lw);
        lbl(`${name}-label`, e.label, stops[bi] + 0.08, y - lh - 0.04, lw, lh, { align: "center", valign: "bottom" });
      }
    }
    live.forEach((e) => {
      const a = pos.get(e.t.from);
      const b = pos.get(e.t.to);
      if (!a || !b || a.c !== b.c || a.r === b.r) return;
      const name = `edge-${e.i}`;
      const dir = b.r > a.r ? 1 : -1;
      const pair = has(e.t.to, e.t.from);
      const off = pair ? (dir > 0 ? -0.14 : 0.14) : 0;
      const x = a.cx + off;
      const g = Math.min(a.r, b.r);
      const gapTop = top + g * (nodeH + rowGap) + nodeH;
      const gapBot = gapTop + rowGap;
      const left = off < 0;
      // Room beside the line: to the node edge in an outer column, across the gap elsewhere.
      const room = half - 0.12 + ((left ? a.c === 0 : a.c === cols - 1) ? 0 : gapX - 0.1);
      const lw = Math.max(0.9, Math.min(1.9, room, textWidth(e.t.label, TYPE.axis) * 1.12 + 0.06));
      const lx = left ? x - 0.1 - lw : x + 0.1;
      // Sit in the tallest band of the channel that no elbow lane or elbow drop passes through beside this line.
      const list = elbowsByGap.get(g) ?? [];
      const m = list.length;
      const step = m > 1 ? Math.min(0.62, (rowGap - 0.8) / (m - 1)) : 0;
      const first = gapTop + (rowGap - (m - 1) * step) / 2 + 0.1;
      const hit = (p0: number, p1: number) => p0 < lx + lw + 0.04 && p1 > lx - 0.04;
      const blocked: [number, number][] = [];
      for (const el of list) {
        const y = first + el.lane * step;
        if (hit(Math.min(el.xu, el.xl), Math.max(el.xu, el.xl))) blocked.push([y - 0.04, y + 0.04]);
        if (hit(el.xu, el.xu)) blocked.push([gapTop, y]);
        if (hit(el.xl, el.xl)) blocked.push([y, gapBot]);
      }
      blocked.sort((p, q) => p[0] - q[0]);
      let bestTop = gapTop + 0.06;
      let bestLen = 0;
      let cursor = gapTop + 0.06;
      for (const [b0, b1] of [...blocked, [gapBot - 0.06, gapBot] as [number, number]]) {
        if (b0 - cursor > bestLen) { bestLen = b0 - cursor; bestTop = cursor; }
        cursor = Math.max(cursor, b1);
      }
      const lh = Math.min(labelH(e.t.label, lw), Math.max(0.22, bestLen));
      lbl(`${name}-label`, e.t.label, lx, bestTop + (bestLen - lh) / 2, lw, lh, { align: left ? "right" : "left", valign: "middle" });
    });
  },
};
