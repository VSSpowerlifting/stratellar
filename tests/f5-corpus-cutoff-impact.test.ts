import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {execFileSync} from "node:child_process";
import candidate from "../research/project-execution/release-candidates/wagerup-groundbreaking-2026-10-17.json";
import {site} from "../lib/site";
import {auditF5CorpusCutoffImpact,F5_SEED_NAMES,type SeedInput}
  from "../scripts/audit-f5-corpus-cutoff-impact";
import {PHASE_III_IDS,PHASE_III_RELEASE_CUTOFF,PRE_PHASE_III_CUTOFF} from "./phase-iii-release-ids";

const NOVEMBER_12_RELEASE_CUTOFF="2026-11-12";
const PRE_NOVEMBER_12_CUTOFF=PHASE_III_RELEASE_CUTOFF;
// The 11 December 2026 release admits the approved African population and
// advances the curated corpus date; the legal-status as-of stays at 12 November.
const DECEMBER_11_RELEASE_CUTOFF="2026-12-11";

const currentSeeds=():SeedInput=>Object.fromEntries(F5_SEED_NAMES.map(seed=>[
  seed,JSON.parse(readFileSync(join(process.cwd(),"data","seed",seed+".json"),"utf8")),
]));
// Freeze the actual pre-targeted-revision corpus; the historical tests must
// not absorb November 30 admissions. Full Git history is required (CI fetches it).
const NOVEMBER_12_CORPUS_COMMIT="b0f52c77568be621dc73d5d01824567c08bf9000";
const seedsAt=(commit:string):SeedInput=>Object.fromEntries(F5_SEED_NAMES.map(seed=>[
  seed,JSON.parse(execFileSync("git",["show",commit+":data/seed/"+seed+".json"],{encoding:"utf8",maxBuffer:16*1024*1024})),
]));
const liveSeeds=():SeedInput=>seedsAt(NOVEMBER_12_CORPUS_COMMIT);
// The corpus as published before the 11 December release (it includes the
// 30 November targeted revision). Its audits keep describing that corpus.
const PRE_DECEMBER_11_CORPUS_COMMIT="431e29aa31920397de11a81e3f1fcb0539aebea9";
const preDecember11Seeds=():SeedInput=>seedsAt(PRE_DECEMBER_11_CORPUS_COMMIT);
// Historical snapshots (17 October to 6 November 2026) predate the 8 November
// Phase III release; remove exactly its enumerated rows so those audits keep
// describing the corpus they froze.
// The 9 November 2026 record of MOFCOM/GACC Announcement No. 58 of 2026 (the
// continued suspension to 10 January 2027) postdates every frozen snapshot
// below. Its new rows, and the status entries, evidence and links it added to
// existing rows, are stripped the same way so those audits keep describing
// the corpus they froze; current-corpus tests assert the records directly.
const NOVEMBER_9_EXTENSION_IDS=new Set([
  "china-rare-earth-suspension-extension-2026-11",
  "src-mofcom-2026-58",
  "ctl-cn-ree-2026-11-suspension-continuation",
]);
const NOVEMBER_9_EXTENSION_SOURCE="src-mofcom-2026-58";
// No. 55 was source-reviewed on 11 November and admitted in the curated
// 12 November release. Reconstruct older snapshots by removing precisely its
// ten new rows and the inverse China jurisdiction event link. The live seed
// files and read-only audit CLI always retain the admitted records.
const NOVEMBER_12_MOFCOM55_CONTROL_IDS=[
  "ctl-cn-superhard-2025-55-2b005-b",
  "ctl-cn-superhard-2025-55-2c902-a",
  "ctl-cn-superhard-2025-55-2c902-b",
  "ctl-cn-superhard-2025-55-2c902-c",
  "ctl-cn-superhard-2025-55-2c902-d",
  "ctl-cn-superhard-2025-55-2e902",
  "ctl-cn-superhard-2025-55-customs-declaration",
] as const;
const NOVEMBER_12_MOFCOM55_IDS=new Set([
  "evt-cn-mofcom-55-2025",
  "src-mofcom-55",
  "fc-cn-55-2025-natsec",
  ...NOVEMBER_12_MOFCOM55_CONTROL_IDS,
]);
type HistoricalRow={id:string;eventIds?:string[]};
const withoutNovember12Mofcom55=(s:SeedInput):SeedInput=>
  Object.fromEntries(Object.entries(s).map(([name,rows])=>[
    name,(rows as HistoricalRow[]).filter(r=>!NOVEMBER_12_MOFCOM55_IDS.has(r.id)).map(r=>{
      if(name!=="jurisdictions"||r.id!=="china")return r;
      return {...r,eventIds:(r.eventIds??[]).filter(id=>!NOVEMBER_12_MOFCOM55_IDS.has(id))};
    }),
  ]));
