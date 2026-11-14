import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

export const sha256 = (buf: Buffer | string) => createHash("sha256").update(buf).digest("hex");

export function readVerified(path: string, expectedSha: string, expectedBytes?: number): Buffer {
  const buf = readFileSync(path);
  const got = sha256(buf);
  if (got !== expectedSha) throw new Error(`${path}: SHA-256 ${got} does not match pinned ${expectedSha}`);
  if (expectedBytes !== undefined && buf.length !== expectedBytes) throw new Error(`${path}: ${buf.length} bytes, pinned ${expectedBytes}`);
  return buf;
}

/** JSON with two-space indent and a trailing newline. Key order is the insertion order. */
export const stableJson = (v: unknown) => JSON.stringify(v, null, 2) + "\n";

export function csvCell(v: unknown): string {
  if (v === null || v === undefined) return "";
  const s = typeof v === "number" ? (Number.isInteger(v) ? String(v) : String(Number(v.toFixed(10)))) : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(header: readonly string[], rows: ReadonlyArray<Record<string, unknown>>): string {
  return [header.join(","), ...rows.map((r) => header.map((h) => csvCell(r[h])).join(","))].join("\n") + "\n";
}

export function writeFile(path: string, content: string | Buffer): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}
