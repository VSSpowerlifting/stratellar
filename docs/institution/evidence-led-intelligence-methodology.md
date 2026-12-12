# Stratellar — Evidence-Led Intelligence Methodology

**Version:** candidate v1.0 · **Status:** proposed for validation and founder adoption; not operative on main. **Baseline:** `d34e8265263c95ba5d13b2b8f6f4889f97d4bce0` (December 2026). The existing corpus, source and rights rules, and release gates remain authoritative until adoption. This proposal does not approve any factual addition, commercial delivery, or production release.

## Purpose

Stratellar develops source-linked intelligence on the political, financial, and industrial forces shaping strategic materials supply chains. Institutions should be able to examine the location, ownership and development of industrial capacity, the instruments that finance it, and the regulations that affect it without presuming that these forms of evidence must occur together.

## 1. Independent admission, linked evidence

A record qualifies for consideration on the evidence appropriate to its own category. An industrial project need not have a preceding government policy event, financing commitment, or strategic designation. A documented relationship is added when its evidence supports it; shared materials, location, or timing alone do not establish a relationship.

| Category | Admission and boundaries |
| --- | --- |
| Policy and regulation | Retain approved actor, material and temporal scope; authoritative instruments, operative language, translation provenance, framing anchors and legal-status history. |
| Industrial projects | Independently evidenced, identifiable physical undertakings in the tracked material and stage taxonomy, prioritized under section 4. |
| Capital | Retain existing financial-instrument types, event dependencies, source attribution, status histories, amount roles, original currencies and counting rules. Independent project admission neither expands the set of eligible financial instruments nor permits a synthetic policy event. |
| Designations and execution | Retain existing designation and milestone schemas, evidence and human-review requirements. A designation confers standing, not capital. A named workstream or demonstration facility is not whole-project operation. |

## 2. Industrial project admission

An industrial project is an identifiable physical undertaking in an eligible extraction, processing, manufacturing, recycling, or other approved supply-chain stage. The project may be proposed, in development, under construction, operating, suspended, or cancelled; its identity remains distinct from its development history.

Before recommending an independently admitted project, document:

- A stable project identity and location, checking aliases, subsidiaries, facility boundaries and duplicate records.
- At least one tracked material and a supported existing supply-chain stage.
- Inspectable primary evidence that establishes the specific undertaking or formally proposed development. Government documents and company filings establish only what they actually state. Attribute issuer claims; resolve material contradictions or defer the affected claim.
- Field-level evidence for name, sponsors where known, location, stages and materials; omit or preserve unknown fields rather than infer them.
- A written reason for inclusion and a feasible maintenance responsibility, recorded in the private review evidence.
- Human approval of the record, and the applicable source-rights and distribution review, before publication or delivery.

General geological occurrences, unidentified investment opportunities, unsupported announcements and inferred ownership or financing links remain leads. A named project may qualify even when its capital structure or current execution status is unknown. Admission does not establish economic viability, investment readiness, government backing, or endorsement.

Use the existing Project and Organization records for the fields they represent. Ownership percentages, mining licences, permits and offtake agreements are distinct from physical execution; do not create new milestone types, embed unstructured financial totals, or claim a structured field the schema does not support. Retain unsupported field extensions in the evidence dossier pending separately approved schema work.

## 3. Geographical and evidentiary boundaries

Project locations may fall in any country subject to the approved material and coverage priorities. A project's host country is not thereby a tracked policy actor. Host-country official documents can establish project-specific facts without admission of standalone host-country instruments. Resolve any existing discrepancy between the documented policy-actor list and actual approved corpus in a separate governance review; this candidate neither adds nor removes policy jurisdictions.

Every populated field must retain a source and appropriate locator. Distinguish official action, corporate disclosure, technical observation, estimate, proposal and inference. Keep dates, source attribution, funding status and physical progress separate. Never infer absence of financing from an empty recorded financing stack, absence of government support from no recorded designation, or absence of operations from a missing milestone. Use “no financing recorded” or equivalent bounded language.

