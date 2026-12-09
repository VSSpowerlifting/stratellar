/**
 * A10 correction: Announcement No. 51 of 2024 repealed Nos. 23 (2023) and 33 (2024) from 1 December 2024
 * (Annex 2 items VII and XI) and carried the licensed items into Annex 1. These tests pin the substantive
 * answers the corrected record gives, against the issued 12 November archive where history predates the fix.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { readControlsArchive } from "@/lib/controls-release-archive";
import { APPROVED_CLAUSE_LABELS, APPROVED_LOCATORS } from "@/lib/controls-feed-register";
import { controlStatusOn } from "@/lib/capital-control";
import { getAllControlMeasures, getControlMeasureById, getEventById, getMaterialBySlug } from "@/lib/data";
import { buildLatticeModel, type LatticeControl } from "@/lib/lattice";
import { buildDataset, controlMeasuresCsv } from "@/lib/export";
import { site } from "@/lib/site";

const issued = readControlsArchive("2026-11-12");
const LIST = "evt-cn-dual-use-list-2024";
const BASIS = ["evt-cn-ecl-2020", "evt-cn-decree-792-2024"];
const BASIS_AS_STATED = "《中华人民共和国出口管制法》《中华人民共和国两用物项出口管制条例》";

const PAIRS = [
  {
    predecessor: "ctl-cn-gage-2023-export-licensing",
    event: "evt-cn-gage-2023",
    successor: "ctl-cn-list-2024-gallium-germanium-licensing",
    codes: ["3C001", "3C002"],
    annex2: "Annex 2, item VII (p. 1)",
  },
  {
    predecessor: "ctl-cn-antimony-2024-export-licensing",
    event: "evt-cn-antimony-2024",
    successor: "ctl-cn-list-2024-antimony-licensing",
    codes: ["3C003", "3E003"],
    annex2: "Annex 2, item XI (p. 2)",
  },
  {
    predecessor: "ctl-cn-antimony-2024-superhard-licensing",
    event: "evt-cn-antimony-2024",
    successor: "ctl-cn-list-2024-superhard-licensing",
    codes: ["2A901", "2B005", "2B901", "2C901", "2E901"],
    annex2: "Annex 2, item XI (p. 2)",
  },
] as const;

const must = <T>(x: T | undefined, what: string): T => {
  assert.ok(x, what);
  return x;
};
const row = (h: { status: string; date: string | null; sourceId: string; until?: string | null; note?: string | null }) => [h.status, h.date, h.sourceId, h.until ?? null, h.note ?? null];

for (const p of PAIRS) {
  test(`${p.predecessor}: Release I history kept, revoked 1 December 2024 by Annex 2`, () => {
    const m = must(getControlMeasureById(p.predecessor), p.predecessor);
    const archived = issued.rows.statusHistory.filter((h) => h.measureId === p.predecessor).sort((a, b) => Number(a.sequence) - Number(b.sequence));
    assert.ok(archived.length >= 2);
    assert.deepEqual(m.statusHistory.slice(0, archived.length).map(row), archived.map((h) => row(h as never)));
    assert.equal(m.statusHistory.length, archived.length + 1);
    assert.deepEqual(row(m.statusHistory.at(-1)!), ["revoked", "2024-12-01", "src-mofcom-2024-51-annex-2", null, null]);
    assert.ok(m.evidence.some((e) => e.sourceId === "src-mofcom-2024-51-annex-2" && e.locator === p.annex2 && e.supports.includes("status")));
    assert.equal(controlStatusOn(m, "2024-11-30"), "in_force");
    assert.equal(controlStatusOn(m, "2024-12-01"), "revoked");
    assert.equal(controlStatusOn(m, site.legalStatusAsOf), "revoked");
  });

  test(`${p.successor}: in force from 1 December 2024 on both legal instruments, exact List entries`, () => {
    const m = must(getControlMeasureById(p.successor), p.successor);
    assert.equal(m.eventId, LIST);
    assert.deepEqual(m.productCodes.map((c) => c.code), p.codes);
    assert.ok(m.productCodes.every((c) => c.system === "cn_control_number"), "List control numbers only, no customs codes");
    assert.deepEqual(m.modifiesMeasureIds, [p.predecessor]);
    assert.deepEqual(m.legalBasisEventIds, BASIS);
    assert.equal(m.legalBasisAsStated, BASIS_AS_STATED);
    assert.deepEqual(m.statusHistory.map(row), [["in_force", "2024-12-01", "src-mofcom-2024-51", null, "自2024年12月1日起实施。"]]);
    const op = must(m.evidence.find((e) => e.sourceId === "src-mofcom-2024-51"), "operative paragraph evidence");
    assert.deepEqual([...op.supports].sort(), ["legal_basis", "status"]);
    assert.ok(!m.evidence.some((e) => e.sourceId === "src-mofcom-2024-51-annex-1" && e.supports.includes("status")));
    assert.ok(m.evidence.some((e) => e.sourceId === "src-mofcom-2024-51-annex-2" && e.locator === p.annex2));
    assert.equal(controlStatusOn(m, "2024-11-30"), null);
    assert.equal(controlStatusOn(m, site.legalStatusAsOf), "in_force");
    const predecessor = must(getControlMeasureById(p.predecessor), p.predecessor);
    if (predecessor.materialIds.length) assert.deepEqual(m.materialIds, predecessor.materialIds);
  });

  test(`${p.event}: superseded by the List event`, () => {
    const e = must(getEventById(p.event), p.event);
    assert.equal(e.supersededByEventId, LIST);
  });
}

test("the 2026-11-12 archive itself is unchanged: 53 clauses, its predecessors still in force there", () => {
  assert.equal(issued.rows.clauses.length, 53);
  for (const p of PAIRS) {
    assert.ok(!issued.rows.clauses.some((c) => c.id === p.successor));
    const last = issued.rows.statusHistory.filter((h) => h.measureId === p.predecessor).at(-1);
    assert.equal(last?.status, "in_force");
  }
});

test("the graphite successor names the same two instruments; its in-force entry stays cited to Annex 1", () => {
  const m = must(getControlMeasureById("ctl-cn-list-2024-graphite-licensing"), "graphite successor");
  assert.deepEqual(m.legalBasisEventIds, BASIS);
  assert.equal(m.legalBasisAsStated, BASIS_AS_STATED);
  assert.deepEqual(m.statusHistory.map((h) => [h.status, h.date, h.sourceId]), [["in_force", "2024-12-01", "src-mofcom-2024-51-annex-1"]]);
});

test("materials link the List event; affected sectors are unchanged", () => {
  for (const slug of ["gallium", "germanium", "antimony"]) {
    assert.ok(must(getMaterialBySlug(slug), slug).eventIds.includes(LIST), slug);
  }
  assert.deepEqual(getEventById("evt-cn-gage-2023")?.affectedSectors, ["semiconductor", "energy", "defense"]);
  assert.deepEqual(getEventById("evt-cn-antimony-2024")?.affectedSectors, ["defense", "semiconductor", "industrial"]);
});

test("2B005 is recorded once and not linked to the 2025 clause", () => {
  const holders = getAllControlMeasures().filter((m) => m.eventId === LIST && m.productCodes.some((c) => c.code === "2B005"));
  assert.deepEqual(holders.map((m) => m.id), ["ctl-cn-list-2024-superhard-licensing"]);
  const superhard = holders[0];
  assert.ok(!superhard.modifiesMeasureIds.includes("ctl-cn-superhard-2025-55-2b005-b"));
  const later = getControlMeasureById("ctl-cn-superhard-2025-55-2b005-b");
  if (later) assert.ok(!later.modifiesMeasureIds.includes(superhard.id));
});

test("unaffected No. 46 provisions keep their Release I status histories", () => {
  for (const id of ["ctl-cn-us-2024-military-end-use-ban"]) {
    const m = must(getControlMeasureById(id), id);
    const archived = issued.rows.statusHistory.filter((h) => h.measureId === id);
    assert.deepEqual(m.statusHistory.map((h) => [h.status, h.date, h.sourceId, h.until ?? null]), archived.map((h) => [h.status, h.date, h.sourceId, h.until ?? null]));
  }
  for (const id of ["ctl-cn-us-2024-gallium-germanium-antimony-denial", "ctl-cn-us-2024-graphite-end-use-review"]) {
    const m = must(getControlMeasureById(id), id);
    const archived = issued.rows.statusHistory.filter((h) => h.measureId === id);
    assert.deepEqual(m.statusHistory.slice(0, archived.length).map((h) => [h.status, h.date, h.sourceId, h.until ?? null]), archived.map((h) => [h.status, h.date, h.sourceId, h.until ?? null]));
  }
});

test("open readings stay visible in the record", () => {
  const gage = must(getControlMeasureById("ctl-cn-list-2024-gallium-germanium-licensing"), "gage");
  assert.match(String(gage.notes), /3C001\.a–h and 3C002\.a–f correspond item for item/);
  assert.match(String(gage.notes), /“衬底”.*not resolved here/);
  assert.match(String(must(getControlMeasureById("ctl-cn-list-2024-antimony-licensing"), "sb").notes), /3C003\.a–f is restructured/);
  const superhard = String(must(getControlMeasureById("ctl-cn-list-2024-superhard-licensing"), "superhard").notes);
  assert.match(superhard, /任一特性/);
  assert.match(superhard, /Whether these changes alter scope is not resolved here/);
});

test("dating: 15 November kept, 12 November gazette disclosed, no signing date asserted", () => {
  const e = must(getEventById(LIST), LIST);
  assert.equal(e.date, "2024-11-15");
  assert.match(e.analyticalSignificance ?? "", /15 November 2024.*中国对外经济贸易文告 12 November 2024; the record uses 15 November\./);
  assert.doesNotMatch(JSON.stringify(e), /sign(ed|ing|ature)/i);
  assert.match(e.analyticalSignificance ?? "", /three earlier announcements \(Nos\. 23 and 39 of 2023 and No\. 33 of 2024\)/);
  assert.doesNotMatch(e.analyticalSignificance ?? "", /four/);
});

const QUALIFIERS: Record<string, string[]> = {
  "ctl-cn-list-2024-antimony-licensing": [
    "inorganic-element basis (无机元素基准)",
    "trimethylantimony, triethylantimony and other organic antimony compounds",
    "including hydrides diluted in inert gas or hydrogen",
    "antimony oxides of 99.99% purity or more",
    "more than 99.99999% purity",
    "dislocation density below 50 per square centimetre",
  ],
  "ctl-cn-list-2024-superhard-licensing": [
    "dedicated to six-sided presses (六面顶压机专用)",
    "synthesis pressure above 5 GPa",
    "specially designed or manufactured (专门设计或制造",
    "microwave power above 10 kW",
    "X/Y/Z three-axis synchronous pressing, specially designed or manufactured",
    "3 inches or more in diameter",
    "visible-light transmittance of 65% or more",
  ],
};

test("antimony and superhard successor scopes keep the List's qualifiers in the record and in the exports", () => {
  const csv = controlMeasuresCsv();
  const dataset = JSON.stringify(buildDataset());
  for (const [id, phrases] of Object.entries(QUALIFIERS)) {
    const scope = must(getControlMeasureById(id), id).productScopeAsStated ?? "";
    for (const phrase of phrases) {
      assert.ok(scope.includes(phrase), `${id} scope: ${phrase}`);
      assert.ok(csv.includes(phrase), `${id} CSV: ${phrase}`);
      assert.ok(dataset.includes(phrase), `${id} dataset: ${phrase}`);
    }
  }
});

test("option A: the List successors carry no stage, so stage views show only the revoked predecessors", () => {
  for (const p of PAIRS) assert.deepEqual(must(getControlMeasureById(p.successor), p.successor).controlledStages, []);
  const model = buildLatticeModel(site.lastUpdated);
  const placed = new Set(Object.values(model.cells).flatMap((c) => c.controls));
  for (const p of PAIRS) assert.ok(!placed.has(p.successor), p.successor);
  for (const id of ["ctl-cn-gage-2023-export-licensing", "ctl-cn-antimony-2024-export-licensing"]) {
    assert.ok(placed.has(id), id);
    assert.equal((model.records[id] as LatticeControl).statusKey, "revoked");
  }
  assert.deepEqual(model.cells["gallium|processing"].controls, ["ctl-cn-gage-2023-export-licensing"]);
  for (const [slug, id] of [
    ["gallium", "ctl-cn-list-2024-gallium-germanium-licensing"],
    ["germanium", "ctl-cn-list-2024-gallium-germanium-licensing"],
    ["antimony", "ctl-cn-list-2024-antimony-licensing"],
  ] as const) {
    const materialId = must(getMaterialBySlug(slug), slug).id;
    assert.ok(model.unstaged[materialId]?.controls.includes(id), `${slug} lists ${id} among entries with no stage`);
    assert.equal((model.records[id] as LatticeControl).statusKey, "in_force");
  }
});

test("the feed register is unchanged: the new A10 labels and locators stay withheld from the integration feed", () => {
  // The feed profile embeds the register, so registering these strings would change the reproducible
  // identity of the 12 November feed release without adding content (the feed is built from the archive).
  // Registration is a founder decision for the release that carries A10 into the feed.
  const strings = new Set(
    PAIRS.flatMap((p) => {
      const m = must(getControlMeasureById(p.successor), p.successor);
      return [m.clause, ...m.evidence.map((e) => e.locator)];
    }),
  );
  for (const s of strings) {
    if (s === "Annex 2, item VIII") continue;
    assert.ok(!APPROVED_CLAUSE_LABELS.includes(String(s)) && !APPROVED_LOCATORS.includes(String(s)), String(s));
  }
});