type ExtensionRow={id:string;eventIds?:string[];evidence?:{sourceId:string}[];statusHistory?:{sourceId?:string}[]};
const withoutNovember9Extension=(s:SeedInput):SeedInput=>
  Object.fromEntries(Object.entries(s).map(([name,rows])=>[
    name,(rows as ExtensionRow[]).filter(r=>!NOVEMBER_9_EXTENSION_IDS.has(r.id)).map(r=>{
      const previous=structuredClone(r);
      if(previous.eventIds)previous.eventIds=previous.eventIds.filter(id=>!NOVEMBER_9_EXTENSION_IDS.has(id));
      if(previous.evidence)previous.evidence=previous.evidence.filter(e=>e.sourceId!==NOVEMBER_9_EXTENSION_SOURCE);
      if(previous.statusHistory)previous.statusHistory=previous.statusHistory.filter(e=>e.sourceId!==NOVEMBER_9_EXTENSION_SOURCE);
      return previous;
    }),
  ]));
const seeds=():SeedInput=>withoutNovember12Mofcom55(withoutNovember9Extension(Object.fromEntries(Object.entries(liveSeeds()).map(([name,rows])=>[
  name,(rows as {id:string}[]).filter(r=>!PHASE_III_IDS.has(r.id)),
]))));
const minimal=():Record<string,unknown[]>=>Object.fromEntries(F5_SEED_NAMES.map(seed=>[seed,[]]));
// The 3 November 2026 revision added the October 2026 EU Strategic Projects
// event, its five sources and the projects, designations and organisations
// evidenced only by them. Removing them restores the 17 October row set.
const EU_CRMA_2026_EVENT="evt-eu-crma-strategic-projects-2026-10";
const EU_CRMA_2026_SOURCES=new Set(["src-abr-abn-96621530185","src-borme-c-2025-4584",
  "src-ec-crma-sp-annex-2026-10","src-ec-crma-sp-decision-2026-10","src-ec-rep-lu-2026-10-09",
  "src-eurlex-dec-2026-2349"]);
type Row={id:string;eventId?:string;evidence?:{sourceId:string}[]};
// Preserve historical cutoff snapshots when later, separately reviewed corpus
// expansions add rows. This explicitly enumerated cohort may not retroactively
// change the 17 October or 3 November 2026 release evidence.
const DOE_2026_SELECTION_IDS=new Set([
  "evt-us-doe-battery-round3-selections-2026",
  "evt-us-doe-byproduct-pilots-selections-2026",
  "src-us-doe-battery-round3-2026-08",
  "src-us-doe-battery-processing-round3",
  "src-us-doe-battery-manufacturing-round3",
  "src-us-doe-industrial-byproducts-2026-08",
]);
const KOREA_BRAZIL_EXPANSION_IDS=new Set([
  "evt-br-bndes-finep-minerals-2025",
  "evt-br-bndes-piaui-2026",
  "evt-kr-motir-rare-earths-2026",
  "src-br-bndes-finep-select-2025-06",
  "src-br-bndes-piaui-2026-07",
  "src-br-bndes-machines-services",
  "src-kr-motir-rare-earths-2026-02",
  "org-br-bndes",
  "org-br-piaui-niquel-metais",
  "prj-br-piaui-niquel",
  "prg-br-bndes-maquinas-servicos",
  "fin-br-bndes-piaui-niquel-2026",
  "brazil",
  "korea",
]);
// Independently approved November 5 records are being prepared on a *new* branch.
// Do not allow their later source access/review dates or new row identities to
// retroactively change the frozen October 17 / November 3 / November 4 audits.
// Explicit IDs make exclusions reviewable and ensure older tests actually cover
// the previously published cohorts rather than silently accepting new records.
const NOVEMBER_5_EXPANSION_IDS=new Set([
  "evt-us-exim-critical-minerals-2026-08",
  "evt-us-exim-project-vault-2026",
  "evt-au-donald-gam-financing-2026",
  "evt-ca-srf-aluminium-2026",
  "evt-ca-cgf-marathon-2026",
  "evt-uk-cm-accelerator-2026",
  "src-us-exim-minerals-roundtable-2026",
  "src-us-westwater-sec-exim-2026",
  "src-au-donald-gam-2026",
  "src-ca-srf-aluminium-2026",
  "src-cgf-marathon-2026",
  "src-us-exim-project-vault-2026",
  "src-uk-cm-accelerator-2026",
  "src-au-nolans-construction-2026",
  "src-ca-genm-cgf-equity-close-2026",
  "src-ca-genm-marathon-construction-2026",
  "fc-us-exim-project-vault-supply-resilience-2026",
  "fc-uk-cm-accelerator-economic-security-2026",
  "tantalum","niobium","boron","aluminium","copper","palladium",
  "fin-us-exim-westwater-2026","fin-us-exim-gam-2026",
  "fin-us-exim-5e-boron-2026","fin-us-exim-project-vault-2026",
  "fin-au-donald-efa-2026","fin-au-donald-nrf-2026","fin-au-gam-efa-2026",
  "fin-ca-srf-rio-tinto-2026","fin-ca-srf-alouette-2026",
  "fin-ca-cgf-marathon-equity-2026","fin-ca-cgf-marathon-note-2026",
  "fin-uk-cm-accelerator-envelope-2026",
  "org-us-westwater","org-global-advanced-metals","org-us-5e-advanced-materials",
  "org-au-astron","org-au-efa","org-au-nrf",
  "org-ca-rio-tinto-aluminium","org-ca-aluminerie-alouette",
  "org-ca-generation-mining","org-uk-bist",
  "prj-us-kellyton-graphite","prj-us-5e-boron-americas","prj-au-donald-mineral-sands",
  "prj-ca-alma-billet-casting","prj-ca-grande-baie-anode-furnaces",
  "prj-ca-alouette-electrolysis","prj-ca-marathon-copper-palladium",
  "prg-us-project-vault","prg-ca-srf","prg-uk-cm-accelerator",
]);
const withoutNovember5Expansion=(s:SeedInput):SeedInput=>
  Object.fromEntries(Object.entries(s).map(([name,rows])=>[
    name,(rows as Row[]).filter(r=>!NOVEMBER_5_EXPANSION_IDS.has(r.id)).map(r=>{
      if(name==="financial-commitments"&&r.id==="fin-au-arafura-nolans-2025-equity"){
        const previous=structuredClone(r) as Row & {
          implementationStatusHistory?:{sourceId:string}[];
          lifecycleReview?:{implementationStatusCheckedAt?:string};
        };
        previous.implementationStatusHistory=(previous.implementationStatusHistory??[])
          .filter(entry=>entry.sourceId!=="src-au-nolans-construction-2026");
        previous.evidence=(previous.evidence??[])
          .filter(entry=>entry.sourceId!=="src-au-nolans-construction-2026");
        if(previous.lifecycleReview)previous.lifecycleReview.implementationStatusCheckedAt="2026-10-02";
        return previous;
      }
      if(name==="projects"&&r.id==="prj-au-nolans"){
        const previous=structuredClone(r);
        previous.evidence=(previous.evidence??[])
          .filter(entry=>entry.sourceId!=="src-au-nolans-construction-2026");
        return previous;
      }
      return r;
    }),
  ]));