## 4. Coverage selection and maintenance

Eligibility is not a coverage obligation. Select projects by strategic and commercial relevance, their position in a tracked material supply chain, the value of filling an identified evidence gap, source availability and maintenance feasibility. Prioritize named institutional workflows and significant industrial developments. Do not pursue project-count targets or imply a representative or comprehensive population.

## 5. Candidate intake, review and release

Use the existing private structured-research corpus, outside both repository roots, for project-first candidates and their dependencies, provenance, review and rights records. The legacy event-oriented CandidateRecord workflow remains unchanged; do not create a placeholder event to use it. Project admission review must explicitly record the independent eligibility basis, priority rationale, complete evidence, unknowns, disposition and approving maintainer. An unlinked project warning is an inspection prompt, not a substitute for the review or a reason to fabricate a link. Genuine unresolved references or invalid evidence remain errors.

The existing human approval, private projection, rights clearance, release allowlist, lifecycle and production gates continue to apply. The public corpus and issued releases stay unchanged during the experiment. Approval to test this methodology does not approve a project or authorize publishing, committing unrelated material, merging or deploying.

## 6. Compatibility and validation before adoption

The baseline Project type already has identity, sponsors, locations, stages, materials and evidence. At the baseline every one of the 118 published projects has a financial or designation link. A clean baseline test suite therefore does not establish compatibility with a new independent project.

Evaluate on a private overlay or synthetic fixtures, without changing the public seed:

1. **Positive and negative admission:** test a named project with valid sources and no capital/designation link, a vague regional opportunity, a duplicate asset, missing evidence, an unsupported stage, and a later sourced financing link. Use a bounded development set and a separately selected international holdout, independently reviewed against original documents. Record why each qualifies or is deferred.
2. **Validator and release:** retain the unreferenced warning as a review signal for independent admission; existing dangling-reference, evidence, candidate isolation and approval gates must remain effective. Verify invalid records and pending/private dependencies fail or stay withheld. Do not use synthetic approval to authorize real data.
3. **Analytical invariants:** compare baseline and candidate public capital totals and eligible funded-project denominators. An identity-only project must not contribute capital, government backers, funding-gap findings, or implementation claims. Inspect project directory, comparison, stacks, pathways, coverage and summaries for assumptions that every project has a financial or designation link. Distinguish all-project counts from instrument-backed subsets.
4. **Interface and distribution:** in a controlled test build, demonstrate the independently admitted project and source trail through record index, graph, Atlas search/navigation, project page, JSON/CSV exports, consumer synchronization and private package. Check empty-capital states at desktop and mobile widths. A later source-supported instrument must link to the same stable project id.
5. **Workflow:** confirm the actual structured-research intake and review path can stage a project without a policy event, and that approval and distribution remain fail-closed. Inspect the external research engine if applicable; do not claim integration from documentation alone.
6. **Regression:** run validate, typecheck, lint, tests, build, release and editorial checks, distribution/leak checks, graph and consumer tests. Verify all 960 baseline public records and their digests remain unchanged for this methodology-only branch. Record the actual commands, results and limits.

The hypothesis is that independently evidenced assets can be represented without reducing provenance quality, corrupting capital analytics or expanding maintenance beyond approved priorities. The strongest contrary result would be that project-only coverage requires incompatible semantic changes or weakens review. If so, hold adoption and propose the smallest necessary correction. No automatic adoption from a green build or increased record count.

## 7. Adoption and change control

The maintainer must review the actual evaluation results, confirm the independent validation and explicitly adopt the final version. At adoption, reconcile the project definition, CLAUDE.md hard rule 4 and registry language, public methodology and README, the structured-research engine instructions and any affected compatibility tests. Keep historical methodology and issued releases intact. Material schema, taxonomy, actor-scope and financial-model extensions require separate approval.

The first release of new project records is a separate human-gated data release. Until then, the existing public coverage is unchanged.
