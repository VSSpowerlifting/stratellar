# Phase III release candidate: compatibility report

Machine-readable form: [`phase-iii-rc-compatibility.json`](phase-iii-rc-compatibility.json) (`stratellar-compatibility-report/1`). Every changed field path carries a classification. To reproduce: run `scripts/public-response-baseline.ts` at `5ca7a679` and at the release-candidate head, compare the two hash lists, then compare each changed JSON body field by field. The comparison script used for this record is not part of the repository.

## Method

`scripts/public-response-baseline.ts` is unchanged in this release. It was run on `origin/main` (`5ca7a679`), on the reviewed implementation (`e83bb483`, tag `phase-iii-reviewed-impl`, local only) and on the release candidate. It records the status and SHA-256 of every `app/api` response body. Each changed JSON body was then compared field by field with the same body on `main` or, for the new endpoint, on the reviewed implementation.

## Result

| | Count |
| --- | --- |
| Responses on `main` | 958 |
| Responses in the release candidate | 959 |
| Byte-identical to `main` | 956 |
| Changed | 2 |
| Added | 1 (`/api/v1/relationships`) |
| Removed | 0 |
| Breaking changes | 0 |

No record, collection, CSV, citation export, record-index entry or digest of the corpus changes. `corpusDigest` is `7d37caae…f441d5` in both.

## Changed and added responses

| Response | `main` | Reviewed implementation | Release candidate | Changed paths | Classification |
| --- | --- | --- | --- | --- | --- |
| `/api/export/dataset.json` | `1802d142…` | `1802d142…` | `985fdee4…` | `license.quotations`, `license.excludes` | Licence text revision |
| `/api/v1/dataset-manifest` | `0ef3f193…` | `0ef3f193…` | `8115038d…` | `manifestVersion`, `license.quotations`, `license.excludes`, `relationships` (new) | Version bump, licence text revision, additive key |
| `/api/v1/relationships` | absent | `83ce631d…` | `d93589bb…` | `license.quotations`, `license.excludes`, `responseDigest` | New endpoint; licence text revision; digest recomputation |

### Licence text revision (all three responses)

The three responses share one licence block (`datasetLicense()` in `lib/dataset-metadata.ts`).

- `license.quotations`: the founder-approved rights statement (N-1) is placed before the existing sentence. The existing sentence ("Quotations are reproduced from the linked originals under fair use for commentary; cite the original publisher as well as this database.") is kept verbatim as the end of the new value.
- `license.excludes`: two items are appended. The first states that quoted source text in framing claims is third-party material (`quoteOriginal`, and `quoteEn` where `quoteEnSource` is `official` or `na`) and that Stratellar's own `self` translations are covered by CC BY 4.0. The second states that photographs on the website are not part of the data. The existing `/markets` item is unchanged. No item is removed.
- `license.name`, `license.url`, `license.statement`, `license.commercialLicense` and `license.termsUrl` are unchanged.

These clarify exceptions that the record already carried (`quoteEnSource` provenance, the market-data layer's own terms). No granted right is narrowed, no record is withdrawn or altered, and no record or field carries a licence marker.

### Manifest 1.3.0 (`/api/v1/dataset-manifest`)

- `manifestVersion`: `1.2.0` → `1.3.0`. A minor version under the manifest's stated policy: it adds a key and repurposes none.
- `relationships` (new, appended after `corrections`): `url`, `schema`, `contractVersion`, `description`, `nodeTypes[]` (`type`, `collection`), `evidenceClasses[]`, `integrity`, `changeDetection`, `limitations[]`.
- Every 1.2.0 key is in the same order with the same value, apart from the licence block above. `corrections` is unchanged (one entry, from 1.2.0).
- The public-surface allowlist gains the ten `relationships.*` paths for this response only.

### `/api/v1/relationships`

The endpoint is new relative to `main`. Relative to the reviewed implementation, only the licence block and `responseDigest` change. `responseDigest` covers the whole body except itself, so it follows the licence text. `graph.graphDigest` (`03b5fe48…0a4380da`), `corpus.corpusDigest`, all 876 nodes and all 1,862 edges are unchanged. The served body grows from 2,268,776 to 2,269,624 bytes.

## Not covered by the baseline

- HTML pages are not hashed. Their copy changes are `/work/interzona` (title and Open Graph description, WP-0), `/intelligence` (approved WP-1 copy and the N-1 notice), `/data` (N-1, exceptions, N-5 and one sentence on `/api/v1/relationships`) and `/data/guide` (N-5, exceptions pointer, one paragraph on the `relationships` manifest entry).
- Response headers (`ETag`, `cache-control`) are set by the host and are not hashed here.
