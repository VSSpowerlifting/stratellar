/**
 * Public-surface gate: what the public API is allowed to serve.
 *
 * `checkPublicSurface` takes the bodies every public route handler serves (collected by
 * scripts/distribution-check.ts, the way scripts/public-response-baseline.ts collects them) and
 * fails on three things:
 *
 *   path     a JSON field path, or a CSV column, that the reviewed allowlist for that route does
 *            not name (lib/public-surface-allowlist.json). A new served field therefore needs a
 *            deliberate allowlist change, visible in review, on top of the seed classification
 *            that `npm run validate` already requires (lib/distribution-policy.ts).
 *   id       an id-shaped token (ID_TOKEN) that appears nowhere in the public data: not in
 *            data/seed, the lifecycle registry or the market-data releases. A restricted record's
 *            id has no business in a public body, whatever field carries it.
 *   marker   any synthetic restricted marker: an id containing SYNTHETIC_ID_MARK or the
 *            SYNTHETIC_CANARY text. Committed restricted fixtures carry both, so a leak of fixture
 *            material is caught even if its id were somehow public.
 *
 * `checkTextArtifacts` applies the id and marker checks to other public output (the search
 * index, the sitemap and the JSON-LD). The module is pure apart from node:zlib, which unpacks
 * ZIP exports so their members are checked too. It never imports lib/private/.
 */
import { inflateRawSync } from "node:zlib";
import { SYNTHETIC_CANARY, SYNTHETIC_ID_MARK } from "./distribution-contract";
import { leaves } from "./field-paths";

export const SURFACE_ALLOWLIST_SCHEMA = "stratellar-public-surface/1";

/** Id prefixes used anywhere in the record, the lifecycle registry or candidates. */
export const ID_PREFIXES = ["cand", "ctl", "dsg", "evt", "fc", "fin", "mil", "org", "prg", "prj", "rc", "review", "src"] as const;
/** An id-shaped token, matched as a whole word inside any text. */
export const ID_TOKEN = new RegExp(`(?<![A-Za-z0-9_-])(?:${ID_PREFIXES.join("|")})-[a-z0-9]+(?:-[a-z0-9]+)*(?![A-Za-z0-9_])`, "g");

export type PublicResponse = {
  url: string;
  /** The route template, e.g. /api/v1/events/[id]. */
  template: string;
  status: number;
  contentType: string;
  body: Uint8Array;
};

export type SurfaceAllowlist = {
  schema: typeof SURFACE_ALLOWLIST_SCHEMA;
  /** Route template → every JSON field path it may serve (normalized, lib/field-paths.ts). */
  json: Record<string, string[]>;
  /** Route template → CSV header columns, in order. JSON and CSV members of ZIP exports are keyed `template!member`. */
  csv: Record<string, string[]>;
  /** Route templates that serve other text (citation formats) or archives; only the id and marker checks apply to them. */
  text: string[];
};

export type SurfaceFinding = { kind: "path" | "id" | "marker" | "route"; where: string; detail: string };

const decoder = new TextDecoder("utf-8", { fatal: false });

/** Every id-shaped token in a text. */
export const idTokens = (text: string): string[] => text.match(ID_TOKEN) ?? [];

/** The ids in public data: every id-shaped token in any string of the given values. */
export function knownPublicIds(values: readonly unknown[]): Set<string> {
  const known = new Set<string>();
  for (const v of values) for (const l of leaves(v)) if (typeof l.value === "string") for (const t of idTokens(l.value)) known.add(t);
  return known;
}