const withoutKoreaBrazilExpansion=(s:SeedInput):SeedInput=>
  Object.fromEntries(Object.entries(withoutNovember5Expansion(s)).map(([name,rows])=>[
    name,(rows as Row[]).filter(r=>!KOREA_BRAZIL_EXPANSION_IDS.has(r.id) && !DOE_2026_SELECTION_IDS.has(r.id)),
  ]));
const evidencedOnlyByEuCrma2026=(r:Row)=>!!r.evidence?.length&&r.evidence.every(e=>EU_CRMA_2026_SOURCES.has(e.sourceId));
const withoutEuCrma2026=(s:SeedInput):SeedInput=>({...s,
  events:(s.events as Row[]).filter(r=>r.id!==EU_CRMA_2026_EVENT),
  sources:(s.sources as Row[]).filter(r=>!EU_CRMA_2026_SOURCES.has(r.id)),
  "project-designations":(s["project-designations"] as Row[]).filter(r=>r.eventId!==EU_CRMA_2026_EVENT),
  projects:(s.projects as Row[]).filter(r=>!evidencedOnlyByEuCrma2026(r)),
  organizations:(s.organizations as Row[]).filter(r=>!evidencedOnlyByEuCrma2026(r)),
});

test("Wagerup curated revision changed only the reviewed milestone: historical corpus dates remain untouched",()=>{
  const frozen=JSON.stringify(seeds());
  const current=withoutEuCrma2026(withoutKoreaBrazilExpansion(seeds()));
  const previous={...current,"project-milestones":[]};
  const historical=auditF5CorpusCutoffImpact(previous,
    candidate.publishedCorpusCutoffAtPreparation,candidate.proposedCorpusCutoff);
  assert.equal(historical.currentPublishedCutoff,"2026-10-09");
  assert.equal(historical.proposedCutoff,"2026-10-17");
  assert.equal(historical.publicationAuthorized,false);
  assert.equal(historical.allExternalSourcesRechecked,false);
  assert.equal(historical.approvalOfAnyNewPolicyOrFinanceEvent,false);
  assert.equal(historical.maintainerReviewRequired,true);
  assert.equal(historical.totalPublicSeedRows,698);
  assert.equal(historical.datasets.length,F5_SEED_NAMES.length);
  assert.equal(historical.datasets.find(d=>d.seed==="project-milestones")?.rows,0);
  assert.equal(historical.datasets.find(d=>d.seed==="sources")?.rows,183);
  assert.equal(historical.countNewlyIncludedDatedFields,0);
  assert.deepEqual(historical.newlyIncludedDatedFields,[]);
  assert.equal(historical.countFutureIntervalEndFields,21);
  assert.deepEqual(
    Object.fromEntries([...new Set(historical.futureIntervalEndFields.map(x=>x.date))].sort()
      .map(date=>[date,historical.futureIntervalEndFields.filter(x=>x.date===date).length])),
    {"2026-11-10":19,"2026-11-27":2},
  );
  assert.equal(historical.countOtherPostCutoffFields,0);
  const currentFull=auditF5CorpusCutoffImpact(current,"2026-10-09","2026-10-17");
  assert.equal(currentFull.totalPublicSeedRows,700);
  assert.equal(currentFull.countNewlyIncludedDatedFields,2,
    "two newly published human review dates appear; other registry rows remain unchanged");
  assert.deepEqual(currentFull.newlyIncludedDatedFields,[{
    seed:"project-milestones",recordId:"mil-au-alcoa-wagerup-groundbreaking-2026-08-24",
    field:"reviewedAt",date:"2026-10-17",
  },{
    seed:"project-milestones",recordId:"mil-ee-neo-narva-commercial-production-reported-2026",
    field:"reviewedAt",date:"2026-10-17",
  }]);
  assert.equal(JSON.stringify(seeds()),frozen);
});

