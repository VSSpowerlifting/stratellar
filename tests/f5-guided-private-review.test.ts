import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import queue from "../research/project-execution/m3-2-source-review-queue.json";
import template from "../research/project-execution/m3-2-adjudications.example.json";
import { getAllFinancialCommitments,getAllProjectMilestones,getAllProjects,getAllSources } from "../lib/data";
import { site } from "../lib/site";
import {
  parseGuidedReviewArgs,privateReviewPathFor,prepareGuidedReview,buildGuidedPrivateDecisions,
  type GuidedReviewRefs,type HumanReviewInput,
} from "../scripts/f5-guided-private-review";
import type {PendingProjectExecutionRow,SourceReviewDecision} from "../scripts/adjudicate-project-execution";
import { PHASE_III_RELEASE_CUTOFF, PRE_PHASE_III_CUTOFF, PUBLIC_MILESTONE_IDS_AT_PHASE_III } from "./phase-iii-release-ids";

const narva="review-m3-2-neo-narva-magnets";
const records=queue as PendingProjectExecutionRow[];
const refs=():GuidedReviewRefs=>({
  projects:getAllProjects(),sources:getAllSources(),commitments:getAllFinancialCommitments(),
  // Historical pre-Narva public state (Wagerup only, same cutoff) so nonpublishing
  // review-construction tests can still exercise the now-published Narva queue row.
  currentPublicMilestones:getAllProjectMilestones().filter(m=>m.id!=="mil-ee-neo-narva-commercial-production-reported-2026"),
  currentPublicCutoff:"2026-11-03", // explicit historical fixture, never the live cutoff
});
const choices=(over:Partial<HumanReviewInput>={}):HumanReviewInput=>({
  verdict:"approved",reviewedBy:"SYNTHETIC REGRESSION TEST (not a real reviewer)",
  reviewedAt:"2026-11-03",
  rationale:"Synthetic test only: the original issuer reports an initial commercial production phase; actual start day was not independently established.",
  checks:{fullSourceRead:true,quotedPassageMatches:true,scopeIsExplicit:true,eventAndEvidenceDatesSeparated:true,noFinancingOrOperationsInference:true},
  proposedMilestoneId:"mil-ee-neo-narva-initial-commercial-output-reported",
  manuallyCopiedDigest:prepareGuidedReview(records,refs(),narva,"2026-11-03").worksheet.reviewInputDigestSha256,
  ...over,
});
const review=(over:Partial<HumanReviewInput>={},t=template as unknown as SourceReviewDecision[],r=refs(),cutoff="2026-11-03",today="2026-11-03")=>
  buildGuidedPrivateDecisions(records,t,r,narva,cutoff,today,choices(over));

test("review session always uses one canonical gitignored per-candidate path",()=>{
  assert.equal(privateReviewPathFor(narva),".project-execution-review/review-m3-2-neo-narva-magnets.adjudications.json");
  assert.throws(()=>privateReviewPathFor("../../data/seed/project-milestones.json"),/Invalid canonical review ID/);
  assert.throws(()=>privateReviewPathFor("review-m3-2-nearby/secret"),/Invalid canonical review ID/);
  assert.deepEqual(parseGuidedReviewArgs(["--id",narva,"--proposed-cutoff","2026-11-03"]),{id:narva,proposedCutoff:"2026-11-03"});
  assert.deepEqual(parseGuidedReviewArgs(["--proposed-cutoff","2026-11-03","--id",narva]),{id:narva,proposedCutoff:"2026-11-03"});
  assert.throws(()=>parseGuidedReviewArgs(["--id",narva]),/explicit real proposed cutoff/);
  assert.throws(()=>parseGuidedReviewArgs(["--id",narva,"--proposed-cutoff","2026-02-30"]),/explicit real proposed cutoff/);
  assert.throws(()=>parseGuidedReviewArgs(["--id",narva,"--id",narva,"--proposed-cutoff","2026-11-03"]),/Usage:/);
});

test("already published Wagerup and Narva are unavailable for accidental second review",()=>{
  assert.deepEqual(getAllProjectMilestones().map(x=>x.id),[...PUBLIC_MILESTONE_IDS_AT_PHASE_III]);
  assert.throws(()=>prepareGuidedReview(records,{...refs(),currentPublicMilestones:getAllProjectMilestones()},narva,"2026-11-03"),/Already published/);
  assert.throws(()=>prepareGuidedReview(records,refs(),"review-m3-2-alcoa-wagerup","2026-11-03"),/Already published/);
  assert.equal(PHASE_III_RELEASE_CUTOFF,"2026-11-08");
  assert.equal(site.lastUpdated,"2026-12-11");
});

test("new guided-review sessions reject superseded publication cutoffs",()=>{
  const live={...refs(),currentPublicCutoff:site.lastUpdated};
  assert.equal(live.currentPublicCutoff,"2026-12-11");
  assert.equal(PHASE_III_RELEASE_CUTOFF,"2026-11-08");
  assert.throws(()=>prepareGuidedReview(records,live,narva,"2026-11-03"),
    /CURRENT public corpus revision/);
  assert.throws(()=>prepareGuidedReview(records,live,narva,PRE_PHASE_III_CUTOFF),
    /CURRENT public corpus revision/,"the superseded 6 Nov cutoff cannot open a new session");
  assert.doesNotThrow(()=>prepareGuidedReview(records,live,narva,site.lastUpdated));
});

