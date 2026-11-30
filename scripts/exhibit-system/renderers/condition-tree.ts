// J2 condition-tree — a decision or eligibility tree. Each condition is a question
// standing on its own rule; a decision point splits the rule into named branches;
// every outcome ends in one aligned column on the right. A condition shares the
// row of its first branch, so a run of sequential tests reads as one line.
// Native shapes; geometry and text are editable, nothing is data-bound.
// Opt-in `form: "rows"` lists the outcomes instead, as a native table of
// outcome and the evidence each needs, the highlighted outcome first; it draws
// no connectors, branch labels, legend or node boxes.
import { arr, obj, oneOf, optStr, str } from "../contract";
import { edgesResolve, maxItems, minItems, uniqueLabels } from "../integrity";
import { C, MARK, ROW_RULE, TYPE, legendItem, textWidth } from "../primitives";
import type { IntegrityIssue, RenderHelpers, Renderer, TableCell } from "../types";

const KINDS = ["condition", "outcome"] as const;
const FORMS = ["tree", "rows"] as const;
/** Longest outcome note the rows form sets without crowding its row. */
export const NOTE_LIMIT = 230;

export interface TreeNode {
  id: string;
  label: string;
  kind: (typeof KINDS)[number];
  branches: { label: string; to: string }[];
  /** Rows form only: the evidence or condition that leads to this outcome. */
  note?: string;
}
export interface ConditionTreeData {
  /** Outcome whose route from the root is highlighted (the single accent). */
  highlightOutcomeId?: string;
  /** "tree" (default) draws the tree; "rows" lists outcomes with their notes. */
  form: (typeof FORMS)[number];
  /** The first node is the root. */
  nodes: TreeNode[];
}

const MAX_DEPTH = 4;

/** Depth of each node from the root, or null where the structure is not a tree. */
function walk(d: ConditionTreeData): { depth: Map<string, number>; parent: Map<string, string>; issues: IntegrityIssue[] } {
  const byId = new Map(d.nodes.map((n) => [n.id, n]));
  const depth = new Map<string, number>();
  const parent = new Map<string, string>();
  const issues: IntegrityIssue[] = [];
  const visit = (id: string, dep: number, trail: string[]) => {
    if (trail.includes(id)) {
      issues.push({ rule: "tree-structure", message: `cycle through ${id}` });
      return;
    }
    if (depth.has(id)) {
      issues.push({ rule: "tree-structure", message: `${id} is reached by more than one branch` });
      return;
    }
    depth.set(id, dep);
    for (const b of byId.get(id)?.branches ?? []) {
      if (!byId.has(b.to)) continue;
      parent.set(b.to, id);
      visit(b.to, dep + 1, [...trail, id]);
    }
  };
  if (d.nodes.length) visit(d.nodes[0].id, 0, []);
  for (const n of d.nodes) {
    if (!depth.has(n.id)) issues.push({ rule: "tree-structure", message: `${n.id} is not reachable from the root` });
  }
  return { depth, parent, issues };
}

/** Off-route connector: one quiet grey step above the border so long leaders stay legible on plaster. */
const EDGE = MARK.base;

function seg(h: RenderHelpers, name: string, x1: number, y1: number, x2: number, y2: number, accent: boolean): void {
  h.line(name, "data", {
    x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
    flipH: x2 < x1, flipV: y2 < y1,
    line: { color: accent ? MARK.focus : EDGE, width: accent ? 1.75 : 0.75 },
  });
}

/** Lines a label needs at `pt` in a box `w` inches wide (deterministic estimate with 10% slack). */
function linesFor(text: string, pt: number, w: number, bold = false): number {
  return Math.max(1, Math.ceil((textWidth(text, pt, bold) * 1.1) / Math.max(w, 0.2)));
}

