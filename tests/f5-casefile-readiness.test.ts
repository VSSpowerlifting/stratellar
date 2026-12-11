import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";

import {
  auditF5CasefileReadiness, F5_PILOT_PROJECT_IDS,
} from "@/lib/f5-casefile-readiness";
import type { PathwayInputs } from "@/lib/evidence-pathway-contract";
import type { ProjectMilestone } from "@/lib/types";
import { site } from "@/lib/site";
import {
  getAllControlMeasures, getAllEvents, getAllFinancialCommitments,
  getAllProjectDesignations, getAllProjectMilestones, getAllProjects, getAllSources,
} from "@/lib/data";
import { PHASE_III_RELEASE_CUTOFF, prePhaseIiiMilestones, prePhaseIiiSources } from "./phase-iii-release-ids";

const TODAY = "2026-10-17";
const liveCorpus = (): PathwayInputs => structuredClone({
  events: getAllEvents(),
  finances: getAllFinancialCommitments(),
  controls: getAllControlMeasures(),
  designations: getAllProjectDesignations(),
  projects: getAllProjects(),
  milestones: getAllProjectMilestones(),
  sources: getAllSources(),
});
// The October 17 snapshot excludes only the records the 8 November Phase III
// release admitted; everything else is the live corpus.
const corpus = (): PathwayInputs => {
  const live = liveCorpus();
  return {...live, milestones: prePhaseIiiMilestones(live.milestones), sources: prePhaseIiiSources(live.sources)};
};

function fixture(data: PathwayInputs, overrides: Partial<ProjectMilestone> = {}): ProjectMilestone {
  assert.ok(data.sources.some(s => s.id === "src-neo-commercial-production-2026"));
  return {
    id: "mil-f5-readiness-fixture-narva",
    projectId: "prj-ee-neo-rare-earth-magnet-project",
    kind: "production_reported",
    claimMode: "occurred",
    scope: "named_facility",
    scopeAsStated: "initial commercial magnet program (synthetic test only)",
    occurredOn: "2026-09-14",
    targetOn: null,
    sourceId: "src-neo-commercial-production-2026",
    locator: "test-only issuer release paragraph 1",
    statementOriginal: "Synthetic assertion for contract tests only",
    statementEn: "Synthetic assertion for contract tests only",
    statementEnSource: "na",
    reviewedBy: "synthetic fixture reviewer, NOT a real attestation",
    reviewedAt: TODAY,
    ...overrides,
  };
}

test("F5 readiness: Wagerup and Narva approved; Stibnite remains blocked", () => {
  const data = corpus();
  const frozen = JSON.stringify(data);
  const report = auditF5CasefileReadiness(data, TODAY);
  assert.equal(report.schemaVersion, "f5-casefile-gate-1");
  assert.equal(report.view, "current_corpus_revision");
  assert.equal(report.validationCorpusCutoff, TODAY);
  assert.deepEqual(report.pilots.map(p => p.projectId), [...F5_PILOT_PROJECT_IDS]);
  assert.equal(report.allPilotsEligibleForManualQa, false);
  assert.equal(report.nextGate, "milestone_evidence_review");
  assert.equal(report.publicReleaseAuthorized, false);
  assert.equal(report.autonomousMilestoneApprovalAuthorized, false);
  assert.equal(report.inferredCausalityAuthorized, false);
  assert.equal(report.historicalFinancialTotalsAuthorized, false);
  assert.equal(report.pilots.find(p=>p.projectId==="prj-au-alcoa-sojitz-gallium")?.registeredOccurredMilestones,1);
  assert.equal(report.pilots.find(p=>p.projectId==="prj-ee-neo-rare-earth-magnet-project")?.registeredOccurredMilestones,1);
  assert.ok(report.pilots.filter(p=>!["prj-au-alcoa-sojitz-gallium","prj-ee-neo-rare-earth-magnet-project"].includes(p.projectId)).every(p=>p.registeredOccurredMilestones===0));
  assert.deepEqual(report.pilots.filter(p => p.eligibleForManualQa).map(p => p.projectId).sort(),["prj-au-alcoa-sojitz-gallium","prj-ee-neo-rare-earth-magnet-project"].sort());
  assert.ok(report.pilots.filter(p=>!["prj-au-alcoa-sojitz-gallium","prj-ee-neo-rare-earth-magnet-project"].includes(p.projectId)).every(p=>p.blockers.some(s=>s.includes("project-native"))));
  assert.ok(report.pilots.some(p => p.legacyFinancePhysicalObservations > 0));
  assert.ok(!("amount" in report.pilots[0]));
  assert.equal(JSON.stringify(data), frozen, "read-only audit must not mutate seed");
});