test("3 November revision adds only the October 2026 EU Strategic Projects rows and their review dates",()=>{
  const full=seeds();
  const current=withoutKoreaBrazilExpansion(full);
  const frozen=JSON.stringify(full);
  assert.equal(auditF5CorpusCutoffImpact(withoutEuCrma2026(current),"2026-10-09","2026-10-17").totalPublicSeedRows,700);
  const r=auditF5CorpusCutoffImpact(current,"2026-10-17","2026-11-03");
  assert.equal(r.totalPublicSeedRows,782);
  assert.equal(r.datasets.find(d=>d.seed==="project-designations")?.rows,59);
  assert.equal(r.datasets.find(d=>d.seed==="sources")?.rows,189);
  assert.deepEqual([...new Set(r.newlyIncludedDatedFields.map(x=>x.recordId))].sort(),
    [EU_CRMA_2026_EVENT,...EU_CRMA_2026_SOURCES].sort(),
    "no existing record is silently re-dated by the revision");
  assert.equal(r.countNewlyIncludedDatedFields,10);
  assert.equal(r.countOtherPostCutoffFields,0);
  assert.equal(r.countFutureIntervalEndFields,21);
  assert.equal(r.publicationAuthorized,false);
  assert.equal(JSON.stringify(seeds()),frozen);
  assert.equal(site.lastUpdated,DECEMBER_11_RELEASE_CUTOFF);
  assert.equal(PRE_NOVEMBER_12_CUTOFF,"2026-11-08", "frozen Phase III snapshot is unchanged");
});

test("proposed 4 November revision contains only dated admissions from reviewed expansion batches",()=>{
  const snapshot=withoutNovember5Expansion(seeds());
  const candidate=auditF5CorpusCutoffImpact(snapshot,"2026-11-03","2026-11-04");
  assert.equal(candidate.totalPublicSeedRows,802);
  assert.equal(candidate.countNewlyIncludedDatedFields,11,
    "eight new source access dates and three reviewed Korean/Brazilian event dates");
  assert.equal(candidate.countOtherPostCutoffFields,0);
  assert.deepEqual(candidate.afterProposedCutoffFields,[]);
  assert.deepEqual([...new Set(candidate.newlyIncludedDatedFields.map(r=>r.recordId))].sort(),[
    "evt-br-bndes-finep-minerals-2025",
    "evt-br-bndes-piaui-2026",
    "evt-kr-motir-rare-earths-2026",
    "src-br-bndes-finep-select-2025-06",
    "src-br-bndes-machines-services",
    "src-br-bndes-piaui-2026-07",
    "src-kr-motir-rare-earths-2026-02",
    "src-us-doe-battery-manufacturing-round3",
    "src-us-doe-battery-processing-round3",
    "src-us-doe-battery-round3-2026-08",
    "src-us-doe-industrial-byproducts-2026-08",
  ].sort());
  assert.equal(candidate.publicationAuthorized,false,
    "source metadata audit alone never authorizes publication");
});

test("cutoff impact sorts in-window source dates separately from future interval end boundaries",()=>{
  const input=minimal();
  input["sources"]=[
    {id:"src-a",datePublished:"2026-10-10",dateAccessed:"2026-10-16"},
    {id:"src-b",datePublished:"2026-10-18",dateAccessed:"2026-10-18"},
  ];
  input["control-measures"]=[
    {id:"ctl-a",statusHistory:[{status:"suspended",date:"2026-10-11",until:"2026-11-10"}]},
  ];
  const r=auditF5CorpusCutoffImpact(input,"2026-10-09","2026-10-17");
  assert.equal(r.countNewlyIncludedDatedFields,3);
  assert.equal(r.countFutureIntervalEndFields,1);
  assert.equal(r.countOtherPostCutoffFields,2);
  assert.deepEqual(r.newlyIncludedDatedFields.map(x=>x.seed+":"+x.recordId+":"+x.field),[
    "control-measures:ctl-a:statusHistory[0].date",
    "sources:src-a:dateAccessed",
    "sources:src-a:datePublished",
  ]);
  assert.ok(r.afterProposedCutoffFields.every(x=>x.seed==="sources"));
  assert.equal(r.publicationAuthorized,false);
});

