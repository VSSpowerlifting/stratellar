# Integrating with the Stratellar JSON API

`/api/v1` is a read-only, prerendered JSON API over the public corpus. It needs no key, accepts only `GET` and
`HEAD`, and ignores query strings. Start from the dataset manifest
(`/api/v1/dataset-manifest`), which lists every collection, join field, date meaning, HTTP behaviour and the
licence. The public integration guide is at [`/data/guide`](https://stratellar.com/data/guide).

[`consumer.mjs`](consumer.mjs) is a dependency-free Node example of three common workflows. Run it against
production or a local `next start`:

```bash
node docs/engineering/api/consumer.mjs https://stratellar.com
```

`tests/api-consumer-example.test.ts` runs the same functions against the route handlers, so the example
breaks the test suite if the API changes under it. [`example-output.md`](example-output.md) is a captured
run against a local production build.

## 1. Regulatory: which clauses cover a material and reach a jurisdiction

`regulatoryClauses(get, { materialId, jurisdiction })` joins three endpoints:

| Step | Endpoint | Use |
| --- | --- | --- |
| Clauses | `/api/v1/control-measures` | Filter on `materialIds` and the jurisdiction. |
| Status on the cutoff | `/api/v1/control-status` | `inEffect`, `scheduled` and `endPassed` per clause, evaluated on `asOf` (the corpus legal-status cutoff). |
| Sources | `/api/v1/sources` | Resolve each status entry's `sourceId`. |

Two rules matter:

- A clause whose `targetScopes` include `all_jurisdictions` applies whatever the destination and leaves
  `targetJurisdictions` empty. Include it when asking what reaches a given country.
- `inEffect` is `null` when no recorded entry is in effect on the cutoff. Status entries are copied from the
  clause's `statusHistory`; the API does not infer renewal or expiry after a stated end.

Material matching uses `materialIds`. Some records name a tracked material only in
`untrackedMaterialsAsStated` (pending review), so the example reports how many clauses mention the term there
rather than silently counting them.

## 2. Industrial: a project's financing, recognition and reported progress

`projectEvidence(get, projectId)` reads `/api/v1/projects/{id}` for its row ids, then the rows themselves from
`/api/v1/financial-commitments` and `/api/v1/project-designations`.

- Financing rows keep their `amountAsStated`, `instrument`, `valueRole` and the last entry of each status
  history, exactly as recorded. An `announced` or `up_to` commitment is not a disbursement, and a row's
  `implementationStatus` is the source's description, not verified output.
- `associatedRowIds` support several projects with one unsplit amount. They are listed as associated and are
  never part of the project's own totals.
- `reviewedProjectMilestones` are human-reviewed publisher statements (`reviewedMilestoneEvidenceBasis`), not
  independent on-site or financial verification.
- Do not add rows together. For totals, use `/api/v1/capital-intelligence/summary`, which splits by currency,
  instrument and value role and does not count a row together with one it is `part_of` or `drawn_from`.

## 3. Sync: keeping a downstream copy current

`corpus.version` and `dates.releasedOn` are editorial release labels; they can stay the same while records
change. Use `/api/v1/record-index` instead:

1. Store the index after each sync.
2. Next time, if `corpusDigest` is unchanged, no record has changed; skip to step 4.
3. Otherwise, for each collection whose `digest` changed, compare the per-record `sha256` values and refetch the
   collection's `url` for records that are new or changed. An id that no longer appears is no longer served.
4. If you mirror date-evaluated views (`/api/v1/control-status`, `statusOn` on control-measure details, the
   capital-control and capital-intelligence summaries), refetch them when the index's `legalStatusAsOf` or
   `releasedOn` changes. Status on the cutoff can change while every record digest stays the same.

`syncPlan(previous, current)` implements steps 2 and 3. Each record digest is SHA-256 of the record as its list
endpoint serves it, re-serialised with object keys sorted (the exact rule, including string escaping, is in the
index's `canonicalization` field), so a consumer can verify a fetched record against the index.

Per-record endpoints (`/api/v1/{collection}/{id}`) bundle linked records, so they can change when a linked
record does. Successful responses from stratellar.com carry an `ETag` (a local `next start` does not send one); send it back in `If-None-Match` to get `304 Not Modified` when
nothing changed.

## HTTP behaviour

- CORS: every `/api` response, including 404s, allows any origin (`Access-Control-Allow-Origin: *`) and exposes
  `ETag`. No credentials are involved. A plain `GET` needs no preflight, and browsers revalidate cached
  responses with `If-None-Match` on their own.
- Caching: JSON list, record and summary endpoints under `/api/v1` send `cache-control: public, max-age=3600`.
  CSV exports, citation routes and error responses do not promise this.
- Errors: an unknown record id returns `404` with `{ "error": "not found", "id": … }`; an unknown citation id
  returns `404` plain text; an unknown path returns the site's HTML 404 page.
- Stability: fields and endpoints are added, never repurposed. Ignore keys you do not recognise.

## Connected Intelligence API

`/api/v1/relationships` (schema `stratellar-relationships/1`, contract 1.0.0) serves every published record as a
node and every structural or evidenced relationship between two records as an edge, with the citations behind
each edge and the rules for reading it. The manifest lists it under `relationships` from `manifestVersion` 1.3.0.
Its node digests equal the record index's `sha256`, so the two can be checked against each other. It serves no
status, amount, total or derived association. [`relationships-api.md`](../graph/relationships-api.md) is the
contract, and [`relationships-consumer.mjs`](../graph/relationships-consumer.mjs) is an independent consumer
whose `discover(manifest)` finds the endpoint from the manifest.

The internal relationship graph it is projected from ([`docs/engineering/graph/`](../graph/README.md)) is not
served.

## Licence

The public data is free to use under CC BY 4.0 with attribution, including commercially, and is provided as-is.
The manifest's `license` block and [`/data`](https://stratellar.com/data) give the full terms. The market-data
layer (`/markets`) carries its publishers' own terms and is not covered by this statement.

Designated Stratellar datasets are available under CC BY 4.0 to the extent of Stratellar's applicable rights.
Dataset-specific licences and third-party source terms are identified in the relevant documentation and release
manifests. Previously granted licence rights remain unaffected.

The `license` block (in the manifest, `/api/export/dataset.json` and `/api/v1/relationships`) names the
exceptions: quoted source text in framing claims (`quoteOriginal`, and `quoteEn` where `quoteEnSource` is
`official` or `na`; Stratellar's own `self` translations are covered), the market-data layer, and photographs on
the website. These are documented exceptions, not field-level licence markers; no record carries one.