test("F5 readiness: one synthetic structurally valid reviewed entry advances ONLY one pilot", () => {
  const data = corpus();
  const mil = fixture(data);
  const report = auditF5CasefileReadiness({...data, milestones: [mil]}, TODAY);
  const narva = report.pilots.find(p => p.projectId === mil.projectId)!;
  assert.equal(narva.registeredOccurredMilestones, 1);
  assert.equal(narva.occurredWithSourcePinpoint, 1);
  assert.equal(narva.eligibleForManualQa, true);
  assert.deepEqual(narva.blockers, []);
  assert.equal(report.pilots.filter(p => p.eligibleForManualQa).length, 1);
  assert.equal(report.allPilotsEligibleForManualQa, false);
  assert.equal(report.publicReleaseAuthorized, false);
});

test("F5 readiness: planned targets cannot clear an occurred milestone gate", () => {
  const data = corpus();
  const planned = fixture(data, {
    claimMode: "planned", occurredOn: null, targetOn: "2027-04-01",
  });
  const report = auditF5CasefileReadiness({...data, milestones: [planned]}, TODAY);
  const narva = report.pilots.find(p => p.projectId === planned.projectId)!;
  assert.equal(narva.registeredPlannedMilestones, 1);
  assert.equal(narva.registeredOccurredMilestones, 0);
  assert.equal(narva.eligibleForManualQa, false);
  assert.equal(report.publicReleaseAuthorized, false);
});

test("F5 readiness: an allowed null source locator still blocks external casefile QA", () => {
  const data = corpus();
  const mil = fixture(data, {locator: null});
  const report = auditF5CasefileReadiness({...data, milestones: [mil]}, TODAY);
  const narva = report.pilots.find(p => p.projectId === mil.projectId)!;
  assert.equal(narva.registeredOccurredMilestones, 1);
  assert.equal(narva.occurredWithSourcePinpoint, 0);
  assert.equal(narva.eligibleForManualQa, false);
  assert.ok(narva.blockers.some(s => s.includes("source locator")));
});

test("F5 readiness: invalid or unreviewed assertion metadata fails closed", () => {
  const data = corpus();
  assert.throws(() => auditF5CasefileReadiness({...data, milestones: [
    fixture(data, {reviewedBy: ""}),
  ]}, TODAY), /invalid published milestone contract/);
  assert.throws(() => auditF5CasefileReadiness({...data, milestones: [
    fixture(data, {occurredOn: "2026-10-10"}),
  ]}, TODAY), /after corpus cutoff|after reviewer date|later than/);
  assert.throws(() => auditF5CasefileReadiness({...data, milestones: [
    fixture(data, {scope: "whole_project", scopeAsStated: "incorrect broad scope"}),
  ]}, TODAY), /whole_project requires scopeAsStated: null/);
});

test("F5 readiness: no empty or duplicate pilots and no invented historical cutoff", () => {
  const data = corpus();
  assert.throws(() => auditF5CasefileReadiness(data, "2026-02-30"), /invalid corpus cutoff/);
  assert.throws(() => auditF5CasefileReadiness(data, TODAY, []), /nonempty and unique/);
  assert.throws(() => auditF5CasefileReadiness(data, TODAY, [
    "prj-us-stibnite", "prj-us-stibnite",
  ]), /nonempty and unique/);
  assert.throws(() => auditF5CasefileReadiness(data, TODAY, ["prj-not-real"]),
    /unknown project ID/);
});