test("cutoff impact rejects missing public seed arrays and invalid/backdated dates",()=>{
  const all=minimal();
  assert.throws(()=>auditF5CorpusCutoffImpact(all,"2026-10-09","2026-10-08"),/cutoff impact: dates/);
  assert.throws(()=>auditF5CorpusCutoffImpact(all,"2026-10-09","2026-10-32"),/cutoff impact: dates/);
  delete all["sources"];
  assert.throws(()=>auditF5CorpusCutoffImpact(all,"2026-10-09","2026-10-17"),/missing public seed array sources/);
});

test("November 6 admission is a dated cohort separate from historical November 4 snapshot",()=>{
  const full=seeds();
  const previous=withoutNovember5Expansion(full);
  const frozenFour=auditF5CorpusCutoffImpact(previous,"2026-11-03","2026-11-04");
  assert.equal(frozenFour.totalPublicSeedRows,802);
  const admitted=auditF5CorpusCutoffImpact(full,"2026-11-04","2026-11-06");
  assert.ok(admitted.countNewlyIncludedDatedFields>0);
  assert.ok(admitted.newlyIncludedDatedFields.some(r=>
    r.recordId==="src-us-exim-minerals-roundtable-2026"&&r.field==="dateAccessed"&&r.date==="2026-11-05"));
  assert.equal(admitted.publicationAuthorized,false,
    "date sensitivity is historical evidence, not a substitute for the maintainer release gate");
  assert.equal(site.lastUpdated,DECEMBER_11_RELEASE_CUTOFF);
  assert.equal(PRE_NOVEMBER_12_CUTOFF,"2026-11-08", "frozen Phase III snapshot is unchanged");
});

test("November 12 source-reviewed release admits only the dated No. 55 cohort and legal continuation",()=>{
  const live=liveSeeds();
  const frozen=JSON.stringify(live);
  // The curated corpus and revision date have since advanced to 11 December;
  // the legal-status as-of has not.
  assert.equal(site.lastUpdated,DECEMBER_11_RELEASE_CUTOFF);
  assert.equal(site.legalStatusAsOf,NOVEMBER_12_RELEASE_CUTOFF);
  assert.equal(site.revisedOn,DECEMBER_11_RELEASE_CUTOFF);
  assert.equal(PRE_NOVEMBER_12_CUTOFF,"2026-11-08");

  const prior=withoutNovember12Mofcom55(live);
  // A reconstructed frozen November 8 view does not contain this new ten-row cohort.
  for(const seed of F5_SEED_NAMES){
    const added=(live[seed] as {id:string}[]).filter(row=>NOVEMBER_12_MOFCOM55_IDS.has(row.id));
    assert.equal((live[seed] as unknown[]).length-(prior[seed] as unknown[]).length,added.length,seed);
  }
  assert.equal(F5_SEED_NAMES.reduce((n,seed)=>
    n+(live[seed].length-prior[seed].length),0),NOVEMBER_12_MOFCOM55_IDS.size);
  const oldChina=(prior.jurisdictions as {id:string;eventIds:string[]}[]).find(x=>x.id==="china");
  const newChina=(live.jurisdictions as {id:string;eventIds:string[]}[]).find(x=>x.id==="china");
  assert.ok(oldChina&&newChina);
  assert.deepEqual(newChina.eventIds.filter(id=>!oldChina.eventIds.includes(id)),
    ["evt-cn-mofcom-55-2025"]);

  const impact=auditF5CorpusCutoffImpact(live,PRE_NOVEMBER_12_CUTOFF,NOVEMBER_12_RELEASE_CUTOFF);
  const olderImpact=auditF5CorpusCutoffImpact(prior,PRE_NOVEMBER_12_CUTOFF,NOVEMBER_12_RELEASE_CUTOFF);
  assert.equal(impact.currentPublishedCutoff,"2026-11-08");
  assert.equal(impact.proposedCutoff,"2026-11-12");
  // 25 No. 58 continuation metadata observations, 9 new No. 55 review/status
  // observations, and 26 former 10 November suspension-end boundaries are now
  // in-window. A boundary is never proof of renewed or effective controls.
  assert.equal(impact.countNewlyIncludedDatedFields,60);
  assert.equal(olderImpact.countNewlyIncludedDatedFields,44);
  const newObservations=impact.newlyIncludedDatedFields.filter(x=>NOVEMBER_12_MOFCOM55_IDS.has(x.recordId));
  assert.equal(newObservations.length,16, "seven November 10 until fields, seven November 11 suspension dates, one event and one source review");
  assert.deepEqual(newObservations.filter(x=>x.field.endsWith(".until")).map(x=>x.recordId).sort(),
    [...NOVEMBER_12_MOFCOM55_CONTROL_IDS].sort());
  assert.deepEqual(newObservations.filter(x=>x.field==="statusHistory[2].date").map(x=>x.recordId).sort(),
    [...NOVEMBER_12_MOFCOM55_CONTROL_IDS].sort());
  assert.deepEqual(newObservations.filter(x=>x.seed==="events"||x.seed==="sources")
    .map(x=>[x.recordId,x.field,x.date]),[
      ["evt-cn-mofcom-55-2025","lifecycle.verifiedAt","2026-11-11"],
      ["src-mofcom-55","dateAccessed","2026-11-11"],
    ]);
  assert.deepEqual(impact.newlyIncludedDatedFields.filter(x=>!NOVEMBER_12_MOFCOM55_IDS.has(x.recordId)),
    olderImpact.newlyIncludedDatedFields,
    "the No. 55 admission must not rewrite earlier event/status metadata");
  assert.equal(impact.countOtherPostCutoffFields,0,
    "the curated November 12 admission must contain no unexplained post-release observations");
  assert.equal(impact.countFutureIntervalEndFields,29);
  assert.deepEqual(
    Object.fromEntries([...new Set(impact.futureIntervalEndFields.map(x=>x.date))].sort()
      .map(date=>[date,impact.futureIntervalEndFields.filter(x=>x.date===date).length])),
    {"2026-11-27":2,"2027-01-10":27},
  );
  assert.equal(impact.publicationAuthorized,false,
    "the date audit itself never grants editorial release authorization");
  assert.equal(impact.allExternalSourcesRechecked,false);
  assert.equal(JSON.stringify(liveSeeds()),frozen);
});

