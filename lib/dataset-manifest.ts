/**
 * The dataset manifest served at `/api/v1/dataset-manifest`: what the curated
 * policy and capital corpus contains, where each collection is served, how
 * records join, and how dates and statuses are to be read.
 *
 * Deterministic and cheap by construction. It reads `site` and the seed
 * loaders' lengths through `lib/dataset-metadata.ts` only; it never builds
 * the full dataset export or a financial summary. The market-data layer
 * (`/markets`) is a separate research-data layer and is deliberately not
 * described here beyond a pointer.
 *
 * `manifestVersion` versions this document's own shape (semantic versioning;
 * fields are added, never repurposed). It is distinct from `corpus.version`,
 * which names the curated corpus release.
 */
import { datasetCounts, datasetIdentity, datasetLicense, type DatasetCollectionKey } from "./dataset-metadata";
import { site } from "./site";

export const MANIFEST_VERSION = "1.3.0";
export const MANIFEST_PATH = "/api/v1/dataset-manifest";
export const INTEGRATION_GUIDE_PATH = "/data/guide";
/** Paths of the 1.1.0 endpoints (record index, control status). Literal here so the manifest imports no derived-data module. */
export const RECORD_INDEX_URL = "/api/v1/record-index";
export const CONTROL_STATUS_URL = "/api/v1/control-status";
/**
 * The connected Intelligence API (added in manifest 1.3.0). Literal here, like the 1.1.0 paths,
 * so the manifest imports no derived-data module; a test holds these equal to the constants in
 * lib/public-relationships.ts.
 */
export const RELATIONSHIPS_URL = "/api/v1/relationships";
export const RELATIONSHIPS_SCHEMA_ID = "stratellar-relationships/1";
export const RELATIONSHIPS_CONTRACT = "1.0.0";

type Csv = { url: string; filename: string };

export type ManifestCollection = {
  /** Key in `dataset.json` and in `counts`. */
  key: DatasetCollectionKey;
  label: string;
  /** ID prefix the collection's records use, when it has one. */
  idPrefix: string | null;
  /** List endpoint: a JSON array of every record. */
  json: string;
  /** Per-record endpoint, `{id}` replaced by a record ID; null where none exists. */
  record: string | null;
  csv: Csv | null;
  /** True when this collection's `{id}` record bundles the sources it cites. */
  recordBundlesSources: boolean;
};

export type ManifestJoin = {
  from: DatasetCollectionKey;
  /** Field path in the JSON record; `[]` marks an array element. */
  field: string;
  to: DatasetCollectionKey;
  /** Field of the target matched by the value. */
  targetKey: "id" | "code";
  cardinality: "one" | "many";
  /** True when the value may be null (one) or empty (many) by design. */
  nullable: boolean;
  /** CSV column carrying the same link, when the CSV export has one. */
  csvColumn: string | null;
  note?: string;
};

const JSON_HEADERS = "application/json; charset=utf-8";

