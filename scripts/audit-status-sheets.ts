import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { STATUS_SHEET_FILE_PATTERN, checkStatusSheet } from "./status-sheet-rules";

const ROOT = path.resolve(__dirname, "..");
const SEED_DIR = path.join(ROOT, "data", "seed");
const SHEET_DIR = path.join(ROOT, "docs", "analysis", "status-sheets");

// Every published id, slug and code across the seed files. Reads data/seed
// only — never data/candidates — so a sheet can resolve nothing private.
function loadPublishedIds(): Set<string> {
  const ids = new Set<string>();
  for (const file of readdirSync(SEED_DIR).filter((name) => name.endsWith(".json"))) {
    const records: unknown = JSON.parse(readFileSync(path.join(SEED_DIR, file), "utf8"));
    if (!Array.isArray(records)) continue;
    for (const record of records) {
      for (const key of ["id", "slug", "code"] as const) {
        const value = (record as Record<string, unknown>)[key];
        if (typeof value === "string") ids.add(value);
      }
    }
  }
  return ids;
}

try {
  const ids = loadPublishedIds();
  const files = readdirSync(SHEET_DIR)
    .filter((name) => name.endsWith(".md") && name !== "README.md")
    .sort();
  let failures = 0;
  for (const file of files) {
    const findings = STATUS_SHEET_FILE_PATTERN.test(file)
      ? checkStatusSheet(readFileSync(path.join(SHEET_DIR, file), "utf8"), ids)
      : ["file name must be YYYY-MM-DD-slug.md"];
    if (findings.length === 0) {
      process.stdout.write(`ok    ${file}\n`);
    } else {
      failures += 1;
      process.stdout.write(`FAIL  ${file}\n${findings.map((f) => `      - ${f}\n`).join("")}`);
    }
  }
  process.stdout.write(`${files.length} sheet(s) checked against ${ids.size} published ids; ${failures} failing\n`);
  if (failures > 0) process.exitCode = 1;
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 2;
}