// Until the 11 December release the live audit ran against the 12 November
// cutoff and exposed precisely the 30 November targeted revision. The same
// audit now runs on the corpus as it stood before that release.
const NOVEMBER_30_TARGETED_FIELDS=[
  ...["evt-cn-mofcom-72-2025","evt-cn-mofcom-59-2026","evt-cn-dual-use-list-2024"].map(recordId=>({seed:"events",recordId,field:"lifecycle.verifiedAt",date:"2026-11-30"})),
  {seed:"events",recordId:"evt-cn-mofcom-59-2026",field:"date",date:"2026-11-24"},
  {seed:"events",recordId:"evt-cn-mofcom-59-2026",field:"lifecycle.officialPublicationDate",date:"2026-11-24"},
  ...["src-mofcom-2026-59","src-mofcom-2024-51","src-mofcom-2024-51-annex-1","src-mofcom-2024-51-annex-2"].map(recordId=>({seed:"sources",recordId,field:"dateAccessed",date:"2026-11-27"})),
  {seed:"sources",recordId:"src-mofcom-2026-59",field:"datePublished",date:"2026-11-24"},
  ...["ctl-cn-us-2024-gallium-germanium-antimony-denial","ctl-cn-us-2024-graphite-end-use-review"].map(recordId=>({seed:"control-measures",recordId,field:"statusHistory[2].date",date:"2026-11-28"})),
];
const observationKey=(x:{seed:string;recordId:string;field:string;date:string})=>[x.seed,x.recordId,x.field,x.date].join("|");

test("pre-release audit exposes precisely the 30 November targeted revision against the 12 November cutoff",()=>{
  const parsed=auditF5CorpusCutoffImpact(preDecember11Seeds(),NOVEMBER_12_RELEASE_CUTOFF,NOVEMBER_12_RELEASE_CUTOFF);
  assert.equal(parsed.proposedCutoff,NOVEMBER_12_RELEASE_CUTOFF);
  assert.equal(parsed.currentPublishedCutoff,NOVEMBER_12_RELEASE_CUTOFF);
  const current=preDecember11Seeds();
  const frozen=liveSeeds();
  assert.equal(parsed.totalPublicSeedRows,F5_SEED_NAMES.reduce((n,seed)=>n+current[seed].length,0));
  assert.equal(parsed.totalPublicSeedRows,F5_SEED_NAMES.reduce((n,seed)=>n+frozen[seed].length,0)+11);
  assert.equal(parsed.countNewlyIncludedDatedFields,0);
  const expected=NOVEMBER_30_TARGETED_FIELDS;
  assert.equal(parsed.countOtherPostCutoffFields,expected.length);
  const key=observationKey;
  assert.deepEqual(parsed.afterProposedCutoffFields.map(key).sort(),expected.map(key).sort());
  assert.equal(parsed.countFutureIntervalEndFields,31);
  assert.deepEqual(
    Object.fromEntries([...new Set(parsed.futureIntervalEndFields.map((x:{date:string})=>x.date))].sort()
      .map(date=>[date,parsed.futureIntervalEndFields.filter((x:{date:string})=>x.date===date).length])),
    {"2026-11-27":2,"2027-01-10":27,"2027-01-27":2},
  );
  assert.equal(parsed.publicationAuthorized,false,
    "the audit remains read-only even after an independently authorized release");
  assert.equal(parsed.maintainerReviewRequired,true);
});

