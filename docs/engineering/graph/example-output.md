# Captured output

Captured on 5 December 2026 from the worktree build against corpus `7d37caae…` (release v0.6-capital-intelligence, 12 November 2026). Re-run with the commands shown; digests change whenever a record changes.

## `npm run graph:intel`

```text
Intelligence graph (internal, read-only) — stratellar-intelligence-graph/0.2
View: current corpus
Corpus digest: 7d37caae9156a6a44344b7b96afa88c605231f6a8c60949e4b00748918f441d5
Graph digest: 03b5fe48c08f4914376d3a767cbe592ff4d32462706522dfb09ce8840a4380da
Envelope digest: 5f92cc2d85a80a616702d76ab4666064b6798e94f8e7eac97d0bc9598170b4f1
Identity redirects: 1
Coverage: financial commitments 109 (implementation status not recorded 75, recorded 34, with an undated financial-status entry 21); control measures 54 (stated until 38, with an undated status entry 3)
Nodes: 876
  event: 82
  framing_claim: 60
  material: 20
  jurisdiction: 10
  source: 214
  financial_commitment: 109
  control_measure: 54
  organization: 134
  project: 110
  programme: 16
  project_designation: 59
  project_milestone: 8
Edges: 1862
  allocative_finance_project: 74
  control_covers_material: 71
  control_legal_basis: 67
  control_modifies_control: 52
  designation_held_by: 60
  designation_under_programme: 59
  event_affects_material: 282
  event_control: 54
  event_designation: 59
  event_finance: 109
  event_jurisdiction: 82
  event_superseded_by: 4
  finance_covers_material: 145
  finance_drawn_from: 4
  finance_part_of: 24
  finance_provided_by: 106
  finance_received_by: 91
  finance_under_programme: 43
  framing_event: 60
  framing_stated_by: 60
  nonallocative_finance_project_association: 8
  organization_established_by: 3
  organization_part_of: 2
  programme_administered_by: 11
  programme_part_of: 1
  project_covers_material: 148
  project_designation: 59
  project_sponsored_by: 116
  reviewed_project_milestone: 8
```

## `node docs/engineering/graph/consumer.mjs slice.json`

The slice was written with `npm run graph:intel -- --slice org-mp-materials --out slice.json`.