/** Members of a ZIP archive (stored or deflated), read from its central directory. */
export function unzip(buf: Uint8Array): { name: string; data: Uint8Array }[] {
  const b = Buffer.from(buf.buffer, buf.byteOffset, buf.byteLength);
  let eocd = -1;
  for (let i = b.length - 22; i >= 0 && i >= b.length - 22 - 0xffff; i--)
    if (b.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  if (eocd < 0) throw new Error("not a ZIP archive (no end of central directory)");
  const count = b.readUInt16LE(eocd + 10);
  let p = b.readUInt32LE(eocd + 16);
  const out: { name: string; data: Uint8Array }[] = [];
  for (let n = 0; n < count; n++) {
    if (b.readUInt32LE(p) !== 0x02014b50) throw new Error("corrupt ZIP central directory");
    const method = b.readUInt16LE(p + 10);
    const size = b.readUInt32LE(p + 20);
    const nameLen = b.readUInt16LE(p + 28);
    const extraLen = b.readUInt16LE(p + 30);
    const commentLen = b.readUInt16LE(p + 32);
    const local = b.readUInt32LE(p + 42);
    const name = b.subarray(p + 46, p + 46 + nameLen).toString("utf8");
    const start = local + 30 + b.readUInt16LE(local + 26) + b.readUInt16LE(local + 28);
    const raw = b.subarray(start, start + size);
    if (method === 0) out.push({ name, data: raw });
    else if (method === 8) out.push({ name, data: inflateRawSync(raw) });
    else throw new Error(`ZIP member ${name}: unsupported compression method ${method}`);
    p += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}

/** The first line of a CSV body, split into columns (headers here are plain identifiers). */
export const csvHeader = (text: string): string[] => text.replace(/^﻿/, "").split(/\r?\n/, 1)[0].split(",");

const isJson = (ct: string) => /json/i.test(ct);
const isCsv = (ct: string) => /text\/csv/i.test(ct);
const isZip = (ct: string) => /zip/i.test(ct);

/** The texts of one response to scan for ids and markers: the body, or each member of an archive. */
function texts(r: PublicResponse): { where: string; text: string }[] {
  if (isZip(r.contentType)) return unzip(r.body).map((m) => ({ where: `${r.url}!${m.name}`, text: decoder.decode(m.data) }));
  return [{ where: r.url, text: decoder.decode(r.body) }];
}

/** Id and marker checks over one text. */
export function scanText(where: string, text: string, known: ReadonlySet<string>): SurfaceFinding[] {
  const findings: SurfaceFinding[] = [];
  if (text.includes(SYNTHETIC_CANARY)) findings.push({ kind: "marker", where, detail: `contains ${SYNTHETIC_CANARY}` });
  if (text.includes(SYNTHETIC_ID_MARK)) findings.push({ kind: "marker", where, detail: `contains a synthetic id mark (${SYNTHETIC_ID_MARK})` });
  const unknown = new Set(idTokens(text).filter((t) => !known.has(t)));
  for (const t of [...unknown].sort()) findings.push({ kind: "id", where, detail: `id "${t}" appears in no public record, lifecycle entry or market release` });
  return findings;
}

/** The allowlist that the given responses would need. Used only to propose an update for review. */
export function proposeAllowlist(responses: readonly PublicResponse[]): SurfaceAllowlist {
  const json: Record<string, Set<string>> = {};
  const csv: Record<string, string[]> = {};
  const text = new Set<string>();
  for (const r of responses) {
    if (isJson(r.contentType)) {
      const set = (json[r.template] ??= new Set());
      for (const l of leaves(JSON.parse(decoder.decode(r.body)))) set.add(l.path);
    } else if (isCsv(r.contentType)) csv[r.template] = csvHeader(decoder.decode(r.body));
    else {
      text.add(r.template);
      if (isZip(r.contentType))
        for (const m of unzip(r.body)) {
          if (m.name.endsWith(".csv")) csv[`${r.template}!${m.name}`] = csvHeader(decoder.decode(m.data));
          if (m.name.endsWith(".json")) {
            const set = (json[`${r.template}!${m.name}`] ??= new Set());
            for (const l of leaves(JSON.parse(decoder.decode(m.data)))) set.add(l.path);
          }
        }
    }
  }
  const sortObj = <T>(o: Record<string, T>) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));
  return {
    schema: SURFACE_ALLOWLIST_SCHEMA,
    json: sortObj(Object.fromEntries(Object.entries(json).map(([k, s]) => [k, [...s].sort()]))),
    csv: sortObj(csv),
    text: [...text].sort(),
  };
}

