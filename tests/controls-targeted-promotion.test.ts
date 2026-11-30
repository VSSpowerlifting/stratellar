import assert from "node:assert/strict";
import test from "node:test";
import { readControlsArchive } from "@/lib/controls-release-archive";
import { applyReviewOverlay, type ReviewOverlay } from "@/lib/controls-review-overlay";
import { buildDataset, controlMeasuresCsv, controlStatusHistoryCsv, eventsCsv, sourcesCsv } from "@/lib/export";
import { site } from "@/lib/site";
import overlay from "@/research/controls-review/rc-cn-mofcom-59-2026.json";

const issued = readControlsArchive("2026-11-12");
const { snapshot: staged, pending, reviewVersion } = applyReviewOverlay(issued, overlay as ReviewOverlay);
const { events, clauses, sources, statusHistory } = staged.rows;
const no72 = "evt-cn-mofcom-72-2025";
const no59 = "evt-cn-mofcom-59-2026";
const affected = ["ctl-cn-us-2024-gallium-germanium-antimony-denial", "ctl-cn-us-2024-graphite-end-use-review"];
const military = "ctl-cn-us-2024-military-end-use-ban";

test("the pending overlay stages #283's single source-linked No. 72 event identity", () => {
  const hits = events.filter((event) => event.id === no72);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].date, "2025-11-09");
  assert.equal(hits[0].documentNumber, "MOFCOM Announcement No. 72 (2025)");
  assert.equal(hits[0].titleOriginalLang, "zh");
  assert.match(String(hits[0].titleOriginal), /2025年第72号/);
  assert.ok((hits[0].sourceIds as string[]).includes("src-mofcom-72"));
  assert.ok((hits[0].affectedMaterialIds as string[]).includes("graphite"));
  assert.ok(sources.some((source) => source.id === "src-mofcom-72"));
  assert.ok(events.some((event) => event.id === no59 && event.date === "2026-11-24"));
  for (const separateId of ["china-rare-earth-suspension-2025-11", "china-rare-earth-suspension-extension-2026-11"]) {
    assert.ok(events.some((event) => event.id === separateId));
  }
});

test("Nos. 72 and 59 apply only to the two paragraph-2 clauses with adjacent inclusive windows", () => {
  for (const [sourceId, date, until] of [
    ["src-mofcom-72", "2025-11-09", "2026-11-27"],
    ["src-mofcom-2026-59", "2026-11-28", "2027-01-27"],
  ]) {
    const rows = statusHistory.filter((entry) => entry.sourceId === sourceId);
    assert.deepEqual(rows.map((entry) => entry.measureId).sort(), affected);
    for (const row of rows) {
      assert.equal(clauses.find((clause) => clause.id === row.measureId)?.eventId, "evt-cn-us-ban-2024");
      assert.deepEqual([row.status, row.date, row.until], ["suspended", date, until]);
    }
  }
  const militaryHistory = statusHistory.filter((entry) => entry.measureId === military);
  assert.deepEqual(militaryHistory, issued.rows.statusHistory.filter((entry) => entry.measureId === military));
  assert.equal(militaryHistory.at(-1)?.status, "in_force");
});

test("the graphite crosswalk preserves its historical scope and the approved public records contain the targeted cohort", () => {
  const successor = clauses.find((clause) => clause.id === "ctl-cn-list-2024-graphite-licensing");
  assert.ok(successor);
  assert.deepEqual((successor.productCodes as { code: string }[]).map((item) => item.code), ["1C108.b", "1C108.c"]);
  assert.deepEqual(successor.modifiesMeasureIds, ["ctl-cn-graphite-2023-export-licensing"]);
  for (const [source, date, status, ids] of [
    ["src-mofcom-2024-51-annex-1", "2024-12-01", "in_force", [successor.id]],
    ["src-mofcom-2024-51-annex-2", "2024-12-01", "revoked", ["ctl-cn-graphite-2023-decontrol", "ctl-cn-graphite-2023-export-licensing"]],
  ] as const) {
    const rows = statusHistory.filter((entry) => entry.sourceId === source);
    assert.deepEqual(rows.map((entry) => entry.measureId).sort(), ids);
    assert.ok(rows.every((entry) => entry.date === date && entry.status === status));
  }

  assert.equal(pending.reviewState, "pending_human_adjudication");
  assert.notEqual(reviewVersion, issued.manifest.datasetVersion);
  assert.equal(staged.manifest.asOf, "2026-11-12");
  assert.equal(site.legalStatusAsOf, issued.manifest.asOf);
  const publicOutputs = [JSON.stringify(buildDataset()), eventsCsv(), controlMeasuresCsv(), controlStatusHistoryCsv(), sourcesCsv()];
  for (const id of [...pending.eventIds, ...pending.measureIds, ...pending.sourceIds]) {
    assert.ok(publicOutputs[0].includes(id), id);
  }
  const live = buildDataset();
  assert.equal(live.events.filter((event) => event.id === no72).length, 1);
  for (const id of affected) {
    const row = live.controlMeasures.find((measure) => measure.id === id);
    assert.ok(row);
    assert.deepEqual(row.statusHistory.filter((entry) => entry.sourceId === "src-mofcom-2026-59").map((entry) => [entry.status, entry.date, entry.until]), [["suspended", "2026-11-28", "2027-01-27"]]);
  }
  const liveMilitary = live.controlMeasures.find((measure) => measure.id === military);
  assert.ok(liveMilitary);
  assert.deepEqual(liveMilitary.statusHistory.map((entry) => [entry.status, entry.date, entry.until, entry.sourceId]), issued.rows.statusHistory.filter((entry) => entry.measureId === military).map((entry) => [entry.status, entry.date, entry.until, entry.sourceId]));
  for (const id of [no72, no59, "evt-cn-dual-use-list-2024"]) {
    const event = live.events.find((row) => row.id === id);
    assert.equal(event?.verificationStatus, "verified");
    assert.equal(event?.lifecycle?.verifiedAt, "2026-11-30");
  }
});