// The 11 December release: 81 new rows (14 events, 36 sources, 12
// organizations, 8 projects, 9 financial commitments and 2 designations) and
// eleven edited rows (two jurisdictions' event links, seven materials' notes
// and the Songwe Hill project and designation). No control measure, framing
// claim, milestone, programme or watchlist row changes.
const DECEMBER_11_ADDED_ROWS:Record<string,number>={
  events:14,sources:36,organizations:12,projects:8,"financial-commitments":9,"project-designations":2,
};
const DECEMBER_11_EDITED_ROWS=[
  "jurisdictions:eu","jurisdictions:us",
  ...["cobalt","copper","graphite","lithium","nickel","rare-earth-elements","tungsten"].map(id=>"materials:"+id),
  "project-designations:dsg-eu-crma-songwe-hill","projects:prj-mw-songwe-hill",
].sort();
// Company filings alone support these two events; they stay provisional.
const DECEMBER_11_COMPANY_ONLY_EVENTS=[
  "evt-us-dfc-balama-waiver-disbursement-2026-10","evt-us-doe-syrah-forbearance-2025-07",
];

test("11 December release admits only the approved population and keeps the legal-status as-of",()=>{
  const live=currentSeeds();
  const prior=preDecember11Seeds();
  const frozen=JSON.stringify(live);
  assert.equal(site.lastUpdated,DECEMBER_11_RELEASE_CUTOFF);
  assert.equal(site.revisedOn,DECEMBER_11_RELEASE_CUTOFF);
  assert.equal(site.legalStatusAsOf,NOVEMBER_12_RELEASE_CUTOFF,"no control measure is added, so the legal as-of stays");

  const added=new Set<string>();
  const edited:string[]=[];
  const addedBySeed:Record<string,number>={};
  for(const seed of F5_SEED_NAMES){
    const before=new Map((prior[seed] as {id:string}[]).map(r=>[r.id,JSON.stringify(r)]));
    for(const row of live[seed] as {id:string}[]){
      if(!before.has(row.id)){added.add(row.id);addedBySeed[seed]=(addedBySeed[seed]??0)+1;}
      else if(before.get(row.id)!==JSON.stringify(row))edited.push(seed+":"+row.id);
    }
    assert.ok((prior[seed] as {id:string}[]).every(r=>(live[seed] as {id:string}[]).some(x=>x.id===r.id)),
      seed+": the release removes no row");
  }
  assert.deepEqual(addedBySeed,DECEMBER_11_ADDED_ROWS);
  assert.equal(added.size,81);
  assert.deepEqual(edited.sort(),DECEMBER_11_EDITED_ROWS);
  for(const seed of ["control-measures","framing","project-milestones","programmes","watchlist"])
    assert.equal(JSON.stringify(live[seed]),JSON.stringify(prior[seed]),seed+" is unchanged");

  const impact=auditF5CorpusCutoffImpact(live,NOVEMBER_12_RELEASE_CUTOFF,DECEMBER_11_RELEASE_CUTOFF);
  const olderImpact=auditF5CorpusCutoffImpact(prior,NOVEMBER_12_RELEASE_CUTOFF,DECEMBER_11_RELEASE_CUTOFF);
  assert.deepEqual(impact.newlyIncludedDatedFields.filter(x=>!added.has(x.recordId)),
    olderImpact.newlyIncludedDatedFields,
    "the release must not re-date any existing record");
  // Before the release the window holds the 30 November revision and the two
  // 27 November suspension-end boundaries it set; a boundary is not a renewal.
  assert.deepEqual(olderImpact.newlyIncludedDatedFields.filter(x=>!x.field.endsWith(".until")).map(observationKey).sort(),
    NOVEMBER_30_TARGETED_FIELDS.map(observationKey).sort());
  assert.deepEqual(olderImpact.newlyIncludedDatedFields.filter(x=>x.field.endsWith(".until")).map(x=>x.date),
    ["2026-11-27","2026-11-27"]);

  const admitted=impact.newlyIncludedDatedFields.filter(x=>added.has(x.recordId));
  const byField:Record<string,number>={};
  for(const x of admitted){const k=x.seed+"|"+x.field.replace(/\[\d+\]/g,"[]");byField[k]=(byField[k]??0)+1;}
  assert.deepEqual(byField,{
    "events|date":1,
    "events|lifecycle.discoveredAt":14,
    "events|lifecycle.officialPublicationDate":1,
    "events|lifecycle.verifiedAt":12,
    "financial-commitments|lifecycleReview.financialStatusCheckedAt":6,
    "financial-commitments|lifecycleReview.implementationStatusCheckedAt":6,
    "project-designations|statusHistory[].date":2,
    "sources|dateAccessed":36,
    "sources|datePublished":4,
  });
  // Every new event anchored in an official primary source was verified by the
  // maintainer for this release; the two supported only by company filings were not.
  const newEvents=(live.events as {id:string;verificationStatus:string;lifecycle?:{verifiedAt?:string|null}}[])
    .filter(e=>added.has(e.id));
  for(const e of newEvents){
    if(DECEMBER_11_COMPANY_ONLY_EVENTS.includes(e.id)){
      assert.equal(e.verificationStatus,"provisional",e.id);
      assert.ok(!e.lifecycle?.verifiedAt,e.id);
    }else{
      assert.equal(e.verificationStatus,"verified",e.id);
      assert.ok(e.lifecycle?.verifiedAt&&e.lifecycle.verifiedAt>NOVEMBER_12_RELEASE_CUTOFF&&
        e.lifecycle.verifiedAt<=DECEMBER_11_RELEASE_CUTOFF,e.id);
    }
  }
  assert.equal(impact.countOtherPostCutoffFields,0,
    "the curated 11 December admission must contain no unexplained post-release observations");
  assert.equal(impact.countFutureIntervalEndFields,29);
  assert.equal(impact.publicationAuthorized,false,
    "the date audit itself never grants editorial release authorization");
  assert.equal(JSON.stringify(currentSeeds()),frozen);
});