const collections: ManifestCollection[] = [
  { key: "events", label: "Policy events", idPrefix: null, json: "/api/v1/events", record: "/api/v1/events/{id}", csv: { url: "/api/export/events.csv", filename: "stratellar-events.csv" }, recordBundlesSources: true },
  { key: "framing", label: "Framing claims", idPrefix: "fc-", json: "/api/v1/framing", record: null, csv: { url: "/api/export/framing.csv", filename: "stratellar-framing.csv" }, recordBundlesSources: false },
  { key: "materials", label: "Materials", idPrefix: null, json: "/api/v1/materials", record: null, csv: { url: "/api/export/materials.csv", filename: "stratellar-materials.csv" }, recordBundlesSources: false },
  { key: "jurisdictions", label: "Jurisdictions (served as actors)", idPrefix: null, json: "/api/v1/actors", record: null, csv: { url: "/api/export/jurisdictions.csv", filename: "stratellar-jurisdictions.csv" }, recordBundlesSources: false },
  { key: "sources", label: "Source register", idPrefix: "src-", json: "/api/v1/sources", record: null, csv: { url: "/api/export/sources.csv", filename: "stratellar-sources.csv" }, recordBundlesSources: false },
  { key: "financialCommitments", label: "Financial commitments", idPrefix: "fin-", json: "/api/v1/financial-commitments", record: "/api/v1/financial-commitments/{id}", csv: { url: "/api/export/financial-commitments.csv", filename: "stratellar-financial-commitments.csv" }, recordBundlesSources: true },
  { key: "controlMeasures", label: "Control clauses", idPrefix: "ctl-", json: "/api/v1/control-measures", record: "/api/v1/control-measures/{id}", csv: { url: "/api/export/control-measures.csv", filename: "stratellar-control-measures.csv" }, recordBundlesSources: true },
  { key: "organizations", label: "Organizations", idPrefix: "org-", json: "/api/v1/organizations", record: "/api/v1/organizations/{id}", csv: { url: "/api/export/organizations.csv", filename: "stratellar-organizations.csv" }, recordBundlesSources: true },
  { key: "projects", label: "Projects", idPrefix: "prj-", json: "/api/v1/projects", record: "/api/v1/projects/{id}", csv: { url: "/api/export/projects.csv", filename: "stratellar-projects.csv" }, recordBundlesSources: true },
  { key: "programmes", label: "Programmes", idPrefix: "prg-", json: "/api/v1/programmes", record: "/api/v1/programmes/{id}", csv: { url: "/api/export/programmes.csv", filename: "stratellar-programmes.csv" }, recordBundlesSources: true },
  { key: "projectDesignations", label: "Project designations", idPrefix: "dsg-", json: "/api/v1/project-designations", record: "/api/v1/project-designations/{id}", csv: { url: "/api/export/project-designations.csv", filename: "stratellar-project-designations.csv" }, recordBundlesSources: true },
  { key: "projectMilestones", label: "Reviewed project milestones", idPrefix: "mil-", json: "/api/v1/project-milestones", record: null, csv: null, recordBundlesSources: false },
];

const j = (
  from: DatasetCollectionKey,
  field: string,
  to: DatasetCollectionKey,
  cardinality: "one" | "many",
  nullable: boolean,
  csvColumn: string | null,
  note?: string,
  targetKey: "id" | "code" = "id",
): ManifestJoin => ({ from, field, to, targetKey, cardinality, nullable, csvColumn, ...(note ? { note } : {}) });

const SOURCE_NOTE = "Every populated field group cites its source here.";
const AMOUNT_HISTORY_NOTE = "Optional, audited versions of the same facility's amount; the field is absent where the history is unreviewed. Each version and each effective-date bound cites its own source.";

