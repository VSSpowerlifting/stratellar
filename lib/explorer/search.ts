/**
 * Intelligence Explorer: record search, built in the browser from the loaded public records.
 *
 * Every word of the query must appear in the record's text (accent- and case-insensitive). A match in the
 * title ranks above a match elsewhere; ties keep the served order. The number of relationships a record has
 * plays no part: in a curated corpus that would rank by how much has been coded.
 */
import { nodeTypeLabel } from "./graph";
import type { Bundle } from "./load";
import { summarize } from "./describe";

export type SearchEntry = { key: string; type: string; title: string; subtitle: string; titleText: string; text: string };

export function normalize(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

/** Fields worth searching beyond the title, per record. Identifiers, names, document numbers, quoted text. */
const EXTRA_FIELDS = [
  "id",
  "documentNumber",
  "issuingBody",
  "titleOriginal",
  "nameZh",
  "nameOriginal",
  "aliases",
  "publisher",
  "provider",
  "recipient",
  "project",
  "projectNameAsStated",
  "quoteOriginal",
  "quoteEn",
  "clause",
  "productScopeAsStated",
  "statementEn",
  "legalBasisAsStated",
] as const;

export function buildSearchEntries(b: Bundle): SearchEntry[] {
  return b.index.doc.nodes.map((n) => {
    const { title, subtitle } = summarize(b, n.key);
    const r = (b.records.get(n.key) ?? {}) as Record<string, unknown>;
    const extra = EXTRA_FIELDS.map((k) => r[k])
      .flat()
      .filter((v): v is string => typeof v === "string");
    return {
      key: n.key,
      type: n.type,
      title,
      subtitle,
      titleText: normalize(title),
      text: normalize([title, subtitle, nodeTypeLabel(n.type), ...extra].join(" \n ")),
    };
  });
}

export function searchEntries(entries: readonly SearchEntry[], query: string, type: string | null = null, limit = 40): { rows: SearchEntry[]; total: number } {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (!words.length) return { rows: [], total: 0 };
  const hits: { e: SearchEntry; score: number; i: number }[] = [];
  entries.forEach((e, i) => {
    if (type && e.type !== type) return;
    let score = 0;
    for (const w of words) {
      if (!e.text.includes(w)) return;
      if (e.titleText.includes(w)) score += e.titleText.startsWith(w) ? 4 : 3;
      else score += 1;
    }
    hits.push({ e, score, i });
  });
  hits.sort((a, b) => b.score - a.score || a.i - b.i);
  return { rows: hits.slice(0, limit).map((h) => h.e), total: hits.length };
}

