/**
 * Intelligence Explorer: the investigation as a URL.
 *
 * Parameters:
 *   trail  the records stepped through and the relationship used for each step (grammar in `graph.ts`)
 *   via    the context record the first record was found through
 *   e      the relationship whose evidence is open, as `type~fromKey~toKey`
 *   show   `evidenced` or `structural`, when the connection list is narrowed
 *   view   `sheet` for the trail sheet
 *   r      the corpus version the link was made on
 *
 * Everything is validated against the loaded document. A part that does not resolve is dropped and reported;
 * nothing unresolved is ever rendered as though it were a record or a relationship.
 */
import { EMPTY_TRAIL, parseTrail, serializeTrail, type GraphIndex, type Trail } from "./graph";

export const EXPLORER_PATH = "/intelligence/explorer";

export type ClassFilter = "all" | "evidenced" | "structural";
export type ExplorerState = {
  trail: Trail;
  /** Edge id of the relationship whose evidence is open. */
  evidence: string | null;
  show: ClassFilter;
  view: "explore" | "sheet";
};

export const EMPTY_STATE: ExplorerState = { trail: EMPTY_TRAIL, evidence: null, show: "all", view: "explore" };

export function stateToQuery(index: GraphIndex, s: ExplorerState, pin = true): string {
  const p = new URLSearchParams();
  const trail = serializeTrail(index, s.trail);
  if (trail) p.set("trail", trail);
  if (trail && s.trail.via) p.set("via", s.trail.via);
  if (s.evidence) p.set("e", s.evidence.split("|").join("~"));
  if (s.show !== "all") p.set("show", s.show);
  if (s.view === "sheet" && trail) p.set("view", "sheet");
  if (pin && trail) p.set("r", index.doc.corpus.version);
  // Keys use ":" and "~", which are safe in a query string and far easier to read unescaped.
  return p.toString().replace(/%3A/g, ":").replace(/%7E/g, "~");
}

export const stateToHref = (index: GraphIndex, s: ExplorerState) => {
  const q = stateToQuery(index, s);
  return q ? `${EXPLORER_PATH}?${q}` : EXPLORER_PATH;
};

export type ParsedState = { state: ExplorerState; problems: string[]; releaseMismatch: string | null };

export function queryToState(index: GraphIndex, search: string): ParsedState {
  const p = new URLSearchParams(search);
  const { trail, problems } = parseTrail(index, p.get("trail"), p.get("via"));
  let evidence: string | null = null;
  const e = p.get("e");
  if (e) {
    const id = e.split("~").join("|");
    const edge = index.edges.get(id);
    const here = trail.keys[trail.keys.length - 1];
    const onTrail = trail.hops.includes(id);
    if (edge && (onTrail || edge.from === here || edge.to === here)) evidence = id;
    else problems.push("The relationship whose evidence the link opened is not part of this view in this release.");
  }
  const showParam = p.get("show");
  const show: ClassFilter = showParam === "evidenced" || showParam === "structural" ? showParam : "all";
  const view = p.get("view") === "sheet" && trail.keys.length ? "sheet" : "explore";
  const r = p.get("r");
  const releaseMismatch = r && r !== index.doc.corpus.version ? r : null;
  return { state: { trail, evidence, show, view }, problems, releaseMismatch };
}

/** A link to the Explorer opened on one record, for entry points elsewhere on the site. */
export const explorerHrefFor = (key: string) => `${EXPLORER_PATH}?trail=${key}`;
