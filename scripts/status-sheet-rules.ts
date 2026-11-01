/**
 * Structural safeguards for Status Sheets (`docs/analysis/status-sheets/*.md`).
 *
 * A Status Sheet is dated analysis built on tracker records, never a record
 * itself. These checks enforce only the labelling that keeps that boundary
 * visible — the draft status comment, the analysis label, a single labelled
 * inference section, an Unknowns section — and that every backticked record
 * id resolves to a published seed id. They deliberately do not require the
 * rest of the section layout, which is still awaiting maintainer approval.
 *
 * Pure and side-effect-free so it can be unit-tested; the runner that reads
 * files is `scripts/audit-status-sheets.ts`.
 */

export const STATUS_SHEET_FILE_PATTERN = /^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;

// Lowercase hyphenated words with no path, dot or space: the shape every
// published seed id takes. Backticked text of any other shape (a file path,
// a command) is not treated as a record reference.
const RECORD_ID_SHAPE = /^[a-z0-9]+(?:-[a-z0-9]+)+$/;

const ANALYSIS_LABEL = "Analysis — not a database record";
const INFERENCE_NOTE = "Labelled inference";

export function checkStatusSheet(text: string, knownIds: ReadonlySet<string>): string[] {
  const findings: string[] = [];
  const firstSection = text.search(/^## /m);
  const head = firstSection >= 0 ? text.slice(0, firstSection) : text;

  if (!/<!--\s*Status:[\s\S]*?-->/.test(head))
    findings.push("missing a `<!-- Status: … -->` comment before the first section");
  if (!head.includes(ANALYSIS_LABEL))
    findings.push(`missing the "${ANALYSIS_LABEL}" label before the first section`);

  const analysisHeadings = text.match(/^## Analysis\s*$/gm) ?? [];
  if (analysisHeadings.length !== 1) {
    findings.push(`expected exactly one "## Analysis" section, found ${analysisHeadings.length}`);
  } else {
    const start = text.search(/^## Analysis\s*$/m);
    const rest = text.slice(start + analysisHeadings[0].length);
    const next = rest.search(/^## /m);
    const body = next >= 0 ? rest.slice(0, next) : rest;
    if (!body.includes(INFERENCE_NOTE))
      findings.push(`the "## Analysis" section does not carry the "${INFERENCE_NOTE}" note`);
  }

  if (!/^## Unknowns\s*$/m.test(text)) findings.push('missing an "## Unknowns" section');

  const seen = new Set<string>();
  for (const match of text.matchAll(/`([^`\n]+)`/g)) {
    const token = match[1];
    if (seen.has(token)) continue;
    seen.add(token);
    if (token.startsWith("cand-")) {
      findings.push(`cites candidate id \`${token}\`; sheets may cite published seed records only`);
    } else if (RECORD_ID_SHAPE.test(token) && !knownIds.has(token)) {
      findings.push(`\`${token}\` does not resolve to any published seed record`);
    }
  }

  return findings;
}
