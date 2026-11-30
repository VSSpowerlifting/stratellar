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
/** Lines a label needs at `pt` in a box `w` inches wide: greedy word wrap with 10% slack, never inside a word. */
function wrap(text: string, pt: number, w: number, bold = false): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && textWidth(next, pt, bold) * 1.1 > w) { out.push(line); line = word; } else line = next;
  }
  if (line) out.push(line);
  return out.length ? out : [""];
}

interface Pos { r: number; c: number; x: number; y: number; cx: number }
interface Elbow {
  i: number; label: string; down: boolean; up: Pos; lo: Pos; upId: string; loId: string;
  xu: number; xl: number; lane: number;
  /** Label box: the clear stretch of the lane it stands on. */
  lx: number; lw: number; lh: number;
}
type Edge = { t: { from: string; to: string; label: string }; i: number; a: { r: number; c: number }; b: { r: number; c: number } };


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
    const live: Edge[] = d.transitions
      .map((t, i) => ({ t, i, a: cell.get(t.from), b: cell.get(t.to) }))
      .filter((e): e is Edge => !!e.a && !!e.b && e.t.from !== e.t.to);
    const has = (a: string, b: string) => d.transitions.some((t) => t.from === a && t.to === b);
    const terminal = new Set(d.states.filter((s) => !d.transitions.some((t) => t.from === s.id)).map((s) => s.id));
    const LINE_V = 0.215; // 13 pt line pitch
    const LINE_A = 0.18; // 11 pt line pitch
    const labelH = (text: string, w: number) => wrap(text, TYPE.axis, Math.max(w, 0.3)).length * LINE_A + 0.04;

    // Horizontal: the gap between neighbours fits the longest word a side label carries; nodes take the rest.
    const side = live.filter((e) => e.a.r === e.b.r && Math.abs(e.a.c - e.b.c) === 1);
    const wantGap = Math.min(1.9, Math.max(1.15, ...side.map((e) => textWidth(longestWord(e.t.label), TYPE.axis) * 1.18 + 0.3)));
    const nodeW = Math.min(3, cols > 1 ? (A.w - (cols - 1) * wantGap) / cols : A.w * 0.34);
    const gapX = cols > 1 ? Math.min(2.4, (A.w - cols * nodeW) / (cols - 1)) : 0;
    const half = nodeW / 2;
    const pad = 0.15;
    const tw = nodeW - 2 * pad;
    const pos = new Map<string, Pos>();
    for (const s of d.states) {
      const g = cell.get(s.id);
      if (!g) continue;
      const x = A.x + g.c * (nodeW + gapX);
      pos.set(s.id, { ...g, x, y: 0, cx: x + half });
    }

    // Channel between the rows: every transition that changes row and column takes an elbow lane.
    const elbows: Elbow[] = [];
    for (const e of live) {
      if (e.a.r === e.b.r || e.a.c === e.b.c) continue;
      const a = pos.get(e.t.from);
      const b = pos.get(e.t.to);
      if (!a || !b) continue;
      const down = b.r > a.r;
      elbows.push({
        i: e.i, label: e.t.label, down, up: down ? a : b, lo: down ? b : a, upId: down ? e.t.from : e.t.to, loId: down ? e.t.to : e.t.from,
        xu: 0, xl: 0, lane: 0, lx: 0, lw: 0, lh: 0,
      });
    }
    const base = Math.min(0.44, half - 0.2);
    // Ports: on each node side the farthest partner takes the outermost port, so a fan of elbows nests.
    // Two elbows between the same pair of states run parallel: the tie breaks in opposite senses on the
    // upper and the lower node, because nested elbows between one pair always cross once.
    const port = (key: "up" | "lo") => {
      const me = (e: Elbow) => (key === "up" ? e.up : e.lo);
      const other = (e: Elbow) => (key === "up" ? e.lo : e.up);
      for (const id of new Set(elbows.map((e) => (key === "up" ? e.upId : e.loId)))) {
        const mine = elbows.filter((e) => (key === "up" ? e.upId : e.loId) === id);
        for (const sgn of [-1, 1]) {
          const list = mine
            .filter((e) => Math.sign(other(e).cx - me(e).cx) === sgn)
            .sort((p, q) => Math.abs(other(p).cx - me(p).cx) - Math.abs(other(q).cx - me(q).cx) || (key === "up" ? 1 : -1) * (p.i - q.i));
          const step = list.length > 1 ? Math.min(0.26, (half - 0.14 - base) / (list.length - 1)) : 0;
          list.forEach((e, k) => {
            const x = me(e).cx + sgn * (base + k * step);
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
      for (let p = 0; p < elbows.length; p++) for (let q = 0; q < elbows.length; q++) {
        if (p === q) continue;
        if (inside(elbows[p].xu, elbows[q]) && order[q] < order[p]) k += 1;
        if (inside(elbows[p].xl, elbows[q]) && order[q] > order[p]) k += 1;
      }
      return k;
    };
    let best = elbows.map((_, k) => k);
    if (elbows.length <= 6) {
      let bestCost = cost(best);
      for (const perm of permutations(elbows.length)) {
        const k = cost(perm);
        if (k < bestCost) { best = perm; bestCost = k; }
      }
    }
    elbows.forEach((e, k) => { e.lane = best[k]; });
    const byLane = [...elbows].sort((p, q) => p.lane - q.lane);

    // Straight verticals (same column, other row), with their label boxes beside the line.
    const verticals = live.filter((e) => e.a.c === e.b.c && e.a.r !== e.b.r).map((e) => {
      const a = pos.get(e.t.from) as Pos;
      const dir = e.b.r > e.a.r ? 1 : -1;
      const off = has(e.t.to, e.t.from) ? (dir > 0 ? -0.14 : 0.14) : 0;
      const x = a.cx + off;
      const left = off < 0;
      const room = half - 0.12 + ((left ? e.a.c === 0 : e.a.c === cols - 1) ? 0 : gapX - 0.1);
      const lw = Math.max(0.9, Math.min(1.9, room, textWidth(e.t.label, TYPE.axis) * 1.12 + 0.06));
      return { e, dir, x, left, lw, lx: left ? x - 0.1 - lw : x + 0.1, lh: labelH(e.t.label, lw) };
    });

    // Each elbow label stands on the longest stretch of its own lane that no other line crosses at label
    // height. Which lines cross is fixed by the lane order alone: an elbow on a lower lane crosses with its
    // upper drop, one on a higher lane with its lower drop, and every straight vertical crosses.
    // The stretch may run past the lane's corner at its lower drop, which leaves the strip above the lane,
    // so a long label can stay on one line; its own upper drop, every straight vertical and its label
    // column, and the area edges stop it.
    for (const e of elbows) {
      const [x0, x1] = span(e);
      const edges: [number, number][] = [[-1e3, A.x], [A.x + A.w, 1e3], [e.xu, e.xu]];
      const blocks: [number, number][] = [
        ...edges,
        ...verticals.flatMap((v): [number, number][] => [[v.x, v.x], [v.lx, v.lx + v.lw]]),
        ...elbows.filter((f) => f !== e).flatMap((f): [number, number][] => (f.lane > e.lane ? [[f.xu, f.xu]] : f.lane < e.lane ? [[f.xl, f.xl]] : [])),
      ].sort((p, q) => p[0] - q[0]);
      const free: [number, number][] = [];
      let c0 = -1e3;
      for (const [b0, b1] of blocks) {
        if (b0 > c0 + 0.001) free.push([c0, b0]);
        c0 = Math.max(c0, b1);
      }
      const overlap = (f: [number, number]) => Math.min(f[1], x1) - Math.max(f[0], x0);
      const need = Math.min(0.4, (x1 - x0) * 0.5);
      const fit = free.filter((f) => overlap(f) >= need && f[1] - f[0] > 0.6);
      const pool = fit.length ? fit : [[x0, x1] as [number, number]];
      const lines = (f: [number, number]) => wrap(e.label, TYPE.axis, f[1] - f[0] - 0.16).length;
      const pick = pool.reduce((b, f) => (lines(f) < lines(b) || (lines(f) === lines(b) && overlap(f) > overlap(b)) ? f : b));
      const room = pick[1] - pick[0] - 0.16;
      e.lw = Math.max(0.6, Math.min(room, textWidth(e.label, TYPE.axis) * 1.1 + 0.1));
      const mid = (Math.max(pick[0], x0) + Math.min(pick[1], x1)) / 2;
      e.lx = Math.min(pick[1] - 0.08 - e.lw, Math.max(pick[0] + 0.08, mid - e.lw / 2));
      e.lh = labelH(e.label, e.lw);
    }

    // Same-row transitions that skip a state run in a lane outside that row.
    const arcs = live.filter((e) => e.a.r === e.b.r && Math.abs(e.a.c - e.b.c) > 1).map((e) => {
      const a = pos.get(e.t.from) as Pos;
      const b = pos.get(e.t.to) as Pos;
      const dir = b.c > a.c ? 1 : -1;
      const off = has(e.t.to, e.t.from) ? (dir > 0 ? 0.12 : -0.12) : 0;
      const xa = a.cx + dir * (half - 0.3) + off;
      const xb = b.cx - dir * (half - 0.3) + off;
      const lw = Math.abs(xb - xa) - 0.2;
      return { e, a, b, dir, xa, xb, above: e.a.r === 0, lw, lh: labelH(e.t.label, lw), inner: off !== 0 && dir < 0 };
    });
    const arcRoom = (above: boolean) => Math.max(0, ...arcs.filter((q) => q.above === above).map((q) => q.lh + 0.3 + (q.inner ? 0.12 : 0)));

    // Neighbours in one row: the arrow sits at the row's centre unless its label needs more room above it
    // (or, for a reciprocal pair, the lower label more room below), so a short row still holds its labels.
    const sideLh = (e: Edge) => labelH(e.t.label, gapX - 0.2);
    const sideBack = (e: Edge) => side.find((f) => f.t.from === e.t.to && f.t.to === e.t.from);
    const sideSpec = (e: Edge) => {
      const back = sideBack(e);
      if (!back) return { lhU: sideLh(e), lhL: 0, recip: false };
      const fwd = e.b.c > e.a.c ? e : back;
      return { lhU: sideLh(fwd), lhL: sideLh(fwd === e ? back : e), recip: true };
    };
    const sideNeed = (e: Edge) => { const q = sideSpec(e); return q.recip ? q.lhU + q.lhL + 0.52 : q.lhU + 0.38; };
    const sideCentre = (e: Edge, top: number, H: number) => {
      const q = sideSpec(e);
      const lo = top + q.lhU + 0.11 + (q.recip ? 0.14 : 0);
      const hi = top + H - (q.recip ? q.lhL + 0.27 : 0.26);
      return Math.min(hi, Math.max(lo, top + H / 2));
    };

    // The "current state" caption is a direct label. It stands outside the diagram on a side no lane uses,
    // and moves inside the malachite box when both outer sides carry a lane.
    const curCell = cell.get(d.currentId) ?? { r: 0, c: 0 };
    const capText = `Current state, as of ${d.asOf}`;
    const capH = 0.34;
    const outerTop = curCell.r === 0 && !arcs.some((q) => q.above);
    const outerBottom = curCell.r === rows - 1 && !arcs.some((q) => !q.above);
    let capMode: "above" | "below" | "beside" | "inside" =
      rows > 1 && curCell.r === rows - 1 ? (outerBottom ? "below" : outerTop ? "above" : "inside")
        : outerTop ? "above" : outerBottom ? "below" : "inside";
    // With a lane on the outer side, the caption can still stand on the box's outer edge beside the lane's
    // drop, inside the band the lane already reserves; it moves into the box only when that stretch is too short.
    let capSpot = { x: 0, w: 0, above: true, right: false };
    const curPos = pos.get(d.currentId);
    if (capMode === "inside" && curPos) {
      const sides = [...(curCell.r === 0 ? [true] : []), ...(curCell.r === rows - 1 ? [false] : [])];
      for (const above of sides) {
        const b0 = curPos.x;
        const b1 = curPos.x + nodeW;
        const blocked = arcs.filter((q) => q.above === above)
          .map((q): [number, number] => [Math.min(q.xa, q.xb) - 0.1, Math.max(q.xa, q.xb) + 0.1])
          .filter(([l, r]) => r > b0 && l < b1).sort((p, q) => p[0] - q[0]);
        let best: [number, number] = [b0, b0];
        let c0 = b0;
        for (const [l, r] of [...blocked, [b1, b1] as [number, number]]) {
          if (Math.min(l, b1) - c0 > best[1] - best[0]) best = [c0, Math.min(l, b1)];
          c0 = Math.max(c0, r);
        }
        const w = best[1] - best[0] - 0.04;
        const band = arcRoom(above);
        if (w > 0.8 && wrap(capText, TYPE.axis, w, true).length * LINE_A + 0.06 <= band - 0.06) {
          capMode = "beside";
          capSpot = { x: best[0] + 0.02, w, above, right: best[1] >= b1 - 0.001 && best[0] > b0 + 0.001 };
          break;
        }
      }
    }

    // Vertical budget. The channel is reserved first, from the labels it must hold; the nodes take the
    // rest up to a comfortable height, and any surplus opens the channel so the rows read as one block.
    const noteLines = (s: StateDiagramData["states"][number]) => [
      ...(s.note ? s.note.split(/(?<=;)\s+/) : []).flatMap((part) => wrap(part, TYPE.axis, tw)),
      ...(terminal.has(s.id) ? ["End state"] : []),
    ];
    const capLines = wrap(capText, TYPE.axis, tw, true).length;
    // Height each row needs: its tallest state, and room above and below the centre for a side label.
    const rowNeed = (pt: number) => Array.from({ length: rows }, (_, r) => Math.max(
      0.8,
      ...d.states.filter((s) => cell.get(s.id)?.r === r).map((s) =>
        0.3 + wrap(s.label, pt, tw, true).length * (pt === TYPE.value ? LINE_V : 0.2) + noteLines(s).length * LINE_A
        + (capMode === "inside" && s.id === d.currentId ? capLines * LINE_A + 0.1 : 0)),
      ...side.filter((e) => e.a.r === r).map(sideNeed),
    ));
    const bandOf = (e: Elbow) => e.lh + 0.16;
    const elbowNeed = elbows.length ? 0.12 + byLane.reduce((s, e) => s + bandOf(e), 0) + 0.24 : 0;
    let chanNeed = rows > 1 ? Math.max(0.75, elbowNeed, ...verticals.map((v) => v.lh + 0.5)) : 0;
    const padTop = arcRoom(true) + (capMode === "above" ? capH : 0);
    const padBottom = arcRoom(false) + (capMode === "below" ? capH : 0);
    const room = A.h - padTop - padBottom;
    // Overflow order: state names drop to 12 pt, then the channel gives up its spare clearance. The
    // diagram never runs past the area; a lifecycle denser than that crowds its channel and should be
    // split or tabled.
    let labelSize: number = TYPE.value;
    let rowH = rowNeed(TYPE.value);
    const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
    if (sum(rowH) + (rows - 1) * chanNeed > room) { labelSize = TYPE.label; rowH = rowNeed(TYPE.label); }
    if (rows > 1) chanNeed = Math.max(0.5, Math.min(chanNeed, room - sum(rowH)));
    // Spare height: rows grow evenly to a comfortable height; what is left opens the channel.
    // Short rows are filled toward 1.3 in from the slack only, so the block never outgrows the area.
    for (let k = 0; k < rows; k++) {
      const slack = room - (rows - 1) * chanNeed - sum(rowH);
      const short = rowH.filter((v) => v < 1.3 - 0.001).length;
      if (slack < 0.001 || short === 0) break;
      rowH = rowH.map((v) => (v < 1.3 - 0.001 ? Math.min(1.3, v + slack / short) : v));
    }
    const rowGap = rows > 1 ? Math.max(chanNeed, room - sum(rowH)) : 0;
    const top = A.y + padTop + (rows > 1 ? 0 : Math.max(0, (room - rowH[0]) * 0.28));
    const rowY = rowH.map((_, r) => top + sum(rowH.slice(0, r)) + r * rowGap);
    for (const p of pos.values()) p.y = rowY[p.r];
    const hOf = (p: Pos) => rowH[p.r];
    const gapTop = top + rowH[0];
    const gapBot = gapTop + rowGap;
    // Lanes keep their label bands; when the channel had to give up clearance, the bands compress evenly.
    const squeeze = elbowNeed > rowGap ? (rowGap - 0.24) / (elbowNeed - 0.24) : 1;
    const spare = Math.max(0, rowGap - elbowNeed) / (elbows.length + 1);
    const laneY = new Map<Elbow, number>();
    let cursor = gapTop + 0.12 * squeeze;
    for (const e of byLane) {
      cursor += spare + bandOf(e) * squeeze;
      laneY.set(e, cursor - 0.06);
    }

    // Nodes: plain rectangles. The current state is the one malachite mark; end states stand on a graphite rule.
    d.states.forEach((s, i) => {
      const p = pos.get(s.id);
      if (!p) return;
      const cur = s.id === d.currentId;
      const end = terminal.has(s.id);
      const nodeH = hOf(p);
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
      const notes = noteLines(s);
      const runs: TextRun[] = [{ text: s.label, options: { bold: true, fontSize: labelSize, color: cur ? C.plate : C.ink, breakLine: notes.length > 0 } }];
      notes.forEach((t, k) => runs.push({ text: t, options: { fontSize: TYPE.axis, color: cur ? C.plate : C.muted, breakLine: k < notes.length - 1 } }));
      const capIn = cur && capMode === "inside";
      if (capIn) {
        h.text("legend-current", "legend", capText, {
          x: p.x + pad, y: p.y + 0.1, w: tw, h: 0.24, fontSize: TYPE.axis, bold: true, color: C.plate, valign: "top",
        });
      }
      const ty = p.y + (capIn ? 0.32 : 0);
      h.text(`state-label-${i}`, "label", runs, {
        x: p.x + pad, y: ty, w: tw, h: p.y + nodeH - (end && !cur ? 0.04 : 0) - ty, align: "left", valign: "middle", paraSpaceBefore: 0,
      });
      if (cur && capMode === "beside") {
        const band = arcRoom(capSpot.above);
        h.text("legend-current", "legend", capText, {
          x: capSpot.x, y: capSpot.above ? p.y - band + 0.04 : p.y + nodeH + 0.04, w: capSpot.w, h: band - 0.08,
          fontSize: TYPE.axis, bold: true, color: MARK.focus, align: capSpot.right ? "right" : "left", valign: capSpot.above ? "bottom" : "top",
        });
      } else if (cur && !capIn) {
        const w = Math.max(nodeW, textWidth(capText, TYPE.axis, true) * 1.12 + 0.1);
        const right = p.c === cols - 1 && cols > 1;
        h.text("legend-current", "legend", capText, {
          x: right ? p.x + nodeW - w : p.x, y: capMode === "below" ? p.y + nodeH + 0.06 : p.y - capH + 0.02, w, h: capH - 0.08,
          fontSize: TYPE.axis, bold: true, color: MARK.focus, align: right ? "right" : "left", valign: capMode === "below" ? "top" : "bottom",
        });
      }
    });

    const lbl = (id: string, text: string, x: number, y: number, w: number, hh: number, o: Record<string, unknown>) =>
      h.text(id, "label", text, { x, y, w, h: hh, fontSize: TYPE.axis, color: C.ink, ...o });

    // Neighbours in one row: a level arrow through the gap; a reciprocal pair splits above and below the centre.
    for (const e of side) {
      const a = pos.get(e.t.from) as Pos;
      const b = pos.get(e.t.to) as Pos;
      const name = `edge-${e.i}`;
      const dir = b.c > a.c ? 1 : -1;
      const off = has(e.t.to, e.t.from) ? (dir > 0 ? -0.14 : 0.14) : 0;
      const y = sideCentre(e, a.y, hOf(a)) + off;
      const xa = dir > 0 ? a.x + nodeW : a.x;
      const xb = dir > 0 ? b.x : b.x + nodeW;
      seg(h, name, xa, y, xb, y, true);
      const lw = gapX - 0.2;
      const lh = labelH(e.t.label, lw);
      lbl(`${name}-label`, e.t.label, Math.min(xa, xb) + 0.1, off <= 0 ? y - lh - 0.05 : y + 0.06, lw, lh, {
        align: "center", valign: off <= 0 ? "bottom" : "top",
      });
    }

    // Same-row transitions that skip a state: out through the node's far side, along the outer lane, back in.
    for (const q of arcs) {
      const name = `edge-${q.e.i}`;
      const yNode = q.above ? q.a.y : q.a.y + hOf(q.a);
      const yl = q.above ? q.a.y - 0.22 - (q.inner ? 0.12 : 0) : yNode + 0.22 + (q.inner ? 0.12 : 0);
      path(h, name, [[q.xa, yNode], [q.xa, yl], [q.xb, yl], [q.xb, yNode]]);
      lbl(`${name}-label`, q.e.t.label, Math.min(q.xa, q.xb) + 0.1, q.above ? yl - q.lh - 0.04 : yl + 0.05, q.lw, q.lh, {
        align: "center", valign: q.above ? "bottom" : "top",
      });
    }

    // Elbows through the channel, each label on its own clear stretch above its lane.
    for (const e of elbows) {
      const y = laneY.get(e) as number;
      const name = `edge-${e.i}`;
      if (e.down) path(h, name, [[e.xu, gapTop], [e.xu, y], [e.xl, y], [e.xl, gapBot]]);
      else path(h, name, [[e.xl, gapBot], [e.xl, y], [e.xu, y], [e.xu, gapTop]]);
      lbl(`${name}-label`, e.label, e.lx, y - e.lh - 0.04, e.lw, e.lh, { align: "center", valign: "bottom" });
    }

    // Straight verticals, each label in the tallest band beside its line that no lane or drop passes through.
    for (const v of verticals) {
      const name = `edge-${v.e.i}`;
      const ya = v.dir > 0 ? gapTop : gapBot;
      const yb = v.dir > 0 ? gapBot : gapTop;
      seg(h, name, v.x, ya, v.x, yb, true);
      const hit = (p0: number, p1: number) => p0 < v.lx + v.lw + 0.04 && p1 > v.lx - 0.04;
      const blocked: [number, number][] = [];
      for (const el of elbows) {
        const y = laneY.get(el) as number;
        if (hit(Math.min(el.xu, el.xl), Math.max(el.xu, el.xl))) blocked.push([y - 0.06, y + 0.04]);
        if (hit(el.lx, el.lx + el.lw)) blocked.push([y - el.lh - 0.08, y]);
        if (hit(el.xu, el.xu)) blocked.push([gapTop, y]);
        if (hit(el.xl, el.xl)) blocked.push([y, gapBot]);
      }
      blocked.sort((p, q) => p[0] - q[0]);
      let bestTop = gapTop + 0.08;
      let bestLen = 0;
      let c0 = gapTop + 0.08;
      for (const [b0, b1] of [...blocked, [gapBot - 0.2, gapBot] as [number, number]]) {
        if (b0 - c0 > bestLen) { bestLen = b0 - c0; bestTop = c0; }
        c0 = Math.max(c0, b1);
      }
      const lh = Math.min(v.lh, Math.max(0.22, bestLen));
      lbl(`${name}-label`, v.e.t.label, v.lx, bestTop + (bestLen - lh) / 2, v.lw, lh, { align: v.left ? "right" : "left", valign: "middle" });
    }
  },
};
