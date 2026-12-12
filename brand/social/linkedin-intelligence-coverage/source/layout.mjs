// Deterministic positions for the graph's nodes. Nothing here is random: the same data.json
// always yields the same drawing.
//
// Horizontal position is material affinity. The 20 materials sit at fixed, evenly spaced
// positions in a stated order (rare earths and magnets, then the other named elements, then the
// base and precious metals). Every other node takes the mean position of its neighbours, solved by
// repeated averaging with the materials held fixed, so a record sits near the materials it is
// linked to, directly or through the records it is linked to. Sources take the mean position of
// the records whose relationships cite them. Within a type, nodes keep that order and are then
// spaced so no two overlap. Position therefore says "which materials this record is close to";
// it carries no date, size, money or importance.
import { data } from "./frame.mjs";

export const MATERIAL_ORDER = [
  "rare-earth-elements", "neodymium", "praseodymium", "dysprosium", "terbium", "ndfeb-magnets",
  "gallium", "germanium", "antimony", "tungsten", "tantalum", "niobium", "boron",
  "graphite", "lithium", "cobalt", "nickel",
  "copper", "aluminium", "palladium",
];

/** Bed order in the section, top to bottom. */
export const BEDS = [
  { t: "project_milestone", label: "Reviewed milestone reports" },
  { t: "project", label: "Projects" },
  { t: "project_designation", label: "Project designations" },
  { t: "programme", label: "Programmes" },
  { t: "organization", label: "Organizations" },
  { t: "financial_commitment", label: "Financial commitments" },
  { t: "material", label: "Materials" },
  { t: "control_measure", label: "Control measures" },
  { t: "event", label: "Policy events" },
  { t: "framing_claim", label: "Framing claims" },
  { t: "jurisdiction", label: "Jurisdictions" },
  { t: "source", label: "Sources" },
];

/** Returns affinity in [0,1] for every node index. */
export function affinity() {
  const N = data.nodes.length;
  const nbr = Array.from({ length: N }, () => []);
  for (const e of data.edges) {
    nbr[e.f].push(e.t);
    nbr[e.t].push(e.f);
  }
  const x = new Float64Array(N).fill(0.5);
  const fixed = new Uint8Array(N);
  data.nodes.forEach((n, i) => {
    if (n.t !== "material") return;
    const id = n.k.split(":")[1];
    const r = MATERIAL_ORDER.indexOf(id);
    if (r < 0) throw new Error(`material ${id} missing from MATERIAL_ORDER`);
    x[i] = (r + 0.5) / MATERIAL_ORDER.length;
    fixed[i] = 1;
  });
  for (let it = 0; it < 200; it++) {
    for (let i = 0; i < N; i++) {
      if (fixed[i] || data.nodes[i].t === "source" || nbr[i].length === 0) continue;
      let s = 0;
      for (const j of nbr[i]) s += x[j];
      x[i] = s / nbr[i].length;
    }
  }
  // Sources: mean of the records whose relationships cite them.
  const cited = Array.from({ length: N }, () => []);
  for (const e of data.edges) for (const c of e.c) cited[c].push(e.f, e.t);
  data.nodes.forEach((n, i) => {
    if (n.t !== "source" || cited[i].length === 0) return;
    x[i] = cited[i].reduce((s, j) => s + x[j], 0) / cited[i].length;
  });
  return x;
}

/**
 * Places each type's nodes across [x0, x1], keeping affinity order and a minimum gap.
 * Returns Map(nodeIndex -> px).
 */
export function spread(aff, x0, x1, types = BEDS.map((b) => b.t)) {
  const W = x1 - x0;
  const pos = new Map();
  for (const t of types) {
    const idx = data.nodes.map((n, i) => (n.t === t ? i : -1)).filter((i) => i >= 0);
    idx.sort((a, b) => aff[a] - aff[b] || data.nodes[a].k.localeCompare(data.nodes[b].k));
    const g = Math.min(W / idx.length, 14) * 0.92;
    const xs = idx.map((i) => x0 + aff[i] * W);
    for (let k = 1; k < xs.length; k++) xs[k] = Math.max(xs[k], xs[k - 1] + g);
    if (xs.length && xs[xs.length - 1] > x1) {
      xs[xs.length - 1] = x1;
      for (let k = xs.length - 2; k >= 0; k--) xs[k] = Math.min(xs[k], xs[k + 1] - g);
    }
    if (xs.length && xs[0] < x0) {
      const shift = x0 - xs[0];
      for (let k = 0; k < xs.length; k++) xs[k] += shift * (1 - k / xs.length);
    }
    idx.forEach((i, k) => pos.set(i, xs[k]));
  }
  return pos;
}

/** Small deterministic hash in [0,1) from a string. */
export function h01(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h >>> 0) % 100000) / 100000;
}

export function countByType() {
  const c = {};
  for (const n of data.nodes) c[n.t] = (c[n.t] ?? 0) + 1;
  return c;
}
