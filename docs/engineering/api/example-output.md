# Example output

A run of `node docs/engineering/api/consumer.mjs http://localhost:3123` against a local production build of
this branch (corpus `v0.6-capital-intelligence`, legal-status cutoff 2026-11-12). Values change as the corpus is
revised; `tests/api-consumer-example.test.ts` checks the logic against the current data.

The sync section compares the live index with a copy edited by the script (one digest altered, one record
dropped), so its "changed" and "added" ids are illustrative, not real revisions.

```text
## Regulatory: gallium clauses reaching the United States
{
  "materialId": "gallium",
  "jurisdiction": "US",
  "legalStatusAsOf": "2026-11-12",
  "corpusVersion": "v0.6-capital-intelligence",
  "clauses": [
    {
      "id": "ctl-cn-gage-2023-export-licensing",
      "eventId": "evt-cn-gage-2023",
      "measureType": "export_licensing",
      "direction": "export",
      "reachedBy": "all_jurisdictions",
      "productScopeAsStated": "满足以下特性的物项，未经许可，不得出口：（一）镓相关物项：金属镓（单质）、氮化镓、氧化镓、磷化镓、砷化镓、铟镓砷、硒化镓、锑化镓；（二）锗相关物项：金属锗（单质）、区熔锗锭、磷锗锌、锗外延生长衬底、二氧化锗、四氯化锗。",
      "legalBasisAsStated": "《中华人民共和国出口管制法》《中华人民共和国对外贸易法》《中华人民共和国海关法》",
      "inEffect": {
        "status": "in_force",
        "date": "2023-08-01",
        "sourceId": "src-mofcom-23",
        "until": null,
        "note": "本公告自2023年8月1日起正式实施。",
        "source": {
          "id": "src-mofcom-23",
          "title": "MOFCOM/GACC Announcement No. 23 of 2023 (gallium and germanium)",
          "publisher": "Ministry of Commerce (China)",
          "url": "https://aqygzj.mofcom.gov.cn/qdml/art/2023/art_c2ae3d2061e14e97ba608de1ed565f78.html"
        }
      },
      "scheduled": null,
      "endPassed": false
    },
    {
      "id": "ctl-cn-us-2024-gallium-germanium-antimony-denial",
      "eventId": "evt-cn-us-ban-2024",
      "measureType": "export_prohibition",
      "direction": "export",
      "reachedBy": "named",
      "productScopeAsStated": "原则上不予许可镓、锗、锑、超硬材料相关两用物项对美国出口",
      "legalBasisAsStated": "《中华人民共和国出口管制法》等法律法规",
      "inEffect": {
        "status": "suspended",
        "date": "2025-11-09",
        "sourceId": "src-mofcom-72",
        "until": "2026-11-27",
        "note": "自即日起至2026年11月27日，商务部公告2024年第46号第二款暂停实施。",
        "source": {
          "id": "src-mofcom-72",
          "title": "商务部公告2025年第72号 公布调整实施商务部公告2024年第46号的决定",
          "publisher": "中华人民共和国商务部 (Ministry of Commerce, PRC)",
          "url": "https://www.mofcom.gov.cn/zwgk/zcfb/art/2025/art_5c68985a6b1a46778e2e8dbff1bb1601.html"
        }
      },
      "scheduled": {
        "status": "suspended",
        "date": "2026-11-28",
        "until": "2027-01-27",
        "sourceId": "src-mofcom-2026-59",
        "note": "经批准，自2026年11月28日起至2027年1月27日，商务部公告2024年第46号（《关于加强相关两用物项对美国出口管制的公告》）第二款暂停实施。",
        "source": {
          "id": "src-mofcom-2026-59",
          "title": "商务部公告2026年第59号 公布继续调整实施商务部公告2024年第46号的决定",
          "publisher": "中华人民共和国商务部 (Ministry of Commerce, PRC)",
          "url": "https://www.mofcom.gov.cn/zcfb/dwmygl/art/2026/art_1bb17d2be5de433283d33f213f0824ef.html"
        }
      },
      "endPassed": false
    }
  ],
  "untrackedMentions": 0
}

## Industrial: Alcoa–Sojitz gallium project at Wagerup
{
  "project": {
    "id": "prj-au-alcoa-sojitz-gallium",
    "name": "Alcoa-Sojitz Gallium Recovery Project",
    "stages": [
      "processing"
    ]
  },
  "financing": [
    {
      "id": "fin-au-alcoa-sojitz-gallium-2025-equity",
      "link": "allocated (public_commitment)",
      "provider": "Australian Government",
      "instrument": "equity",
      "valueRole": "commitment",
      "amountAsStated": "up to USD$200 million in concessional equity finance for the project",
      "financialStatus": {
        "status": "announced",
        "date": "2025-10-20",
        "sourceId": "src-pm-us-au-framework-2025",
        "note": null
      },
      "implementationStatus": {
        "status": "construction",
        "date": "2026-08-24",
        "sourceId": "src-alcoa-wagerup-groundbreaking-2026",
        "note": "Alcoa states that the 24 August 2026 groundbreaking marked the start of construction at Wagerup."
      }
    },
    {
      "id": "fin-au-alcoa-sojitz-gallium-2025-offtake-right",
      "link": "allocated (public_commitment)",
      "provider": "Australian Government",
      "instrument": "offtake",
      "valueRole": "commitment",
      "amountAsStated": null,
      "financialStatus": {
        "status": "announced",
        "date": "2025-10-20",
        "sourceId": "src-pm-us-au-framework-2025",
        "note": null
      },
      "implementationStatus": {
        "status": "construction",
        "date": "2026-08-24",
        "sourceId": "src-alcoa-wagerup-groundbreaking-2026",
        "note": "Alcoa states that the 24 August 2026 groundbreaking marked the start of construction at Wagerup."
      }
    },
    {
      "id": "fin-us-alcoa-sojitz-gallium-2025-equity",
      "link": "allocated (public_commitment)",
      "provider": "United States Government",
      "instrument": "equity",
      "valueRole": "commitment",
      "amountAsStated": null,
      "financialStatus": {
        "status": "announced",
        "date": "2025-10-20",
        "sourceId": "src-pm-us-au-framework-2025",
        "note": null
      },
      "implementationStatus": {
        "status": "construction",
        "date": "2026-08-24",
        "sourceId": "src-alcoa-wagerup-groundbreaking-2026",
        "note": "Alcoa states that the 24 August 2026 groundbreaking marked the start of construction at Wagerup."
      }
    }
  ],
  "designations": [],
  "milestones": [
    {
      "id": "mil-au-alcoa-wagerup-groundbreaking-2026-08-24",
      "kind": "groundbreaking_reported",
      "claimMode": "occurred",
      "date": "2026-08-24",
      "scopeAsStated": "gallium production plant co-located at Alcoa’s Wagerup alumina refinery",
      "statementEn": "The ceremony marked the start of construction of the new facility co-located at Alcoa’s Wagerup alumina refinery in Western Australia.",
      "sourceId": "src-alcoa-wagerup-groundbreaking-2026"
    }
  ],
  "milestoneEvidenceBasis": "human-reviewed original publisher claim; not independent on-site or financial verification"
}

## Sync: plan against a simulated older index
{
  "unchanged": false,
  "collections": [
    {
      "key": "events",
      "url": "/api/v1/events",
      "added": [
        "us-critical-minerals-list-2025"
      ],
      "changed": [
        "china-rare-earth-controls-2025-04"
      ],
      "removed": []
    }
  ]
}

## Sync: plan against the same index
{
  "unchanged": true,
  "collections": []
}
```