test("live cutoff audit CLI is read-only at the 11 December corpus date",()=>{
  const before=JSON.stringify(currentSeeds());
  const output=execFileSync(process.execPath,[
    "--import","tsx","scripts/audit-f5-corpus-cutoff-impact.ts",
    "--proposed-cutoff",site.lastUpdated,
  ],{encoding:"utf8"});
  const parsed=JSON.parse(output);
  assert.equal(parsed.proposedCutoff,DECEMBER_11_RELEASE_CUTOFF);
  assert.equal(parsed.currentPublishedCutoff,DECEMBER_11_RELEASE_CUTOFF);
  const current=currentSeeds();
  assert.equal(parsed.totalPublicSeedRows,F5_SEED_NAMES.reduce((n,seed)=>n+current[seed].length,0));
  assert.equal(parsed.totalPublicSeedRows,F5_SEED_NAMES.reduce((n,seed)=>n+preDecember11Seeds()[seed].length,0)+81);
  assert.equal(parsed.countNewlyIncludedDatedFields,0);
  assert.equal(parsed.countOtherPostCutoffFields,0,"nothing in the live corpus is dated after its own cutoff");
  assert.equal(parsed.countFutureIntervalEndFields,29);
  assert.deepEqual(
    Object.fromEntries([...new Set(parsed.futureIntervalEndFields.map((x:{date:string})=>x.date))].sort()
      .map(date=>[date,parsed.futureIntervalEndFields.filter((x:{date:string})=>x.date===date).length])),
    {"2027-01-10":27,"2027-01-27":2},
  );
  assert.equal(parsed.publicationAuthorized,false);
  assert.equal(parsed.maintainerReviewRequired,true);
  assert.equal(JSON.stringify(currentSeeds()),before,"the CLI never writes the seed files");
});

test("November 8 Phase III release admits only its enumerated milestones and Stillwater source dates",()=>{
  const full=withoutNovember12Mofcom55(withoutNovember9Extension(liveSeeds()));
  const frozen=JSON.stringify(liveSeeds());
  const before=auditF5CorpusCutoffImpact(seeds(),PRE_PHASE_III_CUTOFF,PHASE_III_RELEASE_CUTOFF);
  assert.equal(before.countNewlyIncludedDatedFields,0,
    "without the Phase III rows nothing in the 6 November corpus is re-dated by the new cutoff");
  const r=auditF5CorpusCutoffImpact(full,PRE_PHASE_III_CUTOFF,PHASE_III_RELEASE_CUTOFF);
  assert.equal(r.totalPublicSeedRows,before.totalPublicSeedRows+PHASE_III_IDS.size);
  assert.deepEqual([...new Set(r.newlyIncludedDatedFields.map(x=>x.recordId))].sort(),
    [...PHASE_III_IDS].sort(),"no pre-existing record is silently re-dated by the release");
  assert.ok(r.newlyIncludedDatedFields.filter(x=>x.seed==="project-milestones")
    .every(x=>x.field==="reviewedAt"&&x.date===PHASE_III_RELEASE_CUTOFF));
  assert.equal(r.countOtherPostCutoffFields,0);
  assert.equal(r.publicationAuthorized,false);
  assert.equal(r.allExternalSourcesRechecked,false,
    "the November 8 cutoff is a curated release, not a reverification of the historical corpus");
  assert.equal(JSON.stringify(liveSeeds()),frozen);
});
