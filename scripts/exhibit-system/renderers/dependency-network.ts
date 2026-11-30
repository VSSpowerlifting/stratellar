// J5 dependency-network — a small directed network of dependencies between
// organisations, projects and programmes. Columns are computed layers (longest
// path from a source); order within a column is a deterministic barycentre
// sweep. Nodes sit on a shared row grid: the highlighted path runs along the
// top row as one straight malachite line, and every other node takes the row
// nearest its suppliers, so most links are level. Native shapes; geometry and
// text are editable, nothing is data-bound.
import { arr, obj, oneOf, strList, str } from "../contract";
import { edgesResolve, inVocabulary, maxItems, minItems, uniqueLabels } from "../integrity";
import { C, MARK, TYPE, legendItem, textWidth } from "../primitives";
import type { IntegrityIssue, RenderHelpers, Renderer } from "../types";

const TYPES = ["Organisation", "Project", "Programme"] as const;
type NodeType = (typeof TYPES)[number];

export interface DependencyNetworkData {
  edgeMeaning: string;
  nodes: { id: string; label: string; type: NodeType }[];
  edges: { from: string; to: string }[];
  /** Node ids, in order, along one highlighted path. */
  highlightPath: string[];
}

/** Longest-path layer per node; null when the graph has a cycle. */
function layerOf(d: DependencyNetworkData): Map<string, number> | null {
  const indeg = new Map(d.nodes.map((n) => [n.id, 0]));
  for (const e of d.edges) indeg.set(e.to, (indeg.get(e.to) ?? 0) + 1);
  const layer = new Map<string, number>();
  const queue = d.nodes.filter((n) => indeg.get(n.id) === 0).map((n) => n.id);
  queue.forEach((id) => layer.set(id, 0));
  let seen = 0;
  while (queue.length) {
    const id = queue.shift() as string;
    seen += 1;
    for (const e of d.edges) {
      if (e.from !== id) continue;
      layer.set(e.to, Math.max(layer.get(e.to) ?? 0, (layer.get(id) ?? 0) + 1));
      indeg.set(e.to, (indeg.get(e.to) ?? 0) - 1);
      if (indeg.get(e.to) === 0) queue.push(e.to);
    }
  }
  return seen === d.nodes.length ? layer : null;
}

/** Order nodes within each layer by barycentre sweeps (stable, deterministic). */
function orderLayers(d: DependencyNetworkData, layer: Map<string, number>): string[][] {
  const depth = Math.max(...layer.values()) + 1;
  const cols: string[][] = Array.from({ length: depth }, () => []);
  for (const n of d.nodes) cols[layer.get(n.id) ?? 0].push(n.id);
  const idx = new Map<string, number>();
  const refresh = () => cols.forEach((c) => c.forEach((id, i) => idx.set(id, i)));
  refresh();
  const sweep = (from: number, to: number, step: number, dir: "in" | "out") => {
    for (let l = from; l !== to; l += step) {
      const key = new Map<string, number>();
      for (const id of cols[l]) {
        const nb = d.edges
          .filter((e) => (dir === "in" ? e.to === id : e.from === id))
          .map((e) => idx.get(dir === "in" ? e.from : e.to) ?? 0);
        key.set(id, nb.length ? nb.reduce((a, b) => a + b, 0) / nb.length : (idx.get(id) ?? 0));
      }
      cols[l].sort((a, b) => (key.get(a) ?? 0) - (key.get(b) ?? 0) || (idx.get(a) ?? 0) - (idx.get(b) ?? 0));
      refresh();
    }
  };
  for (let k = 0; k < 4; k++) {
    sweep(1, depth, 1, "in");
    sweep(depth - 2, -1, -1, "out");
  }
  return cols;
}