```json
{
  "root": "organization:org-mp-materials",
  "corpus": {
    "version": "v0.6-capital-intelligence",
    "releasedOn": "2026-11-12",
    "legalStatusAsOf": "2026-11-12",
    "corpusDigest": "7d37caae9156a6a44344b7b96afa88c605231f6a8c60949e4b00748918f441d5"
  },
  "exposure": {
    "linkedClauses": [
      {
        "key": "control_measure:ctl-us-dod-mp-2025-ownership-covenants",
        "measureType": "contractual_ownership_covenant",
        "targetEntitiesAsStated": [
          "MP Materials Corp."
        ],
        "targetEndUsersAsStated": []
      },
      {
        "key": "control_measure:ctl-us-dod-mp-2025-restricted-buyers",
        "measureType": "end_use_restriction",
        "targetEntitiesAsStated": [],
        "targetEndUsersAsStated": [
          "certain Restricted Buyers (as defined in the PPA)"
        ]
      }
    ],
    "materialLevelOnly": [
      {
        "material": "material:ndfeb-magnets",
        "clauses": 10
      },
      {
        "material": "material:neodymium",
        "clauses": 0
      },
      {
        "material": "material:praseodymium",
        "clauses": 0
      },
      {
        "material": "material:rare-earth-elements",
        "clauses": 24
      }
    ],
    "caution": "Material-level clauses are not company or transaction exposure."
  },
  "investmentStage": [
    {
      "key": "financial_commitment:fin-us-dod-mp-2025-additional-preferred-option",
      "instrument": "equity",
      "valueRole": "funding_option",
      "amount": "up_to 350000000 USD",
      "stage": "contracted",
      "paymentRecorded": false,
      "fullDisbursementRecorded": false,
      "basis": "stated",
      "caveats": [
        "option, not backing",
        "no exercise or lapse recorded"
      ]
    },
    {
      "key": "financial_commitment:fin-us-dod-mp-2025-bank-financing",
      "instrument": "loan",
      "valueRole": "private_financing",
      "amount": "at_least 1000000000 USD",
      "stage": "lapsed",
      "paymentRecorded": false,
      "fullDisbursementRecorded": false,
      "basis": "stated",
      "caveats": [
        "ended: backs nothing"
      ]
    },
    {
      "key": "financial_commitment:fin-us-dod-mp-2025-company-cash",
      "instrument": "unspecified",
      "valueRole": "recipient_own_funds",
      "amount": "up_to 600000000 USD",
      "stage": "decided",
      "paymentRecorded": false,
      "fullDisbursementRecorded": false,
      "basis": "stated",
      "caveats": [
        "one unsplit amount across 4 projects; no project's share is stated"
      ]
    },
    {
      "key": "financial_commitment:fin-us-dod-mp-2025-magnet-offtake",
      "instrument": "offtake",
      "valueRole": "commitment",
      "amount": "no stated amount",
      "stage": "contracted",
      "paymentRecorded": false,
      "fullDisbursementRecorded": false,
      "basis": "stated",
      "caveats": []
    },
    {
      "key": "financial_commitment:fin-us-dod-mp-2025-preferred-equity",
      "instrument": "equity",
      "valueRole": "commitment",
      "amount": "exact 400000000 USD",
      "stage": "disbursed",
      "paymentRecorded": true,
      "fullDisbursementRecorded": true,
      "basis": "source_published",
      "caveats": [
        "undated entry; counted from its source published date, not a stated effective date"
      ]
    },
    {
      "key": "financial_commitment:fin-us-dod-mp-2025-price-floor",
      "instrument": "price_floor",
      "valueRole": "commitment",
      "amount": "no stated amount",
      "stage": "contracted",
      "paymentRecorded": false,
      "fullDisbursementRecorded": false,
      "basis": "stated",
      "caveats": []
    },
    {
      "key": "financial_commitment:fin-us-dod-mp-2025-samarium-loan",
      "instrument": "loan",
      "valueRole": "commitment",
      "amount": "exact 150000000 USD",
      "stage": "disbursed",
      "paymentRecorded": true,
      "fullDisbursementRecorded": true,
      "basis": "source_published",
      "caveats": [
        "undated entry; counted from its source published date, not a stated effective date"
      ]
    }
  ],
  "opportunities": [
    {
      "key": "project:prj-us-mountain-pass-samarium",
      "name": "Mountain Pass heavy rare earth separation expansion (Samarium Project)",
      "offtake": [],
      "allocated": 1,
      "sharedUnsplit": 1,
      "reviewedMilestones": 0,
      "executionEvidence": "none recorded"
    },
    {
      "key": "project:prj-us-mp-10x-facility",
      "name": "10X Facility",
      "offtake": [
        "financial_commitment:fin-us-dod-mp-2025-magnet-offtake"
      ],
      "allocated": 2,
      "sharedUnsplit": 1,
      "reviewedMilestones": 0,
      "executionEvidence": "none recorded"
    },
    {
      "key": "project:prj-us-mp-independence-expansion",
      "name": "Independence Facility capacity expansion",
      "offtake": [],
      "allocated": 0,
      "sharedUnsplit": 1,
      "reviewedMilestones": 0,
      "executionEvidence": "none recorded"
    },
    {
      "key": "project:prj-us-mp-mountain-pass-hcl-facilities",
      "name": "Mountain Pass hydrochloric acid facilities development and recommissioning",
      "offtake": [],
      "allocated": 0,
      "sharedUnsplit": 1,
      "reviewedMilestones": 0,
      "executionEvidence": "none recorded"
    }
  ]
}
```

