import { test } from "node:test";
import assert from "node:assert/strict";

import { STATUS_SHEET_FILE_PATTERN, checkStatusSheet } from "@/scripts/status-sheet-rules";

const ids = new Set(["china-rare-earth-suspension-2025-11", "ctl-cn-ree-2025-11-suspension"]);

const sheet = (body: string) => `# Status Sheet: test

<!-- Status: draft analysis. -->

- **Analysis — not a database record.** Only *Analysis* contains inference.
- Event: \`china-rare-earth-suspension-2025-11\`

## What the record shows

Row \`ctl-cn-ree-2025-11-suspension\`; run \`npm run validate\` or see \`docs/x.md\`.

## Analysis

*Labelled inference. This is not a tracker finding.*

## Unknowns

- None coded.
${body}`;

test("a sheet with the safeguards and resolving ids passes", () => {
  assert.deepEqual(checkStatusSheet(sheet(""), ids), []);
});

test("an unresolved record id fails", () => {
  const findings = checkStatusSheet(sheet("\n`evt-made-up-2026`\n"), ids);
  assert.equal(findings.length, 1);
  assert.match(findings[0], /evt-made-up-2026/);
});

test("a candidate id fails even though it is never published", () => {
  const findings = checkStatusSheet(sheet("\n`cand-us-dfars-2027`\n"), ids);
  assert.match(findings[0], /candidate id/);
});

test("missing analysis label, status comment and inference note all fail", () => {
  const bare = "# Sheet\n\n## Analysis\n\nText.\n\n## Unknowns\n";
  const findings = checkStatusSheet(bare, ids);
  assert.equal(findings.length, 3);
});

test("a second Analysis section fails", () => {
  const findings = checkStatusSheet(sheet("\n## Analysis\n\n*Labelled inference.*\n"), ids);
  assert.match(findings[0], /exactly one/);
});

test("a missing Unknowns section fails", () => {
  const findings = checkStatusSheet(sheet("").replace("## Unknowns", "## Gaps"), ids);
  assert.deepEqual(findings, ['missing an "## Unknowns" section']);
});

test("file names are dated slugs", () => {
  assert.equal(STATUS_SHEET_FILE_PATTERN.test("2026-11-10-china-suspension-expiry.md"), true);
  assert.equal(STATUS_SHEET_FILE_PATTERN.test("china-suspension.md"), false);
});