export const dependencyNetwork: Renderer<DependencyNetworkData> = {
  id: "dependency-network",
  parse(d) {
    const o = obj(d, "data");
    return {
      edgeMeaning: str(o.edgeMeaning, "data.edgeMeaning"),
      nodes: arr(o.nodes, "data.nodes").map((x, i) => {
        const r = obj(x, `data.nodes[${i}]`);
        return {
          id: str(r.id, `data.nodes[${i}].id`),
          label: str(r.label, `data.nodes[${i}].label`),
          type: oneOf(r.type, TYPES, `data.nodes[${i}].type`),
        };
      }),
      edges: arr(o.edges, "data.edges").map((x, i) => {
        const r = obj(x, `data.edges[${i}]`);
        return { from: str(r.from, `data.edges[${i}].from`), to: str(r.to, `data.edges[${i}].to`) };
      }),
      highlightPath: strList(o.highlightPath, "data.highlightPath", 2),
    };
  },
  check(d) {
    const ids = d.nodes.map((n) => n.id);
    const issues: IntegrityIssue[] = [
      ...minItems(d.nodes.length, 4, "nodes"),
      ...maxItems(d.nodes.length, 12, "nodes"),
      ...maxItems(d.edges.length, 20, "edges"),
      ...uniqueLabels(ids, "node ids"),
      ...uniqueLabels(d.nodes.map((n) => n.label), "node labels"),
      ...inVocabulary(d.nodes.map((n) => n.type), TYPES, "node types"),
      ...edgesResolve(ids, d.edges),
    ];
    const seen = new Set<string>();
    for (const e of d.edges) {
      const k = `${e.from}>${e.to}`;
      if (seen.has(k)) issues.push({ rule: "no-duplicate-edges", message: `edge ${e.from}→${e.to} is declared twice` });
      seen.add(k);
    }
    for (let i = 1; i < d.highlightPath.length; i++) {
      if (!seen.has(`${d.highlightPath[i - 1]}>${d.highlightPath[i]}`)) {
        issues.push({ rule: "path-follows-edges", message: `highlighted step ${d.highlightPath[i - 1]}→${d.highlightPath[i]} is not a declared edge` });
      }
    }
    if (issues.some((i) => i.rule === "edges-resolve")) return issues;
    const layer = layerOf(d);
    if (!layer) {
      issues.push({ rule: "no-cycles", message: "the dependency graph contains a cycle" });
    } else {
      for (const e of d.edges) {
        if ((layer.get(e.to) ?? 0) - (layer.get(e.from) ?? 0) !== 1) {
          issues.push({ rule: "edges-adjacent-layers", message: `edge ${e.from}→${e.to} skips a layer; add the intermediate node` });
        }
      }
    }
    return issues;
  },
  render(h, d) {
    const A = h.area;
    const layer = layerOf(d);
    if (!layer) throw new Error("dependency-network: cyclic graph reached render");
    const cols = orderLayers(d, layer);
    const byId = new Map(d.nodes.map((n) => [n.id, n]));
    const onPath = new Set(d.highlightPath);
    const pathEdges = new Set<string>();
    for (let i = 1; i < d.highlightPath.length; i++) pathEdges.add(`${d.highlightPath[i - 1]}>${d.highlightPath[i]}`);

    // Row grid. The path takes row 0 in every layer it crosses; other nodes keep their barycentre
    // order and take the row nearest the mean row of their suppliers, never above an earlier peer.
    const maxLen = Math.max(...cols.map((c) => c.length));
    const rowCap = maxLen + 1;
    const row = new Map<string, number>();
    cols.forEach((c) => {
      const ordered = [...c.filter((id) => onPath.has(id)), ...c.filter((id) => !onPath.has(id))];
      let prev = -1;
      ordered.forEach((id, j) => {
        const sup = d.edges.filter((e) => e.to === id).map((e) => row.get(e.from)).filter((r): r is number => r !== undefined);
        const want = onPath.has(id) || !sup.length ? prev + 1 : Math.round(sup.reduce((a, b) => a + b, 0) / sup.length);
        // Leave room below for the peers still to place.
        const r = Math.min(Math.max(want, prev + 1), rowCap - (ordered.length - j));
        row.set(id, r);
        prev = r;
      });
    });
    const rows = Math.max(...row.values()) + 1;

    // Node size from the longest name; long names wrap and deepen every node together.
    const L = cols.length;
    const pad = 0.14;
    const minGap = 0.95;
    const nodeW = Math.min(
      2.7, (A.w - (L - 1) * minGap) / L,
      Math.max(1.7, ...d.nodes.map((n) => textWidth(n.label, TYPE.label, true) * 1.12 + 2 * pad + 0.04)),
    );
    const nameLines = (t: string) => Math.max(1, Math.ceil((textWidth(t, TYPE.label, true) * 1.1) / (nodeW - 2 * pad)));
    const maxLines = Math.max(...d.nodes.map((n) => nameLines(n.label)));
    const headH = 0.4; // caption row: path key and what an arrow means
    const blockH = A.h - headH;
    const slot = Math.min(1.12, blockH / rows);
    const nodeH = Math.min(slot - 0.14, Math.max(0.6, 0.2 + maxLines * 0.195 + 0.2));
    const gap = L > 1 ? Math.min(3.2, (A.w - L * nodeW) / (L - 1)) : 0;
    // Fill the height: the grid spreads so the last row ends on the area's bottom edge.
    const pitchY = rows > 1 ? Math.min(1.5, (blockH - nodeH) / (rows - 1)) : 0;
    const top = A.y + headH;
    const pos = new Map<string, { x: number; cy: number }>();
    cols.forEach((c, l) => {
      c.forEach((id) => pos.set(id, { x: A.x + l * (nodeW + gap), cy: top + nodeH / 2 + (row.get(id) ?? 0) * pitchY }));
    });

    // Caption row, at the left edge where the path starts.
    const lx = legendItem(h, "legend-path", A.x, A.y, "Highlighted path", { line: MARK.focus, kind: "line" });
    h.text("legend-edge", "legend", d.edgeMeaning, {
      x: lx + 0.1, y: A.y, w: A.x + A.w - lx - 0.1, h: 0.26, fontSize: TYPE.axis, color: C.muted, valign: "middle",
    });

    // Ports: a link to a node on the same row leaves and arrives at the centre, so it stays level;
    // links to higher or lower rows step away from the centre in order.
    const portY = (id: string, dir: "out" | "in", other: string): number => {
      const me = pos.get(id);
      if (!me) return 0;
      const list = d.edges
        .filter((e) => (dir === "out" ? e.from === id : e.to === id))
        .map((e) => (dir === "out" ? e.to : e.from))
        .sort((a, b) => (pos.get(a)?.cy ?? 0) - (pos.get(b)?.cy ?? 0));
      const upper = list.filter((o) => (pos.get(o)?.cy ?? 0) < me.cy - 0.001);
      const lower = list.filter((o) => (pos.get(o)?.cy ?? 0) > me.cy + 0.001);
      const step = Math.min(0.13, (nodeH * 0.36) / Math.max(upper.length, lower.length, 1));
      const iu = upper.indexOf(other);
      if (iu >= 0) return me.cy - (upper.length - iu) * step;
      const il = lower.indexOf(other);
      if (il >= 0) return me.cy + (il + 1) * step;
      return me.cy;
    };
    for (const pass of [false, true]) {
      d.edges.forEach((e, i) => {
        const hot = pathEdges.has(`${e.from}>${e.to}`);
        if (hot !== pass) return;
        const a = pos.get(e.from);
        const b = pos.get(e.to);
        if (!a || !b) return;
        const x1 = a.x + nodeW;
        const y1 = portY(e.from, "out", e.to);
        const x2 = b.x;
        const y2 = portY(e.to, "in", e.from);
        h.line(`edge-${i}`, "data", {
          x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
          flipH: x2 < x1, flipV: y2 < y1,
          line: { color: hot ? MARK.focus : MARK.base, width: hot ? 1.75 : 0.75, endArrowType: "triangle" },
        });
      });
    }

    // Nodes: plain rectangles, name over entity type. Path nodes carry the malachite outline;
    // the path's end, the entity the path leads to, is the one filled mark.
    const endId = d.highlightPath[d.highlightPath.length - 1];
    d.nodes.forEach((n, i) => {
      const p = pos.get(n.id);
      if (!p || !byId.has(n.id)) return;
      const hot = onPath.has(n.id);
      const end = n.id === endId;
      h.shape(`node-box-${i}`, "data", h.shapes.rect, {
        x: p.x, y: p.cy - nodeH / 2, w: nodeW, h: nodeH,
        fill: { color: end ? MARK.focus : C.paper },
        line: { color: hot ? MARK.focus : C.borderStrong, width: hot ? 1 : 0.75 },
      });
      h.text(`node-label-${i}`, "label", [
        { text: n.label, options: { fontSize: TYPE.label, bold: true, color: end ? C.plate : C.ink, breakLine: true } },
        { text: n.type, options: { fontSize: TYPE.axis, color: end ? C.plate : C.muted } },
      ], { x: p.x + pad, y: p.cy - nodeH / 2, w: nodeW - 2 * pad, h: nodeH, align: "left", valign: "middle" });
    });
  },
};