test("F5 readiness: pilot order cannot affect report and cannot grant automatic release", () => {
  const data = corpus();
  const a = auditF5CasefileReadiness(data, TODAY, [...F5_PILOT_PROJECT_IDS].reverse());
  const b = auditF5CasefileReadiness(data, TODAY);
  assert.deepEqual(a, b);
  assert.equal(a.publicReleaseAuthorized, false);
  assert.ok(a.limitations.some(s => s.includes("maintainer signoff")));
});

test("F5 casefile CLI: JSON and human reports both remain deliberately non-publishing", () => {
  const args = ["--import", "tsx", "scripts/audit-f5-casefiles.ts"];
  const human = execFileSync(process.execPath, args, {encoding: "utf8"});
  assert.ok(human.includes("Public release: NOT AUTHORIZED"));
  assert.ok(human.includes("Curated corpus validation cutoff: " + site.lastUpdated));
  assert.ok(human.includes("Ready for manual QA: candidate only"));
  assert.ok(!human.includes("Ready for manual QA: NO"));
  const json = execFileSync(process.execPath, [...args, "--json"], {encoding: "utf8"});
  const report = JSON.parse(json);
  assert.deepEqual(report, auditF5CasefileReadiness(liveCorpus(), site.lastUpdated));
  assert.equal(report.publicReleaseAuthorized, false);
  // Since the 8 November Phase III release every pilot has a reviewed occurred
  // milestone, so each is a manual-QA candidate; release still needs signoff.
  assert.equal(report.allPilotsEligibleForManualQa, true);
});

test("F5 readiness at the frozen 8 November cutoff: Stibnite gains two reviewed workstream milestones, nothing auto-releases", () => {
  const data = liveCorpus();
  const report = auditF5CasefileReadiness(data, PHASE_III_RELEASE_CUTOFF);
  assert.equal(PHASE_III_RELEASE_CUTOFF, "2026-11-08");
  assert.equal(site.lastUpdated, "2026-12-11");
  const stibnite = report.pilots.find(p => p.projectId === "prj-us-stibnite")!;
  assert.equal(stibnite.registeredOccurredMilestones, 2);
  assert.equal(stibnite.registeredPlannedMilestones, 0);
  assert.equal(stibnite.eligibleForManualQa, true);
  assert.deepEqual(report.pilots.filter(p => p.eligibleForManualQa).map(p => p.projectId), [...F5_PILOT_PROJECT_IDS]);
  assert.equal(report.publicReleaseAuthorized, false);
  assert.equal(report.autonomousMilestoneApprovalAuthorized, false);
  assert.equal(report.inferredCausalityAuthorized, false);
});

test("F5 casefile CLI: explicit strict mode passes current coverage and still never authorizes release", () => {
  const args = ["--import", "tsx", "scripts/audit-f5-casefiles.ts"];
  // Every pilot now has a reviewed occurred milestone (8 November release), so
  // strict mode passes on the live corpus; it still never authorizes release.
  // Fail-closed behaviour on missing evidence is covered by the synthetic
  // fixture tests above.
  const strict = spawnSync(process.execPath, [...args, "--strict"], {encoding: "utf8"});
  assert.equal(strict.status, 0);
  assert.ok(strict.stdout.includes("Public release: NOT AUTHORIZED"));
  assert.ok(!strict.stdout.includes("BLOCKED: no registered source-reviewed occurred project-native milestone"));
  const jsonStrict = spawnSync(process.execPath, [...args, "--json", "--strict"], {encoding: "utf8"});
  assert.equal(jsonStrict.status, 0);
  const report = JSON.parse(jsonStrict.stdout);
  assert.equal(report.publicReleaseAuthorized, false);
});

test("F5 casefile CLI: unknown, duplicate or misleading approval flags are invalid", () => {
  const args = ["--import", "tsx", "scripts/audit-f5-casefiles.ts"];
  for (const flags of [["--publish"], ["--json", "--json"], ["--approve"]]) {
    const invalid = spawnSync(process.execPath, [...args, ...flags], {encoding: "utf8"});
    assert.equal(invalid.status, 2);
    assert.match(invalid.stderr, /Usage: npm run audit:f5-casefiles/);
    assert.equal(invalid.stdout, "");
  }
});
