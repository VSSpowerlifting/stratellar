/**
 * The digest rules for intelligence-graph envelopes and organization slices, in one place so
 * that the builder, the reference consumers and the tests compute them identically.
 *
 * Every digest is sha256 over canonical JSON (lib/record-index.ts: keys sorted at every depth,
 * no whitespace, UTF-8). A digest never covers its own field, and nothing it covers carries a
 * wall-clock or timing value. Coverage is by exclusion: everything in the object is covered
 * except the keys named here, so a field added later is covered automatically.
 *
 *   graph.envelopeDigest  the whole graph except envelopeDigest
 *   slice.answersDigest   clocks, parentContext, materialContext, gaps and every answer except
 *                         answers.integration (which repeats the whole-corpus graphDigest and so
 *                         changes with records outside the slice)
 *   slice.sliceDigest     the whole slice except sliceDigest and answers.integration
 */
import { recordDigest } from "./record-index";

export const DIGEST_RULES = {
  canonicalization: "sha256 of canonical JSON: object keys sorted by UTF-16 code unit at every depth, no insignificant whitespace, UTF-8.",
  envelopeDigest: "Covers the whole graph object except the envelopeDigest field itself.",
  answersDigest: "Covers {clocks, parentContext, materialContext, gaps, answers} with answers.integration removed.",
  sliceDigest: "Covers the whole slice object except sliceDigest and answers.integration.",
} as const;

type Obj = Record<string, unknown>;

export function omit<T extends Obj>(value: T, keys: readonly string[]): Obj {
  const out: Obj = {};
  for (const [k, v] of Object.entries(value)) if (!keys.includes(k)) out[k] = v;
  return out;
}

export const envelopeDigestOf = (graph: Obj) => recordDigest(omit(graph, ["envelopeDigest"]));

export function answersDigestOf(slice: { clocks: unknown; parentContext: unknown; materialContext: unknown; gaps: unknown; answers: Obj }) {
  return recordDigest({
    clocks: slice.clocks,
    parentContext: slice.parentContext,
    materialContext: slice.materialContext,
    gaps: slice.gaps,
    answers: omit(slice.answers, ["integration"]),
  });
}

export function sliceDigestOf(slice: Obj & { answers: Obj }) {
  const body = omit(slice, ["sliceDigest"]);
  body.answers = omit(slice.answers, ["integration"]);
  return recordDigest(body);
}