test("unresolved taxonomy cannot be approved by a guided checklist",()=>{
  assert.throws(()=>prepareGuidedReview(records,refs(),"review-m3-2-inl-demonstration","2026-11-03"),/TAXONOMY BLOCKED/);
  assert.throws(()=>prepareGuidedReview(records,refs(),"review-m3-2-stibnite-burntlog","2026-11-03"),/TAXONOMY BLOCKED/);
  assert.throws(()=>prepareGuidedReview(records,refs(),"review-m3-2-no-such-case","2026-11-03"),/Unknown source-review ID/);
  assert.throws(()=>prepareGuidedReview(records,refs(),narva,"2026-11-02"),/CURRENT public corpus revision/);
  assert.throws(()=>prepareGuidedReview(records,refs(),narva,"2026-10-32"),/CURRENT public corpus revision/);
});

test("human-entered Narva review yields one PRIVATE proposal without a manufactured production start date",()=>{
  const before=JSON.stringify(getAllProjectMilestones());
  const decisions=review();
  assert.equal(decisions.length,7);
  assert.equal(decisions.filter(x=>x.verdict==="approved").length,1);
  assert.equal(decisions.find(x=>x.id===narva)?.verdict,"approved");
  assert.equal(decisions[0].verdict,"pending","Wagerup original historical receipt is not copied into a future session");
  assert.ok(decisions.filter(x=>x.id!==narva).every(x=>x.verdict==="pending"));
  assert.equal(decisions.find(x=>x.id===narva)?.proposedMilestoneId,"mil-ee-neo-narva-initial-commercial-output-reported");
  assert.equal(JSON.stringify(getAllProjectMilestones()),before,"pure review must never mutate published seed");
  assert.equal(records.find(x=>x.id===narva)?.occurredOn,null,"unknown true first production day remains unknown");
});

test("rejected / needs_more_evidence are real recorded decisions, NOT source approvals",()=>{
  for(const verdict of ["rejected","needs_more_evidence"] as const){
    const result=review({verdict,proposedMilestoneId:null,checks:{fullSourceRead:true,quotedPassageMatches:false,scopeIsExplicit:false,eventAndEvidenceDatesSeparated:true,noFinancingOrOperationsInference:true}});
    assert.equal(result.find(x=>x.id===narva)?.verdict,verdict);
    assert.equal(result.find(x=>x.id===narva)?.proposedMilestoneId,null);
    assert.equal(result.filter(x=>x.verdict==="approved").length,0);
  }
});

test("no checkbox, reviewer identity, verdict, rationale or attestation can be auto-assumed",()=>{
  assert.throws(()=>review({checks:{...choices().checks,fullSourceRead:false}}),/all five/);
  assert.throws(()=>review({reviewedBy:"  "}),/type their actual full name/);
  assert.throws(()=>review({rationale:""}),/write a nonempty/);
  assert.throws(()=>review({verdict:"pending" as HumanReviewInput["verdict"]}),/explicitly choose/);
  assert.throws(()=>review({manuallyCopiedDigest:"f".repeat(64)}),/Manually entered input fingerprint differs/);
  assert.throws(()=>review({proposedMilestoneId:"mil-au-alcoa-wagerup-groundbreaking-2026-08-24"}),/already exists/);
});

test("never backdate a source review to fit an already published cutoff",()=>{
  assert.throws(()=>review({reviewedAt:"2026-11-04"}),/future/);
  assert.throws(()=>review({reviewedAt:"2026-11-04"},template as unknown as SourceReviewDecision[],refs(),"2026-11-04","2026-11-04"),/fingerprint differs/);
  assert.throws(()=>review({reviewedAt:"2026-11-04"},template as unknown as SourceReviewDecision[],refs(),"2026-11-03","2026-11-04"),/exceeds proposed cutoff/);
});

test("public corpus/source/finance or worksheet changes invalidate previously copied metadata fingerprint",()=>{
  const old=choices().manuallyCopiedDigest;
  // The digest deliberately pins cutoff, queue, publisher, project and finance metadata,
  // NOT the independently displayed count of previously published milestones.
  assert.notEqual(prepareGuidedReview(records,refs(),narva,"2026-11-04").worksheet.reviewInputDigestSha256,old);
  assert.throws(()=>review({manuallyCopiedDigest:old},template as unknown as SourceReviewDecision[],refs(),"2026-11-04"),/fingerprint differs/);
  const modified=structuredClone(records);
  modified.find(x=>x.id===narva)!.statementOriginal="Synthetic altered issuer statement";
  modified.find(x=>x.id===narva)!.statementEn="Synthetic altered issuer statement";
  assert.notEqual(prepareGuidedReview(modified,refs(),narva,"2026-11-03").worksheet.reviewInputDigestSha256,old);
});

test("never overwrite or launder earlier original human decision into another review session",()=>{
  const historical=structuredClone(template) as unknown as SourceReviewDecision[];
  historical[0].verdict="approved";
  historical[0].reviewedBy="HISTORICAL PRIVATE SIGNOFF FIXTURE";
  assert.throws(()=>review({},historical),/canonical all-pending template/);
});

test("CI and noninteractive pipes cannot create fake source-review decisions",()=>{
  // An unpublished row that is not taxonomy-blocked, so the run reaches the TTY guard.
  const id="review-m3-2-cyclic-extended-operations";
  const run=spawnSync(process.execPath,["--import","tsx","scripts/run-f5-guided-private-review.ts","--id",id,"--proposed-cutoff",site.lastUpdated],{
    encoding:"utf8",input:"approved\nSYNTHETIC\n2026-11-03\ny\ny\ny\ny\ny\nshortcut\n",
  });
  assert.notEqual(run.status,0);
  assert.match(run.stderr,/interactive human TTY/);
  assert.doesNotMatch(run.stdout,/Private human decision saved/);
});