/**
 * Check served public bodies against the allowlist and the public id set. A route the allowlist
 * does not know, or a body of a kind its entry does not expect, is itself a finding.
 */
export function checkPublicSurface(responses: readonly PublicResponse[], allowlist: SurfaceAllowlist, known: ReadonlySet<string>): SurfaceFinding[] {
  if (allowlist.schema !== SURFACE_ALLOWLIST_SCHEMA) return [{ kind: "route", where: "allowlist", detail: `unknown allowlist schema "${String(allowlist.schema)}"` }];
  const findings: SurfaceFinding[] = [];
  const json = new Map(Object.entries(allowlist.json).map(([k, v]) => [k, new Set(v)]));
  const textRoutes = new Set(allowlist.text);
  for (const r of responses) {
    if (isJson(r.contentType)) {
      const allowed = json.get(r.template);
      if (!allowed) findings.push({ kind: "route", where: r.url, detail: `JSON route ${r.template} is not in the public-surface allowlist` });
      else {
        let parsed: unknown;
        try {
          parsed = JSON.parse(decoder.decode(r.body));
        } catch {
          findings.push({ kind: "route", where: r.url, detail: "body is not valid JSON" });
          continue;
        }
        const extra = new Set<string>();
        for (const l of leaves(parsed)) if (!allowed.has(l.path)) extra.add(l.path);
        for (const p of [...extra].sort()) findings.push({ kind: "path", where: r.url, detail: `field path "${p}" is not allowlisted for ${r.template}` });
      }
    } else if (isCsv(r.contentType)) {
      const allowed = allowlist.csv[r.template];
      const header = csvHeader(decoder.decode(r.body));
      if (!allowed) findings.push({ kind: "route", where: r.url, detail: `CSV route ${r.template} is not in the public-surface allowlist` });
      else if (header.join(",") !== allowed.join(","))
        findings.push({ kind: "path", where: r.url, detail: `CSV header differs from the allowlist: ${header.filter((h) => !allowed.includes(h)).join(", ") || "column order"}` });
    } else if (!textRoutes.has(r.template)) findings.push({ kind: "route", where: r.url, detail: `route ${r.template} (${r.contentType}) is not in the public-surface allowlist` });
    else if (isZip(r.contentType))
      for (const m of unzip(r.body)) {
        const where = `${r.url}!${m.name}`;
        const key = `${r.template}!${m.name}`;
        if (m.name.endsWith(".csv")) {
          const allowed = allowlist.csv[key];
          const header = csvHeader(decoder.decode(m.data));
          if (!allowed || header.join(",") !== allowed.join(",")) findings.push({ kind: "path", where, detail: "archive member CSV header is not allowlisted" });
        } else if (m.name.endsWith(".json")) {
          const allowed = json.get(key);
          if (!allowed) findings.push({ kind: "route", where, detail: "archive member JSON is not in the allowlist" });
          else for (const p of [...new Set(leaves(JSON.parse(decoder.decode(m.data))).map((l) => l.path))].sort())
            if (!allowed.has(p)) findings.push({ kind: "path", where, detail: `field path "${p}" is not allowlisted` });
        }
      }
    for (const t of texts(r)) findings.push(...scanText(t.where, t.text, known));
  }
  return findings;
}

/** Id and marker checks over other public output: search index, sitemap, JSON-LD. */
export function checkTextArtifacts(artifacts: readonly { name: string; value: unknown }[], known: ReadonlySet<string>): SurfaceFinding[] {
  return artifacts.flatMap((a) => scanText(a.name, typeof a.value === "string" ? a.value : JSON.stringify(a.value), known));
}