export const conditionTree: Renderer<ConditionTreeData> = {
  id: "condition-tree",
  parse(d) {
    const o = obj(d, "data");
    return {
      highlightOutcomeId: optStr(o.highlightOutcomeId, "data.highlightOutcomeId"),
      form: o.form === undefined ? "tree" : oneOf(o.form, FORMS, "data.form"),
      nodes: arr(o.nodes, "data.nodes").map((x, i) => {
        const r = obj(x, `data.nodes[${i}]`);
        return {
          id: str(r.id, `data.nodes[${i}].id`),
          label: str(r.label, `data.nodes[${i}].label`),
          kind: oneOf(r.kind, KINDS, `data.nodes[${i}].kind`),
          note: optStr(r.note, `data.nodes[${i}].note`),
          branches: arr(r.branches ?? [], `data.nodes[${i}].branches`, 0).map((b, j) => {
            const br = obj(b, `data.nodes[${i}].branches[${j}]`);
            return {
              label: str(br.label, `data.nodes[${i}].branches[${j}].label`),
              to: str(br.to, `data.nodes[${i}].branches[${j}].to`),
            };
          }),
        };
      }),
    };
  },
  check(d) {
    const ids = d.nodes.map((n) => n.id);
    const edges = d.nodes.flatMap((n) => n.branches.map((b) => ({ from: n.id, to: b.to })));
    const { depth, issues: treeIssues } = walk(d);
    const leaves = d.nodes.filter((n) => n.branches.length === 0);
    const issues: IntegrityIssue[] = [
      ...uniqueLabels(ids, "node ids"),
      ...edgesResolve(ids, edges),
      ...treeIssues,
      ...minItems(leaves.length, 3, "outcomes"),
      ...maxItems(leaves.length, 9, "outcomes"),
    ];
    for (const n of d.nodes) {
      if (n.kind === "condition") {
        if (n.branches.length < 2) issues.push({ rule: "branches-complete", message: `condition ${n.id} names ${n.branches.length} branch(es); at least two are needed` });
        issues.push(...uniqueLabels(n.branches.map((b) => b.label), `branch labels of ${n.id}`));
      } else if (n.branches.length > 0) {
        issues.push({ rule: "outcome-terminal", message: `outcome ${n.id} must not have branches` });
      }
    }
    for (const n of d.nodes) {
      if (n.branches.length === 0 && n.kind === "condition") issues.push({ rule: "branches-complete", message: `condition ${n.id} is a leaf` });
    }
    const deepest = Math.max(0, ...depth.values());
    if (deepest > MAX_DEPTH) issues.push({ rule: "max-depth", message: `depth ${deepest} exceeds the legible maximum of ${MAX_DEPTH}` });
    if (d.highlightOutcomeId !== undefined && !d.nodes.some((n) => n.id === d.highlightOutcomeId && n.kind === "outcome")) {
      issues.push({ rule: "highlight-resolves", message: `highlighted outcome ${d.highlightOutcomeId} is not a declared outcome` });
    }
    for (const n of d.nodes) {
      if (n.note === undefined) {
        if (d.form === "rows" && n.kind === "outcome") issues.push({ rule: "rows-note", message: `outcome ${n.id} needs a note in the rows form` });
        continue;
      }
      if (d.form !== "rows") issues.push({ rule: "rows-note", message: `${n.id} has a note, which only the rows form shows` });
      else if (n.kind !== "outcome") issues.push({ rule: "rows-note", message: `condition ${n.id} has a note; only outcomes carry notes` });
      if (n.note.length > NOTE_LIMIT) issues.push({ rule: "cell-length", message: `${n.id}.note is ${n.note.length} characters; limit ${NOTE_LIMIT}` });
    }
    return issues;
  },
  render(h, d) {
    if (d.form === "rows") return renderRows(h, d);
    const A = h.area;
    const byId = new Map(d.nodes.map((n) => [n.id, n]));
    const { depth } = walk(d);
    const root = d.nodes[0];
    const isLeaf = (n: TreeNode) => n.branches.length === 0;
    const conditions = d.nodes.filter((n) => !isLeaf(n));
    const leaves = d.nodes.filter(isLeaf);
    const condCols = Math.max(1, ...conditions.map((n) => (depth.get(n.id) ?? 0) + 1));

    // Columns: one per condition depth, then one outcome column sized from its longest label.
    const longestWord = (t: string) => t.split(/\s+/).reduce((m, w) => (w.length > m.length ? w : m), "");
    const outPad = 0.14;
    const outW = Math.min(
      3.3, A.w * 0.27,
      Math.max(1.9, ...leaves.map((n) => textWidth(n.label, TYPE.label, true) * 1.12 + 2 * outPad + 0.06)),
    );
    const depthOf = (n: TreeNode) => depth.get(n.id) ?? 0;
    const atDepth = (k: number) => conditions.filter((n) => depthOf(n) === k);
    // The stub after a decision point carries the branch label, so each column's stub is sized
    // from its longest branch word: a branch label wraps between words, never inside one.
    const stubs = Array.from({ length: condCols }, (_, k) =>
      Math.max(0.6, ...atDepth(k).flatMap((n) => n.branches.map((b) => textWidth(longestWord(b.label), TYPE.axis, true) * 1.18 + 0.26))));
    const qGap = 0.12; // clear space between a question and its decision point
    // Question widths: share the remaining width so every column needs about the same number of lines.
    const single = Array.from({ length: condCols }, (_, k) =>
      Math.max(0.5, ...atDepth(k).map((n) => textWidth(n.label, TYPE.label) * 1.1)));
    const qTotal = Math.max(condCols * 0.7, A.w - outW - stubs.reduce((s, v) => s + v + qGap, 0));
    const lineCount = single.map(() => 1);
    const needW = () => single.reduce((s, w, k) => s + w / lineCount[k], 0);
    for (let guard = 0; guard < 40 && needW() > qTotal; guard++) {
      let worst = 0;
      single.forEach((w, k) => { if (w / lineCount[k] > single[worst] / lineCount[worst]) worst = k; });
      lineCount[worst] += 1;
    }
    const spread = qTotal / needW();
    const qWs = single.map((w, k) => (w / lineCount[k]) * spread);
    const colX: number[] = [];
    let cx = A.x;
    for (let k = 0; k < condCols; k++) {
      colX.push(cx);
      cx += qWs[k] + qGap + stubs[k];
    }
    const xOut = A.x + A.w - outW;
    const xCol = (dep: number) => colX[Math.min(dep, condCols - 1)];
    const qW = (n: TreeNode) => qWs[depthOf(n)];
    const stubOf = (n: TreeNode) => stubs[depthOf(n)];
    const xJoin = (n: TreeNode) => xCol(depthOf(n)) + qW(n) + qGap;

    const LINE = 0.195; // 12 pt line pitch in inches
    const qH = (n: TreeNode) => linesFor(n.label, TYPE.label, qW(n)) * LINE + 0.03;
    const bH = (n: TreeNode, t: string) => linesFor(t, TYPE.axis, stubOf(n) - 0.18, true) * 0.18 + 0.02;
    const outLines = (n: TreeNode) => linesFor(n.label, TYPE.label, outW - 2 * outPad, true);

    // Rows: one per outcome in depth-first order. A condition sits on the row of its first branch.
    const rowOf = new Map<string, number>();
    const parentOf = new Map<string, TreeNode>();
    for (const n of d.nodes) for (const b of n.branches) parentOf.set(b.to, n);
    let next = 0;
    const assign = (id: string): number => {
      const n = byId.get(id);
      if (!n) return 0;
      const r = isLeaf(n) ? next++ : n.branches.map((b) => assign(b.to))[0];
      rowOf.set(id, r);
      return r;
    };
    assign(root.id);
    const rowCount = leaves.length;
    const leafAt: TreeNode[] = [];
    for (const n of leaves) leafAt[rowOf.get(n.id) ?? 0] = n;
    // Where each row's line starts: at the area edge for the root row, otherwise at the decision
    // point the row drops from. Text standing on a lower row must clear every line that passes over it.
    const rowStart: number[] = Array.from({ length: rowCount }, () => A.x);
    for (const n of d.nodes) {
      const p = parentOf.get(n.id);
      if (p && rowOf.get(p.id) !== rowOf.get(n.id)) rowStart[rowOf.get(n.id) ?? 0] = xJoin(p);
    }

    // Vertical placement, top to bottom: each row sits as high as its own text and the row above allow.
    const headH = 0.36; // caption row: route key and column head
    const place = (tight: boolean): { y: number[]; boxH: number[]; end: number } => {
      const padBox = tight ? 0.08 : 0.24;
      const gap = tight ? 0.04 : 0.12;
      const boxH = leafAt.map((n) => Math.max(tight ? 0.28 : 0.46, outLines(n) * LINE + padBox));
      const y: number[] = [];
      for (let r = 0; r < rowCount; r++) {
        let min = r === 0 ? A.y + headH + boxH[0] / 2 : y[r - 1] + (boxH[r - 1] + boxH[r]) / 2 + gap;
        for (const n of conditions) {
          const span = xCol(depthOf(n)) + qW(n);
          if (rowOf.get(n.id) === r) {
            // The question stands on this row: clear the nearest line above that runs over it.
            let over = A.y + headH;
            for (let q = r - 1; q >= 0; q--) if (rowStart[q] < span) { over = y[q]; break; }
            min = Math.max(min, over + qH(n) + (tight ? 0.07 : 0.12));
          }
          n.branches.forEach((b) => {
            if (rowOf.get(b.to) === r && r > 0) min = Math.max(min, y[r - 1] + bH(n, b.label) + (tight ? 0.06 : 0.1));
          });
        }
        y.push(min);
      }
      return { y, boxH, end: y[rowCount - 1] + boxH[rowCount - 1] / 2 };
    };
    const bottom = A.y + A.h;
    let laid = place(false);
    if (laid.end > bottom) laid = place(true);
    const top0 = A.y + headH;
    let rowY = laid.y;
    let boxHs = laid.boxH;
    if (laid.end > bottom) {
      // Past capacity even when tight: scale the whole block into the area. Text keeps its size, so a
      // tree this dense crowds; the review should split it or use the rows form.
      const k = (bottom - top0) / (laid.end - top0);
      rowY = laid.y.map((v) => top0 + (v - top0) * k);
      boxHs = laid.boxH.map((v) => Math.max(0.24, v * k));
    } else if (rowCount > 1) {
      // Spare height opens the rows evenly so the last outcome ends on the area's bottom edge.
      const extra = Math.min(0.42, (bottom - laid.end) / (rowCount - 1));
      rowY = laid.y.map((v, r) => v + r * extra);
    }
    const yOf = (id: string) => rowY[rowOf.get(id) ?? 0];

    // Highlighted route: root to the chosen outcome.
    const onPath = new Set<string>();
    if (d.highlightOutcomeId) {
      const parent = new Map<string, string>();
      for (const n of d.nodes) for (const b of n.branches) parent.set(b.to, n.id);
      let cur: string | undefined = d.highlightOutcomeId;
      while (cur !== undefined) {
        onPath.add(cur);
        cur = parent.get(cur);
      }
    }
    const hot = (a: string, b: string) => onPath.has(a) && onPath.has(b);

    // Caption row: the route key sits at the left edge, the outcome column is named once.
    if (d.highlightOutcomeId) {
      legendItem(h, "legend-path", A.x, A.y, "Route to the example outcome", { line: MARK.focus, kind: "line" });
    }
    if (!h.plain) {
      h.text("outcome-head", "label", "Outcome", {
        x: xOut, y: A.y, w: outW, h: 0.26, fontSize: TYPE.axis, bold: true, color: C.muted, valign: "middle",
      });
    }

    // Lines, neutral first so the highlighted route is drawn on top.
    for (const pass of [false, true]) {
      d.nodes.forEach((n, i) => {
        if (isLeaf(n)) return;
        const y = yOf(n.id);
        const xj = xJoin(n);
        // The rule the question stands on.
        if (onPath.has(n.id) === pass) seg(h, `edge-${i}-rule`, xCol(depthOf(n)), y, xj, y, pass);
        const lastHot = n.branches.reduce((m, b, j) => (hot(n.id, b.to) ? j : m), -1);
        n.branches.forEach((b, j) => {
          const child = byId.get(b.to);
          if (!child) return;
          const cy = yOf(b.to);
          const xEnd = isLeaf(child) ? xOut : xCol(depthOf(child));
          if (j > 0) {
            // Drop from the decision point, drawn piece by piece so the route colours only its own part.
            const py = yOf(n.branches[j - 1].to);
            if ((lastHot >= j) === pass && cy - py > 0.001) seg(h, `edge-${i}-${j}-drop`, xj, py, xj, cy, pass);
          }
          if (hot(n.id, b.to) === pass) seg(h, `edge-${i}-${j}`, xj, cy, xEnd, cy, pass);
        });
      });
    }

    // Decision points, questions and branch labels.
    d.nodes.forEach((n, i) => {
      if (isLeaf(n)) return;
      const y = yOf(n.id);
      const xj = xJoin(n);
      const on = onPath.has(n.id);
      const r = 0.055;
      h.shape(`edge-${i}-point`, "data", h.shapes.ellipse, {
        x: xj - r, y: y - r, w: 2 * r, h: 2 * r,
        fill: { color: on ? MARK.focus : EDGE }, line: { color: on ? MARK.focus : EDGE, width: 0 },
      });
      h.text(`node-label-${i}`, "label", n.label, {
        x: xCol(depthOf(n)), y: y - qH(n) - 0.05, w: qW(n), h: qH(n),
        fontSize: TYPE.label, color: C.ink, align: "left", valign: "bottom", lineSpacingMultiple: 0.98,
      });
      n.branches.forEach((b, j) => {
        const lh = bH(n, b.label);
        h.text(`branch-label-${i}-${j}`, "label", b.label, {
          x: xj + 0.12, y: yOf(b.to) - lh - 0.04, w: stubOf(n) - 0.18, h: lh,
          fontSize: TYPE.axis, bold: true, color: hot(n.id, b.to) ? MARK.focus : C.muted, align: "left", valign: "bottom",
        });
      });
    });

    // Outcomes: one aligned column of plain boxes; the example outcome is the single malachite mark.
    d.nodes.forEach((n, i) => {
      if (!isLeaf(n)) return;
      const y = yOf(n.id);
      const bh = boxHs[rowOf.get(n.id) ?? 0];
      const final = n.id === d.highlightOutcomeId;
      h.shape(`node-box-${i}`, "data", h.shapes.rect, {
        x: xOut, y: y - bh / 2, w: outW, h: bh,
        fill: { color: final ? MARK.focus : C.paper },
        line: { color: final ? MARK.focus : C.borderStrong, width: 0.75 },
      });
      h.text(`node-label-${i}`, "label", n.label, {
        x: xOut + outPad, y: y - bh / 2, w: outW - 2 * outPad, h: bh,
        fontSize: TYPE.label, bold: true, color: final ? C.plate : C.ink, align: "left", valign: "middle",
      });
    });
  },
};

