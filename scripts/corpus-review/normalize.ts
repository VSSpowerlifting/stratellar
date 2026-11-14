/**
 * Canonical forms and text diffs for the corpus comparison.
 *
 * Formatting is ignored only where it carries no meaning: key order, the order
 * of set-like arrays, and a null versus an absent key (or an empty array
 * versus an absent one). Text inside strings is never normalized. Arrays not
 * listed as set-like are treated as ordered, so a reorder there is reported.
 */
import type { JsonObject, JsonValue } from "./model";

/** Arrays whose order carries no meaning. Every other array is ordered. */
export const SET_LIKE_KEYS: ReadonlySet<string> = new Set([
  "sourceIds",
  "eventIds",
  "materialIds",
  "affectedMaterialIds",
  "affectedSectors",
  "supports",
  "targetScopes",
  "targetJurisdictions",
  "controlledItemTypes",
  "controlledStages",
  "stages",
  "legalBasisEventIds",
  "modifiesMeasureIds",
  "recipientOrgIds",
  "sponsorOrgIds",
  "holderOrgIds",
  "administeringOrgIds",
  "associatedProjectIds",
  "roles",
  "category",
  "evidence",
  "relationships",
  "productCodes",
  "parents",
  "locations",
]);

/** Histories whose order is authoritative (oldest first). Compared by alignment, entry by entry. */
export const HISTORY_KEYS: ReadonlySet<string> = new Set([
  "statusHistory",
  "financialStatusHistory",
  "implementationStatusHistory",
  "financialAmountHistory",
]);

const isObject = (v: JsonValue | undefined): v is JsonObject =>
  v !== null && v !== undefined && typeof v === "object" && !Array.isArray(v);

function sortKeysOnly(v: JsonValue): JsonValue {
  if (Array.isArray(v)) return v.map(sortKeysOnly);
  if (isObject(v)) {
    const out: JsonObject = {};
    for (const k of Object.keys(v).sort()) out[k] = sortKeysOnly(v[k]);
    return out;
  }
  return v;
}

function sortSetsToo(v: JsonValue, parentKey: string | null): JsonValue {
  if (Array.isArray(v)) {
    const items = v.map((x) => sortSetsToo(x, null));
    if (parentKey !== null && SET_LIKE_KEYS.has(parentKey)) {
      return items
        .map((x) => [JSON.stringify(x), x] as const)
        .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
        .map((x) => x[1]);
    }
    return items;
  }
  if (isObject(v)) {
    const out: JsonObject = {};
    for (const k of Object.keys(v).sort()) out[k] = sortSetsToo(v[k], k);
    return out;
  }
  return v;
}

/** Canonical form: sorted keys, sorted set-like arrays, and no null, undefined or empty-array values. */
export function canonical(v: JsonValue, parentKey: string | null = null): JsonValue {
  if (Array.isArray(v)) {
    const items = v.map((x) => canonical(x, null));
    if (parentKey !== null && SET_LIKE_KEYS.has(parentKey)) {
      return items
        .map((x) => [JSON.stringify(x), x] as const)
        .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
        .map((x) => x[1]);
    }
    return items;
  }
  if (isObject(v)) {
    const out: JsonObject = {};
    for (const k of Object.keys(v).sort()) {
      const x = v[k];
      if (x === null || x === undefined) continue;
      if (Array.isArray(x) && x.length === 0) continue;
      out[k] = canonical(x, k);
    }
    return out;
  }
  return v;
}

export const canonicalString = (v: JsonValue, parentKey: string | null = null): string =>
  JSON.stringify(canonical(v, parentKey));

/**
 * The strongest ignored normalization two records need to compare equal: key order only; the
 * order of set-like arrays (key order also ignored); or a null or empty array versus an absent
 * key (both orders also ignored). Null when they are byte-identical or not equal at all.
 */
export type FormattingKind = "key_order" | "set_order" | "null_or_empty_vs_absent";

export function formattingKind(a: JsonValue, b: JsonValue): FormattingKind | null {
  if (JSON.stringify(a) === JSON.stringify(b)) return null;
  if (JSON.stringify(sortKeysOnly(a)) === JSON.stringify(sortKeysOnly(b))) return "key_order";
  if (JSON.stringify(sortSetsToo(a, null)) === JSON.stringify(sortSetsToo(b, null))) return "set_order";
  if (canonicalString(a) === canonicalString(b)) return "null_or_empty_vs_absent";
  return null;
}