## Slice gaps for `org-mp-materials`

```json
{
  "sliceDigest": "7ee38d357d9d603a1952d3f612a06c1ac87553812b551019b12fbaef673b2f62",
  "answersDigest": "e0a63868a6a67437f480903d0f30b1c66f75ae08bb527e470745c34a05047c78",
  "counts": {
    "nodes": 37,
    "edges": 67
  },
  "clocks": {
    "capitalAsOf": "2026-11-12",
    "legalAsOf": "2026-11-12",
    "rule": "Financial statuses are read on the corpus release date and control statuses on the legal-status cutoff, as the public API does. An undated financial-status entry is counted from its evidence boundary (statusBasis); that is when the corpus can show it, not a stated effective date."
  },
  "gaps": {
    "organizationsWithoutRecordedParent": [
      {
        "organization": "organization:org-mp-10x-development",
        "note": "No part_of link to org-mp-materials is recorded; the slice does not treat it as a subsidiary or roll its rows up."
      }
    ],
    "projectsWithoutReviewedMilestones": [
      "project:prj-us-mountain-pass-samarium",
      "project:prj-us-mp-10x-facility",
      "project:prj-us-mp-independence-expansion",
      "project:prj-us-mp-mountain-pass-hcl-facilities"
    ],
    "projectsReachedOnlyThroughFinancing": [],
    "projectsWithoutDesignations": [
      "project:prj-us-mountain-pass-samarium",
      "project:prj-us-mp-10x-facility",
      "project:prj-us-mp-independence-expansion",
      "project:prj-us-mp-mountain-pass-hcl-facilities"
    ],
    "undatedStatusEntries": [
      {
        "commitment": "financial_commitment:fin-us-dod-mp-2025-preferred-equity",
        "status": "disbursed",
        "sourceId": "src-mp-10q-2026-q2",
        "evidenceBoundary": {
          "date": "2026-08-07",
          "basis": "source_published"
        }
      },
      {
        "commitment": "financial_commitment:fin-us-dod-mp-2025-samarium-loan",
        "status": "contracted",
        "sourceId": "src-osc-mp-loan-2025",
        "evidenceBoundary": {
          "date": "2025-08-10",
          "basis": "source_published"
        }
      },
      {
        "commitment": "financial_commitment:fin-us-dod-mp-2025-samarium-loan",
        "status": "disbursed",
        "sourceId": "src-mp-10k-2025",
        "evidenceBoundary": {
          "date": "2026-02-26",
          "basis": "source_published"
        }
      }
    ],
    "rowsWithoutStatedAmount": [
      "financial_commitment:fin-us-dod-mp-2025-magnet-offtake",
      "financial_commitment:fin-us-dod-mp-2025-price-floor"
    ],
    "fundingOptionsWithoutRecordedOutcome": [
      "financial_commitment:fin-us-dod-mp-2025-additional-preferred-option"
    ],
    "legacyImplementationStatusRows": [
      "financial_commitment:fin-us-dod-mp-2025-bank-financing",
      "financial_commitment:fin-us-dod-mp-2025-magnet-offtake"
    ],
    "eventsNotVerified": [],
    "eventsWithoutRecordedVerificationDate": [
      {
        "event": "event:evt-us-dod-mp-2025",
        "note": "Verified, but the record gives no verification date."
      }
    ],
    "framingSourceConfidence": [
      {
        "framing": "framing_claim:fc-us-dod-mp-natsec",
        "sourceId": "src-fortune-dod-mp",
        "confidence": "secondary"
      }
    ],
    "latestCitedSourceDate": {
      "sourceId": "src-dow-osc-about",
      "date": "2026-09-23",
      "basis": "source_accessed"
    },
    "latestOwnRecordSourceDate": {
      "sourceId": "src-mp-10q-2026-q2",
      "date": "2026-08-07",
      "basis": "source_published"
    }
  }
}
```