/** Outcomes as rows: the highlighted one first, the rest in tree order. */
function renderRows(h: RenderHelpers, d: ConditionTreeData): void {
  const A = h.area;
  const leaves = d.nodes.filter((n) => n.kind === "outcome");
  const ordered = [...leaves.filter((n) => n.id === d.highlightOutcomeId), ...leaves.filter((n) => n.id !== d.highlightOutcomeId)];
  // Label column from the longest outcome name, within a third of the width.
  const labelW = Math.min(A.w * 0.36, Math.max(2.4, ...ordered.map((n) => textWidth(n.label, TYPE.value, true) * 1.12 + 0.4)));
  const none = { type: "none" };
  const top = { type: "solid", pt: 1, color: C.neutralDark };
  const rows: TableCell[][] = ordered.map((n, i) => {
    const hot = n.id === d.highlightOutcomeId;
    const border = [i === 0 ? top : none, none, ROW_RULE[2], none];
    const base = { valign: "top", margin: [0.11, 0.16, 0.11, 0], border, fill: { color: C.paper } };
    return [
      { text: n.label, options: { ...base, fontSize: TYPE.value, bold: true, color: hot ? MARK.focus : C.ink } },
      { text: n.note ?? "", options: { ...base, fontSize: TYPE.label, color: C.ink } },
    ];
  });
  const rowH = Math.min(1.05, A.h / ordered.length);
  h.table("outcome-rows", rows, { x: A.x, y: A.y, w: A.w, colW: [labelW, A.w - labelW], rowH: ordered.map(() => rowH), fontSize: TYPE.label });
}