// --- Text diff --------------------------------------------------------------------------

export type TextSegment = { op: "eq" | "del" | "ins"; text: string };
export type TextFlags = {
  whitespaceOnly: boolean;
  digits: boolean;
  dates: boolean;
  negation: boolean;
  originalLanguage: boolean;
};

const TOKEN = /\s+|[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]|[\p{L}\p{N}]+|[^\s\p{L}\p{N}]/gu;
const MONTH = "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
const DATE_LIKE = new RegExp(`\\d{4}-\\d{2}(?:-\\d{2})?|\\b${MONTH}\\b|\\d+\\s*[年月日]|\\bQ[1-4]\\b`, "iu");
const NEGATION = /\b(?:not|no|never|none|nor|neither|without|cannot|unless|except)\b|n't\b|[不未非无没否勿]/iu;
const ORIGINAL_SCRIPT = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;

const tokenize = (s: string): string[] => s.match(TOKEN) ?? [];

/** Word-level diff (CJK characters are single tokens). Falls back to prefix/suffix trimming for very long texts. */
export function textDiff(before: string, after: string): { segments: TextSegment[]; flags: TextFlags } {
  const a = tokenize(before);
  const b = tokenize(after);
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }
  const midA = a.slice(start, endA);
  const midB = b.slice(start, endB);
  const raw: TextSegment[] = [];
  if (start > 0) raw.push({ op: "eq", text: a.slice(0, start).join("") });
  if (midA.length * midB.length <= 4_000_000) {
    // LCS over the changed window.
    const n = midA.length;
    const m = midB.length;
    const dp: Uint32Array[] = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i--)
      for (let j = m - 1; j >= 0; j--)
        dp[i][j] = midA[i] === midB[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    let i = 0;
    let j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && midA[i] === midB[j]) {
        raw.push({ op: "eq", text: midA[i] });
        i++;
        j++;
      } else if (j < m && (i === n || dp[i][j + 1] >= dp[i + 1][j])) {
        raw.push({ op: "ins", text: midB[j] });
        j++;
      } else {
        raw.push({ op: "del", text: midA[i] });
        i++;
      }
    }
  } else {
    if (midA.length) raw.push({ op: "del", text: midA.join("") });
    if (midB.length) raw.push({ op: "ins", text: midB.join("") });
  }
  if (endA < a.length) raw.push({ op: "eq", text: a.slice(endA).join("") });

  // Absorb whitespace-only equal runs between changes so a changed phrase reads as one unit.
  const absorbed: TextSegment[] = [];
  raw.forEach((seg, k) => {
    const prevChanged = k > 0 && raw[k - 1].op !== "eq";
    const nextChanged = k + 1 < raw.length && raw[k + 1].op !== "eq";
    if (seg.op === "eq" && /^\s+$/.test(seg.text) && prevChanged && nextChanged) {
      absorbed.push({ op: "del", text: seg.text }, { op: "ins", text: seg.text });
    } else absorbed.push(seg);
  });
  // Order each changed run as all deletions then all insertions, then merge neighbours.
  const ordered: TextSegment[] = [];
  for (let k = 0; k < absorbed.length; ) {
    if (absorbed[k].op === "eq") {
      ordered.push(absorbed[k]);
      k++;
      continue;
    }
    let del = "";
    let ins = "";
    while (k < absorbed.length && absorbed[k].op !== "eq") {
      if (absorbed[k].op === "del") del += absorbed[k].text;
      else ins += absorbed[k].text;
      k++;
    }
    if (del) ordered.push({ op: "del", text: del });
    if (ins) ordered.push({ op: "ins", text: ins });
  }
  const segments: TextSegment[] = [];
  for (const seg of ordered) {
    const last = segments[segments.length - 1];
    if (last && last.op === seg.op) last.text += seg.text;
    else segments.push({ ...seg });
  }
  const changed = segments.filter((s) => s.op !== "eq").map((s) => s.text).join(" ");
  const flags: TextFlags = {
    whitespaceOnly: segments.every((s) => s.op === "eq" || /^\s*$/.test(s.text)),
    digits: /\d/.test(changed),
    dates: DATE_LIKE.test(changed),
    negation: NEGATION.test(changed),
    originalLanguage: ORIGINAL_SCRIPT.test(changed),
  };
  return { segments, flags };
}