const joins: ManifestJoin[] = [
  j("events", "sourceIds[]", "sources", "many", false, "sourceIds"),
  j("events", "affectedMaterialIds[]", "materials", "many", true, "affectedMaterialIds"),
  j("events", "jurisdiction", "jurisdictions", "one", false, "jurisdiction", "Jurisdiction id (\"china\", \"uk\"), not its ISO-style code."),
  j("events", "supersededByEventId", "events", "one", true, "supersededByEventId"),
  j("framing", "eventId", "events", "one", false, "eventId"),
  j("framing", "sourceId", "sources", "one", false, "sourceId", "The document the quotation was taken from."),
  j("framing", "actor", "jurisdictions", "one", false, "actor", "Jurisdiction id."),
  j("materials", "eventIds[]", "events", "many", true, "eventIds", "Index kept in sync with events.affectedMaterialIds."),
  j("materials", "sourceIds[]", "sources", "many", true, "sourceIds"),
  j("jurisdictions", "eventIds[]", "events", "many", true, "eventIds", "Index kept in sync with events.jurisdiction."),
  j("jurisdictions", "sourceIds[]", "sources", "many", true, "sourceIds"),
  j("financialCommitments", "eventId", "events", "one", false, "eventId"),
  j("financialCommitments", "relationships[].commitmentId", "financialCommitments", "many", true, "partOf; drawnFrom", "Typed by relationships[].relationship: part_of (a component of a package) or drawn_from (drawn from an authority or envelope). Each link cites relationships[].sourceId."),
  j("financialCommitments", "relationships[].sourceId", "sources", "many", true, null),
  j("financialCommitments", "providerJurisdiction", "jurisdictions", "one", true, "providerJurisdiction", "Jurisdiction id; null when the provider is not a tracked government."),
  j("financialCommitments", "providerOrgIds[]", "organizations", "many", true, "providerOrgIds"),
  j("financialCommitments", "recipientOrgIds[]", "organizations", "many", true, "recipientOrgIds"),
  j("financialCommitments", "projectId", "projects", "one", true, "projectId", "Allocative: the amount belongs to this project's stack."),
  j("financialCommitments", "associatedProjectIds[]", "projects", "many", true, "associatedProjectIds", "Non-allocative: an unsplit amount that supports several projects; it never enters any one project's stack."),
  j("financialCommitments", "programmeId", "programmes", "one", true, "programmeId"),
  j("financialCommitments", "materialIds[]", "materials", "many", true, "materialIds"),
  j("financialCommitments", "evidence[].sourceId", "sources", "many", false, "sourceIds", SOURCE_NOTE),
  j("financialCommitments", "financialStatusHistory[].sourceId", "sources", "many", false, null),
  j("financialCommitments", "implementationStatusHistory[].sourceId", "sources", "many", true, null),
  j("financialCommitments", "terms[].sourceId", "sources", "many", true, null),
  j("financialCommitments", "outcomes[].sourceId", "sources", "many", true, null),
  j("financialCommitments", "financialAmountHistory[].sourceId", "sources", "many", true, null, AMOUNT_HISTORY_NOTE),
  j("financialCommitments", "financialAmountHistory[].effectiveNotBeforeEvidence.sourceId", "sources", "many", true, null),
  j("financialCommitments", "financialAmountHistory[].effectiveNoLaterThanEvidence.sourceId", "sources", "many", true, null),
  j("controlMeasures", "eventId", "events", "one", false, "eventId"),
  j("controlMeasures", "legalBasisEventIds[]", "events", "many", true, "legalBasisEventIds", "Tracked instruments only; untracked legal bases are free text in legalBasisAsStated."),
  j("controlMeasures", "modifiesMeasureIds[]", "controlMeasures", "many", true, "modifiesMeasureIds", "Tracked clauses only; untracked instruments are free text in modifiesExternalInstruments."),
  j("controlMeasures", "materialIds[]", "materials", "many", true, "materialIds"),
  j("controlMeasures", "targetJurisdictions[]", "jurisdictions", "many", true, "targetJurisdictions", "ISO-style code (\"CN\", \"US\"; the United Kingdom is \"GB\"), matched against jurisdictions.code, not jurisdictions.id.", "code"),
  j("controlMeasures", "statusHistory[].sourceId", "sources", "many", false, null),
  j("controlMeasures", "evidence[].sourceId", "sources", "many", false, "sourceIds", SOURCE_NOTE),
  j("organizations", "parents[].organizationId", "organizations", "many", true, "partOf; establishedBy", "Typed by parents[].relationship: part_of or established_by. A joint vehicle's money is not its founders'."),
  j("organizations", "parents[].sourceId", "sources", "many", true, null),
  j("organizations", "actor", "jurisdictions", "one", true, "actor", "Jurisdiction id; null for a non-government body."),
  j("organizations", "evidence[].sourceId", "sources", "many", false, "sourceIds"),
  j("projects", "sponsorOrgIds[]", "organizations", "many", true, "sponsorOrgIds"),
  j("projects", "materialIds[]", "materials", "many", true, "materialIds"),
  j("projects", "evidence[].sourceId", "sources", "many", false, "sourceIds"),
  j("programmes", "actor", "jurisdictions", "one", false, "actor", "Jurisdiction id."),
  j("programmes", "administeringOrgIds[]", "organizations", "many", true, "administeringOrgIds"),
  j("programmes", "parentProgrammeId", "programmes", "one", true, "parentProgrammeId"),
  j("programmes", "evidence[].sourceId", "sources", "many", false, "sourceIds"),
  j("projectDesignations", "eventId", "events", "one", false, "eventId"),
  j("projectDesignations", "programmeId", "programmes", "one", false, "programmeId"),
  j("projectDesignations", "projectId", "projects", "one", false, "projectId"),
  j("projectDesignations", "holderOrgIds[]", "organizations", "many", true, "holderOrgIds"),
  j("projectDesignations", "materialIds[]", "materials", "many", true, "materialIds"),
  j("projectDesignations", "statusHistory[].sourceId", "sources", "many", false, null),
  j("projectDesignations", "evidence[].sourceId", "sources", "many", false, "sourceIds"),
  j("projectMilestones", "projectId", "projects", "one", false, null),
  j("projectMilestones", "sourceId", "sources", "one", false, null),
];

