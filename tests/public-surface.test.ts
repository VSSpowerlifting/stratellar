import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { deflateRawSync } from "node:zlib";
import { SYNTHETIC_CANARY } from "../lib/distribution-contract";
import { checkPublicSurface, checkTextArtifacts, knownPublicIds, type PublicResponse, type SurfaceAllowlist } from "../lib/public-surface";
import { ALLOWLIST_PATH, collectPublicResponses, publicDataValues, runDistributionCheck } from "../scripts/distribution-check";

const allowlist = JSON.parse(readFileSync(ALLOWLIST_PATH, "utf8")) as SurfaceAllowlist;
const known = knownPublicIds(publicDataValues());
const enc = new TextEncoder();
const json = (url: string, template: string, value: unknown): PublicResponse => ({
  url,
  template,
  status: 200,
  contentType: "application/json; charset=utf-8",
  body: enc.encode(JSON.stringify(value)),
});

let real: PublicResponse[] | undefined;
const responses = async () => (real ??= await collectPublicResponses());

test("public surface: every public response passes the gate (1056 existing bodies plus /api/v1/relationships, search, sitemap, JSON-LD)", async () => {
  const { responses: n, findings } = await runDistributionCheck();
  assert.equal(n, 1057);
  assert.deepEqual(findings, []);
});

test("public surface: an injected unknown field path is caught", async () => {
  const org = (await responses()).find((r) => r.template === "/api/v1/organizations/[id]")!;
  const body = JSON.parse(new TextDecoder().decode(org.body));
  body.organization.internalMargin = "12%";
  const f = checkPublicSurface([json(org.url, org.template, body)], allowlist, known);
  assert.ok(f.some((x) => x.kind === "path" && x.detail.includes("organization.internalMargin")), JSON.stringify(f));
});

test("public surface: an injected private id is caught in any field, even an allowlisted one", async () => {
  const org = (await responses()).find((r) => r.template === "/api/v1/organizations/[id]")!;
  const body = JSON.parse(new TextDecoder().decode(org.body));
  body.organization.notes = "See org-acme-holdings for the parent.";
  const f = checkPublicSurface([json(org.url, org.template, body)], allowlist, known);
  assert.deepEqual(f.map((x) => x.kind), ["id"]);
  assert.match(f[0].detail, /org-acme-holdings/);
});

test("public surface: synthetic ids and the canary are caught, including in CSV and text bodies", () => {
  const csv: PublicResponse = {
    url: "/api/export/sources.csv",
    template: "/api/export/sources.csv",
    status: 200,
    contentType: "text/csv; charset=utf-8",
    body: enc.encode(allowlist.csv["/api/export/sources.csv"].join(",") + `\nsrc-syn-1,${SYNTHETIC_CANARY}\n`),
  };
  const f = checkPublicSurface([csv], allowlist, known);
  assert.ok(f.some((x) => x.kind === "marker" && /canary|CANARY/.test(x.detail)));
  assert.ok(f.some((x) => x.kind === "marker" && /synthetic id/.test(x.detail)));
  assert.ok(f.some((x) => x.kind === "id" && x.detail.includes("src-syn-1")));
});

test("public surface: a changed CSV header, an unknown route and an unlisted archive member fail", () => {
  const csv: PublicResponse = { url: "/api/export/sources.csv", template: "/api/export/sources.csv", status: 200, contentType: "text/csv", body: enc.encode("id,title,secretTerms\n") };
  const newRoute = json("/api/v1/deals", "/api/v1/deals", []);
  // A minimal stored ZIP with one unlisted JSON member.
  const data = Buffer.from(deflateRawSync(Buffer.from('{"x":1}')));
  const name = Buffer.from("deals.json");
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(8, 8);
  local.writeUInt32LE(data.length, 18);
  local.writeUInt16LE(name.length, 26);
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(8, 10);
  central.writeUInt32LE(data.length, 20);
  central.writeUInt16LE(name.length, 28);
  central.writeUInt32LE(0, 42);
  const cdOffset = local.length + name.length + data.length;
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(1, 8);
  eocd.writeUInt16LE(1, 10);
  eocd.writeUInt32LE(central.length + name.length, 12);
  eocd.writeUInt32LE(cdOffset, 16);
  const zip: PublicResponse = {
    url: "/api/export/controls-snapshot.zip",
    template: "/api/export/controls-snapshot.zip",
    status: 200,
    contentType: "application/zip",
    body: Buffer.concat([local, name, data, central, name, eocd]),
  };
  const f = checkPublicSurface([csv, newRoute, zip], allowlist, known);
  assert.ok(f.some((x) => x.where === csv.url && x.kind === "path"));
  assert.ok(f.some((x) => x.where === newRoute.url && x.kind === "route"));
  assert.ok(f.some((x) => x.where.endsWith("!deals.json") && x.kind === "route"));
});

test("public surface: search, sitemap and JSON-LD checks catch a leaked id", () => {
  const f = checkTextArtifacts([{ name: "search-index", value: [{ id: "prj-syn-mine", title: "x" }] }], known);
  assert.ok(f.some((x) => x.kind === "id") && f.some((x) => x.kind === "marker"));
});

test("public surface: an allowlist with an unknown schema fails closed", () => {
  const f = checkPublicSurface([], { ...allowlist, schema: "v0" as never }, known);
  assert.equal(f[0].kind, "route");
});