/** Fields that hold free text or codes outside the corpus by design. They are not broken links. */
const outOfCorpusFields = [
  { field: "controlMeasures.modifiesExternalInstruments[]", meaning: "Instruments modified by a clause that the corpus does not track, as the source names them." },
  { field: "controlMeasures.legalBasisAsStated", meaning: "Legal basis in the source's words, including untracked instruments." },
  { field: "controlMeasures.targetEntities[]", meaning: "Named entities as the source states them; not joined to organizations." },
  { field: "*.untrackedMaterialsAsStated[]", meaning: "Materials the source names that are not coded in the record's materialIds, as the source words them. Most are outside the tracked material set, but some entries name a material that is also tracked (for example copper or boron) and are pending review; a filter on materialIds alone does not return those records. Not a join." },
  { field: "*.locations[].countryCode", meaning: "ISO 3166 country code of a stated location; not a join to jurisdictions." },
  { field: "organizations.countryCode", meaning: "ISO 3166 country code of an organization; not a join to jurisdictions." },
  { field: "sources.url", meaning: "Link to the original publication outside this site." },
];

export function buildDatasetManifest() {
  const identity = datasetIdentity();
  const counts = datasetCounts();
  return {
    manifestVersion: MANIFEST_VERSION,
    manifestUrl: MANIFEST_PATH,
    corpus: {
      name: identity.name,
      shortName: site.shortName,
      version: identity.version,
      siteUrl: site.url,
      scopeFrom: identity.scopeFrom,
      notice: identity.notice,
    },
    dates: {
      releasedOn: site.lastUpdated,
      legalStatusAsOf: site.legalStatusAsOf,
      revisedOn: site.revisedOn,
      meanings: {
        releasedOn: "Date of the latest source-reviewed curated corpus release (dataset.json generatedAt). It does not claim every historical record was rechecked on that date.",
        legalStatusAsOf: "Cutoff for control status: /api/v1/control-status, the statusOn block of /api/v1/control-measures/{id}, the control-measures CSV currentStatus and scheduledStatus fields, and the capital-control summary's controls block are evaluated on this date. It is not a claim that every instrument was freshly rechecked.",
        revisedOn: "Date of the last curated research or legal revision of the site.",
        "events.date": "The event's recorded operative or announcement date.",
        "events.lifecycle.officialPublicationDate": "Date the issuing body published the instrument; null when not coded.",
        "sources.datePublished": "The source document's publication date; null when the source states none.",
        "sources.dateAccessed": "Date the source was read for this corpus.",
        "statusHistory[].date": "Date that status took effect, per its source; null when the source gives no date.",
        "statusHistory[].until": "For scheduled status, the stated effective day. For suspension or an in-force restriction, the last day of the window, inclusive. Null when the source gives no date.",
      },
    },
    coverage: {
      statement: "A selective, depth-first corpus of policy instruments, official framing, public financing and projects affecting rare earths and adjacent strategic materials. Coverage is uneven across jurisdictions and materials; it is not a census.",
      limitations: [
        "A record absent from the corpus is a missing observation, not a finding that no such measure exists.",
        "Unknown values are null or \"Not yet coded\"; they are never estimated.",
        "Categorical labels are research classifications grounded in cited sources, not legal determinations.",
        "Status reflects the dates above, not the day the data is read.",
        `Targeted Controls revision reviewed ${site.controlsTargetedRevision.date} (source check ${site.controlsTargetedRevision.sourceCheckedOn}): ${site.controlsTargetedRevision.scope}. Global legal-status and corpus reference dates remain unchanged; the issued historical ZIP excludes this revision.`,
        "Not legal or compliance advice.",
      ],
      links: {
        coveragePage: "/coverage",
        coverageReport: "/api/v1/coverage",
        scope: "/methodology#scope",
        provenance: "/methodology#provenance",
        countingRules: "/methodology#capital-counting",
        limitations: "/methodology#limitations",
        versions: "/methodology#versions",
        integrationGuide: INTEGRATION_GUIDE_PATH,
      },
    },
    counts,
    fullExport: {
      url: "/api/export/dataset.json",
      filename: "stratellar-dataset.json",
      note: "Every collection in counts, plus capitalControlSummary and capitalIntelligenceSummary.",
    },
    formats: {
      json: { contentType: JSON_HEADERS, note: "List endpoints return a bare JSON array. Per-record endpoints return the record with the records needed to check it; an unknown id returns 404 with { error, id }." },
      csv: { contentType: "text/csv; charset=utf-8", note: "UTF-8 with a byte-order mark, CRLF line endings, RFC 4180 quoting. List fields are joined with \"; \". A text cell that begins with =, +, - or @ (or a control character) is prefixed with a tab inside its quotes so spreadsheets do not run it; plain signed numbers are left as they are. Strip one leading tab from such a cell to recover the value." },
    },
    collections,
    histories: [
      {
        key: "financialStatusHistory",
        csv: { url: "/api/export/financial-status-history.csv", filename: "stratellar-financial-status-history.csv" },
        joinsTo: "financialCommitments",
        isCurrent: "Marks the last recorded entry of each history. It is not evaluated against a date.",
      },
      {
        key: "controlStatusHistory",
        csv: { url: "/api/export/control-status-history.csv", filename: "stratellar-control-status-history.csv" },
        joinsTo: "controlMeasures",
        isCurrent: "Marks the last recorded entry, which can be a scheduled change. For legal status on legalStatusAsOf use /api/v1/control-status (JSON), or the control-measures CSV statusAsOf, currentStatus, currentStatusDate and currentStatusUntil, and its separate scheduledStatus, scheduledStatusFrom and scheduledStatusUntil.",
      },
    ],
    summaries: [
      { key: "capitalControlSummary", url: "/api/v1/capital-control/summary", note: "Totals by source currency and instrument, with counting rules, and control status counts as of legalStatusAsOf." },
      { key: "capitalIntelligenceSummary", url: "/api/v1/capital-intelligence/summary", note: "Portfolios, capital stacks, programme ledgers, co-investment and flows; every amount comes from the same counting rules." },
      { key: "coverageReport", url: "/api/v1/coverage", note: "Evidence and coverage shares, each with its denominator." },
    ],
    projectPackets: { record: "/api/v1/projects/{id}/investigation", note: "One project with its financing, status and source references." },
    joins,
    outOfCorpusFields,
    controlStatus: {
      asOfDate: site.legalStatusAsOf,
      json: CONTROL_STATUS_URL,
      recordField: "statusOn in /api/v1/control-measures/{id}",
      inEffect: "The last dated status entry on or before the as-of date. An undated entry can follow an eligible dated entry in the recorded sequence. Its effective date remains unknown.",
      scheduled: "The first status entry dated after the as-of date. It is not in effect yet.",
      notYetEffective: "When no entry is in effect on the as-of date, the JSON inEffect is null. The control-measures CSV currentStatus columns instead show the first recorded entry and the scheduled columns show the first future entry, so both can describe the same entry. Compare currentStatusDate with statusAsOf.",
      statedEnd: "until is inclusive: a status whose until equals the as-of date is still in effect. A passed end with no later entry means the corpus records no operative status after it; it does not infer renewal or expiry.",
    },
    financialCounting: {
      rulesUrl: "/methodology#capital-counting",
      summaryUrl: "/api/v1/capital-control/summary",
      rules: [
        "Check partOf and drawnFrom before summing. Package components and draws against an authority can overlap amounts recorded on their parent rows.",
        "Keep amounts in their source currency (amount.currency); nothing is converted.",
        "Keep instruments apart (instrument): a grant, loan and equity stake are not summed together.",
        "Only the commitment value role (valueRole) is summed; envelopes, appropriations and lending authorities are listed.",
        "Keep amount qualifiers apart (amount.qualifier: exact, approximately, at_least, up_to).",
        "Keep binding and not-yet-binding statuses apart; ended and status-not-stated rows are listed, not summed.",
      ],
    },
    outOfScope: [
      { key: "markets", note: "Published price series are a separate research-data layer at /markets with their own releases, terms and validator; they are not part of this corpus and never join to its records." },
      { key: "controlsSnapshot", note: "The issued Controls research ZIP at /api/export/controls-snapshot.zip has its own pinned manifest, legal-status cutoff and checksums." },
      { key: "watchlist", note: "Monitored sources at /api/v1/watchlist are a work register, not corpus records, and are not counted." },
    ],
    // Added in 1.1.0. Keys above are unchanged.
    license: datasetLicense(),
    changeDetection: {
      recordIndex: RECORD_INDEX_URL,
      rule: "Compare the per-record sha256 values with the ones stored at your last sync: fetch changed and new ids from the list endpoints, and treat ids that disappear as withdrawn from public output. Compare collection digests or the corpusDigest first to skip unchanged collections.",
      releaseLabels: "corpus.version, dates.releasedOn and dataset.json generatedAt are editorial release labels. They can stay fixed while records are revised, so they are not change signals.",
      detailEnvelopes: "Per-record endpoints bundle linked records and derived fields; a detail response can change when a linked record changes. Watch the linked records' digests or the response ETag.",
      derivedViews: "Record digests do not cover views evaluated on a date. /api/v1/control-status and the statusOn block of control-measure detail responses follow dates.legalStatusAsOf; the capital-control and capital-intelligence summaries follow dates.legalStatusAsOf and dates.releasedOn. Refetch them when either date changes, even if corpusDigest is unchanged, or revalidate them with ETag.",
    },
    http: {
      methods: "GET and HEAD. Every endpoint is a static build artifact; there are no query parameters, filters or pagination, and query strings are ignored.",
      cors: "Every /api/* response, including 404s, carries Access-Control-Allow-Origin: *, and ETag is exposed to scripts. No credentials are involved. A plain GET needs no preflight; browsers revalidate cached responses with If-None-Match on their own.",
      caching: "Successful responses from the production host carry an ETag. Send If-None-Match to receive 304 Not Modified when nothing changed. JSON list, record and summary endpoints send Cache-Control: public, max-age=3600.",
      errors: [
        "A per-record endpoint with an unknown id returns 404 with a JSON body { error: \"not found\", id }.",
        "A citation endpoint with an unknown id returns 404 with the plain-text body \"not found\".",
        "A path that names no endpoint returns the site's 404 page as HTML; check the status before parsing.",
      ],
    },
    citations: {
      note: "Citation exports for policy events: the whole corpus, or one event by id (an event id from /api/v1/events). They cite the record and its primary document separately.",
      formats: [
        { format: "CSL-JSON", all: "/api/cite/csl", record: "/api/cite/csl/{id}" },
        { format: "BibTeX", all: "/api/cite/bibtex", record: "/api/cite/bibtex/{id}" },
        { format: "RIS", all: "/api/cite/ris", record: "/api/cite/ris/{id}" },
      ],
    },
    fieldNotes: [
      { field: "controlMeasures.targetScopes[]", meaning: "How a clause defines whom it applies to. all_jurisdictions means it applies whatever the destination or origin, and its targetJurisdictions is empty. To find clauses that reach a jurisdiction, include clauses whose targetScopes has all_jurisdictions as well as those whose targetJurisdictions lists the code. An empty targetScopes means the source does not define its targets." },
      { field: "controlMeasures.statusHistory[].until", meaning: "Optional. Absent or null where the source states no end; treat both as no stated end." },
      { field: "financialCommitments.lifecycleReview", meaning: "Optional. Absent means the row has not yet been reviewed under the lifecycle-refresh system; it does not mean the status is stale or current." },
      { field: "financialCommitments.associatedProjectIds[]", meaning: "Optional. Present only where one unsplit amount explicitly supports two or more projects; absent means not applicable. Non-allocative." },
      { field: "financialCommitments.financialAmountHistory[]", meaning: "Optional. Audited versions of the same facility's amount; absent means the history is unreviewed, not that the amount never changed. The last version matches amount." },
      { field: "financialCommitments.amount.basisLabel, amount.basisNote", meaning: "Optional. Set only where a source or review states what the figure is (for example an announced amount); absent means no basis is claimed, not that the amount is confirmed as executed or paid." },
      { field: "*.note", meaning: "Optional free-text notes may be absent or null; treat both the same." },
    ],
    stability: {
      policy: "/api/v1 is a stable contract: fields and endpoints are added, never repurposed. No removal or deprecation process has been defined; any breaking change would be announced in this manifest with a new major manifestVersion.",
      versioning: "manifestVersion follows semantic versioning for this document and the endpoints it describes: a minor version adds fields or endpoints; a major version would mark a breaking change.",
      consumers: "Ignore keys you do not recognize; new keys are appended to records, envelopes and exports.",
      // Added in 1.2.0.
      corrections: "A manifest key that misdescribed the data may be corrected in a minor version. Every correction is listed in the top-level corrections array with the version that made it, the key's address, its earlier value, its new value and the reason.",
    },
    // Added in 1.2.0. Keys above are unchanged except where listed here.
    corrections: [
      {
        version: "1.2.0",
        path: "joins[from=projectDesignations,field=projectId].nullable",
        was: true,
        now: false,
        reason: "ProjectDesignation.projectId is typed as a string and all 59 designation records carry one, so the join is never null.",
      },
    ],
    // Added in 1.3.0. Keys above are unchanged.
    relationships: {
      url: RELATIONSHIPS_URL,
      schema: RELATIONSHIPS_SCHEMA_ID,
      contractVersion: RELATIONSHIPS_CONTRACT,
      description: "The connected Intelligence API: one static JSON file that serves every published record as a node and every structural or evidenced relationship between records as an edge, with the sources behind each edge and the rules for reading it.",
      nodeTypes: [
        { type: "event", collection: "events" },
        { type: "framing_claim", collection: "framing" },
        { type: "material", collection: "materials" },
        { type: "jurisdiction", collection: "jurisdictions" },
        { type: "source", collection: "sources" },
        { type: "financial_commitment", collection: "financialCommitments" },
        { type: "control_measure", collection: "controlMeasures" },
        { type: "organization", collection: "organizations" },
        { type: "project", collection: "projects" },
        { type: "programme", collection: "programmes" },
        { type: "project_designation", collection: "projectDesignations" },
        { type: "project_milestone", collection: "projectMilestones" },
      ],
      evidenceClasses: ["structural_reference", "evidenced_relationship"],
      integrity: "Each node digest equals the record's sha256 in /api/v1/record-index. The file carries corpus.corpusDigest, a graphDigest over its nodes and edges, a fingerprint on every edge and a responseDigest over the whole body; its rules state how each is computed.",
      changeDetection: "Compare corpus.corpusDigest or graphDigest with the values from your last fetch; the record index remains the per-record change signal.",
      limitations: [
        "No derived association (stacks, roll-ups, co-occurrence) and no analytical hypothesis is served; every edge is one recorded field of one published record.",
        "No legal, financial, implementation or designation status and no money amount or total is served; read them from the record endpoints, /api/v1/control-status and /api/v1/capital-control/summary.",
        "It describes the current published corpus only. Edge dates say when evidence became public; they are not a reconstruction of an earlier release, and edges carry no validity window or causal claim.",
        "The absence of an edge is not evidence that no relationship exists. Coverage is selective and uneven across jurisdictions, materials and instruments.",
        "One static file: no query parameters, filters or pagination. Market series, the watchlist and unpublished records are outside it.",
      ],
    },
  };
}

export type DatasetManifest = ReturnType<typeof buildDatasetManifest>;
