/**
 * Builders for the /data export. Pure and deterministic (no wall-clock reads)
 * so the route handlers can be prerendered with `dynamic = "force-static"`.
 */
import { site } from "./site";
import { datasetCounts, datasetIdentity, datasetLicense } from "./dataset-metadata";
import {
  getAllControlMeasures,
  getAllEvents,
  getAllFinancialCommitments,
  getAllFramingClaims,
  getAllJurisdictions,
  getAllMaterials,
  getAllOrganizations,
  getAllProgrammes,
  getAllProjectDesignations,
  getAllProjectMilestones,
  getAllProjects,
  getAllSources,
} from "./data";
import { buildCapitalControlSummary } from "./capital-control-summary";
import { buildCapitalIntelligenceSummary } from "./capital-intelligence-summary";
import { layerOf, organizationRoles } from "./capital-intelligence";
import { commitmentActor, controlEntryOn, controlIssuer, currentFinancialStatus, scheduledControlEntry, evidenceSourceIds } from "./capital-control";
import type { ControlMeasure, PolicyEvent } from "./types";

const LIST_SEP = "; ";

/**
 * A CSV field is a string to Excel, not a typed JSON property. Quoting commas
 * and double quotes does NOT stop spreadsheet software treating text beginning
 * with =, +, -, @ (and some full-width variants) as a formula. Prefix risky
 * text with a tab *inside a quoted CSV cell*. That is the Excel-oriented
 * defense described by OWASP; there is no universally safe CSV escape across
 * every spreadsheet application.
 *
 * Keep literal signed decimal numbers intact, including negative amounts.
 * The JSON export is the byte-faithful source for programmatic consumption.
 * CSV may add a tab to risky text, so it is a spreadsheet-oriented projection.
 */
const FORMULA_PREFIX = /^[\s\u0000-\u001f\u007f-\u009f]*[=+\-@＝＋－＠]/u;
const PLAIN_DECIMAL = /^[+-]?(?:\d+)(?:\.\d+)?$/;

export function csvCell(v: unknown): string {
  const raw = v === null || v === undefined ? "" : String(v);
  const risk = /^[\t\r\n]/.test(raw) ||
    (FORMULA_PREFIX.test(raw) && !PLAIN_DECIMAL.test(raw));
  const s = risk ? "\t" + raw : raw;
  return risk || /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function toCsv(headers: string[], rows: unknown[][]): string {
  const lines = [headers.join(",")];
  for (const row of rows) lines.push(row.map(csvCell).join(","));
  return lines.join("\r\n") + "\r\n";
}

export function buildDataset() {
  return {
    ...datasetIdentity(),
    counts: datasetCounts(),
    events: getAllEvents(),
    framing: getAllFramingClaims(),
    materials: getAllMaterials(),
    jurisdictions: getAllJurisdictions(),
    sources: getAllSources(),
    financialCommitments: getAllFinancialCommitments(),
    controlMeasures: getAllControlMeasures(),
    capitalControlSummary: buildCapitalControlSummary(),
    organizations: getAllOrganizations(),
    projects: getAllProjects(),
    programmes: getAllProgrammes(),
    projectDesignations: getAllProjectDesignations(),
    // Public signed claims only; never include private M3 adjudications or review queues.
    projectMilestones: getAllProjectMilestones(),
    capitalIntelligenceSummary: buildCapitalIntelligenceSummary(),
    // Appended last so the published key order is unchanged (manifest 1.1.0).
    license: datasetLicense(),
  };
}

/** @param events Defaults to the whole corpus; pass a subset (e.g. a
 *  reader's saved list) to reuse the exact same columns and quoting for a
 *  smaller export instead of a second CSV builder. */
export function eventsCsv(events: PolicyEvent[] = getAllEvents()): string {
  return toCsv(
    [
      "id",
      "date",
      "jurisdiction",
      "issuingBody",
      "titleEn",
      "titleOriginal",
      "titleOriginalLang",
      "titleEnSource",
      "documentNumber",
      "policyStatus",
      "mechanism",
      "affectedMaterialIds",
      "affectedSectors",
      "supersededByEventId",
      "sourceIds",
      "summary",
      "analyticalSignificance",
    ],
    events.map((e) => [
      e.id,
      e.date,
      e.jurisdiction,
      e.issuingBody,
      e.titleEn,
      e.titleOriginal,
      e.titleOriginalLang,
      e.titleEnSource,
      e.documentNumber ?? "",
      e.policyStatus,
      e.mechanism.join(LIST_SEP),
      e.affectedMaterialIds.join(LIST_SEP),
      e.affectedSectors.join(LIST_SEP),
      e.supersededByEventId ?? "",
      e.sourceIds.join(LIST_SEP),
      e.summary,
      e.analyticalSignificance,
    ]),
  );
}

export function framingCsv(): string {
  return toCsv(
    [
      "id",
      "eventId",
      "actor",
      "category",
      "quoteOriginal",
      "quoteEn",
      "quoteEnSource",
      "sourceId",
      "notes",
    ],
    getAllFramingClaims().map((f) => [
      f.id,
      f.eventId,
      f.actor,
      f.category.join(LIST_SEP),
      f.quoteOriginal,
      f.quoteEn,
      f.quoteEnSource,
      f.sourceId,
      f.notes ?? "",
    ]),
  );
}

export function materialsCsv(): string {
  return toCsv(
    [
      "id",
      "slug",
      "nameEn",
      "nameZh",
      "grouping",
      "statusSummary",
      "chinaPositionNote",
      "diversificationNote",
      "downstreamIndustries",
      "eventIds",
      "sourceIds",
    ],
    getAllMaterials().map((m) => [
      m.id,
      m.slug,
      m.nameEn,
      m.nameZh ?? "",
      m.grouping ?? "",
      m.statusSummary,
      m.chinaPositionNote,
      m.diversificationNote ?? "",
      m.downstreamIndustries.join(LIST_SEP),
      m.eventIds.join(LIST_SEP),
      m.sourceIds.join(LIST_SEP),
    ]),
  );
}

export function jurisdictionsCsv(): string {
  return toCsv(
    [
      "id",
      "code",
      "name",
      "roles",
      "supplyChainPosition",
      "keyBodies",
      "framingPosture",
      "eventIds",
      "sourceIds",
    ],
    getAllJurisdictions().map((j) => [
      j.id,
      j.code,
      j.name,
      j.roles.join(LIST_SEP),
      j.supplyChainPosition,
      j.keyBodies.join(LIST_SEP),
      j.framingPosture ?? "",
      j.eventIds.join(LIST_SEP),
      j.sourceIds.join(LIST_SEP),
    ]),
  );
}

export function sourcesCsv(): string {
  return toCsv(
    [
      "id",
      "title",
      "publisher",
      "url",
      "language",
      "datePublished",
      "dateAccessed",
      "sourceType",
      "confidence",
      "notes",
    ],
    getAllSources().map((s) => [
      s.id,
      s.title,
      s.publisher,
      s.url,
      s.language,
      s.datePublished ?? "",
      s.dateAccessed,
      s.sourceType,
      s.confidence,
      s.notes ?? "",
    ]),
  );
}

// --- Capital & Control -------------------------------------------------------
//
// One row per record, flattened for spreadsheets. Amounts stay canonical
// decimal strings in the source's currency; nothing is converted or summed.
// Nested structures (terms, outcomes, evidence) are kept in the JSON exports,
// and the two status-history CSVs give one row per status entry.

export function financialCommitmentsCsv(): string {
  return toCsv(
    [
      "id",
      "eventId",
      "actor",
      "instrument",
      "valueRole",
      "capitalSource",
      "amountValue",
      "amountCurrency",
      "amountQualifier",
      "amountAsStated",
      "currencyBasis",
      "provider",
      "providerJurisdiction",
      "legalAuthority",
      "recipient",
      "project",
      "facility",
      "locations",
      "stages",
      "stageAllocation",
      "materialIds",
      "materialAttribution",
      "untrackedMaterialsAsStated",
      "partOf",
      "drawnFrom",
      "currentFinancialStatus",
      "currentImplementationStatus",
      "termCount",
      "outcomeCount",
      "sourceIds",
      "notes",
      // v0.6, appended so existing column positions never move.
      "providerOrgIds",
      "recipientOrgIds",
      "projectId",
      "programmeId",
      "layer",
      // v0.7, appended: the amount's basis where a record states one (blank for every other row).
      "amountBasisLabel",
      "amountBasisNote",
      // v0.8, appended: non-allocative project links for one unsplit amount spanning several projects.
      "associatedProjectIds",
    ],
    getAllFinancialCommitments().map((c) => [
      c.id,
      c.eventId,
      commitmentActor(c) ?? "",
      c.instrument,
      c.valueRole,
      c.capitalSource,
      c.amount?.value ?? "",
      c.amount?.currency ?? "",
      c.amount?.qualifier ?? "",
      c.amount?.amountAsStated ?? "",
      c.amount?.currencyBasis ?? "",
      c.provider ?? "",
      c.providerJurisdiction ?? "",
      c.legalAuthority ?? "",
      c.recipient ?? "",
      c.project ?? "",
      c.facility ?? "",
      c.locations.map((l) => [l.countryCode, l.subnational, l.asStated].filter(Boolean).join(" / ")).join(LIST_SEP),
      c.stages.join(LIST_SEP),
      c.stageAllocation,
      c.materialIds.join(LIST_SEP),
      c.materialAttribution,
      c.untrackedMaterialsAsStated.join(LIST_SEP),
      c.relationships.filter((r) => r.relationship === "part_of").map((r) => r.commitmentId).join(LIST_SEP),
      c.relationships.filter((r) => r.relationship === "drawn_from").map((r) => r.commitmentId).join(LIST_SEP),
      currentFinancialStatus(c),
      c.implementationStatusHistory.at(-1)?.status ?? "",
      c.terms.length,
      c.outcomes.length,
      evidenceSourceIds(c).join(LIST_SEP),
      c.notes ?? "",
      c.providerOrgIds.join(LIST_SEP),
      c.recipientOrgIds.join(LIST_SEP),
      c.projectId ?? "",
      c.programmeId ?? "",
      layerOf(c),
      c.amount?.basisLabel ?? "",
      c.amount?.basisNote ?? "",
      (c.associatedProjectIds ?? []).join(LIST_SEP),
    ]),
  );
}

/** One row per control clause. `measures` defaults to the whole corpus; a fixture reuses the same columns and status rules. */
export function controlMeasuresCsv(measures: readonly ControlMeasure[] = getAllControlMeasures()): string {
  return toCsv(
    [
      "id",
      "eventId",
      "issuer",
      "measureType",
      "direction",
      "clause",
      "targetScopes",
      "targetJurisdictions",
      "targetEntities",
      "targetEndUsersAsStated",
      "targetEndUsesAsStated",
      "materialIds",
      "materialAttribution",
      "untrackedMaterialsAsStated",
      "productScopeAsStated",
      "productCodes",
      "legalBasisEventIds",
      "legalBasisAsStated",
      "modifiesMeasureIds",
      "modifiesExternalInstruments",
      "currentStatus",
      "currentStatusDate",
      "currentStatusUntil",
      "sourceIds",
      "notes",
      // v0.6, appended so existing column positions never move.
      "controlledItemTypes",
      "controlledStages",
      // Appended so existing column positions never move. currentStatus* is the entry in effect on
      // statusAsOf; scheduled* is an entry already issued that takes effect later (never current).
      "statusAsOf",
      "scheduledStatus",
      "scheduledStatusFrom",
      "scheduledStatusUntil",
    ],
    measures.map((m) => {
      // The entry in effect on the legal-status date; an entry dated later is scheduled, never current.
      const cur = controlEntryOn(m, site.legalStatusAsOf) ?? m.statusHistory[0];
      const next = scheduledControlEntry(m, site.legalStatusAsOf);
      return [
        m.id,
        m.eventId,
        controlIssuer(m),
        m.measureType,
        m.direction,
        m.clause ?? "",
        m.targetScopes.join(LIST_SEP),
        m.targetJurisdictions.join(LIST_SEP),
        m.targetEntities.join(LIST_SEP),
        m.targetEndUsersAsStated.join(LIST_SEP),
        m.targetEndUsesAsStated.join(LIST_SEP),
        m.materialIds.join(LIST_SEP),
        m.materialAttribution,
        m.untrackedMaterialsAsStated.join(LIST_SEP),
        m.productScopeAsStated ?? "",
        m.productCodes.map((p) => `${p.system}:${p.code}:${p.role}`).join(LIST_SEP),
        m.legalBasisEventIds.join(LIST_SEP),
        m.legalBasisAsStated ?? "",
        m.modifiesMeasureIds.join(LIST_SEP),
        m.modifiesExternalInstruments.join(LIST_SEP),
        cur.status,
        cur.date ?? "",
        cur.until ?? "",
        evidenceSourceIds(m).join(LIST_SEP),
        m.notes ?? "",
        m.controlledItemTypes.join(LIST_SEP),
        m.controlledStages.join(LIST_SEP),
        site.legalStatusAsOf,
        next?.status ?? "",
        next?.date ?? "",
        next?.until ?? "",
      ];
    }),
  );
}

/** One row per financial or implementation status entry, in history order. */
export function financialStatusHistoryCsv(): string {
  const rows: unknown[][] = [];
  for (const c of getAllFinancialCommitments()) {
    c.financialStatusHistory.forEach((e, i) =>
      rows.push([c.id, "financial", i, e.status, e.date ?? "", e.sourceId, i === c.financialStatusHistory.length - 1, e.note ?? ""]),
    );
    c.implementationStatusHistory.forEach((e, i) =>
      rows.push([c.id, "implementation", i, e.status, e.date ?? "", e.sourceId, i === c.implementationStatusHistory.length - 1, e.note ?? ""]),
    );
  }
  return toCsv(["commitmentId", "history", "sequence", "status", "date", "sourceId", "isCurrent", "note"], rows);
}

/**
 * One row per control status entry, in history order. `isCurrent` marks the last recorded entry,
 * not the entry in effect on a date. `measures` defaults to the whole corpus.
 */
export function controlStatusHistoryCsv(measures: readonly ControlMeasure[] = getAllControlMeasures()): string {
  const rows: unknown[][] = [];
  for (const m of measures)
    m.statusHistory.forEach((e, i) =>
      rows.push([m.id, i, e.status, e.date ?? "", e.until ?? "", e.sourceId, i === m.statusHistory.length - 1, e.note ?? ""]),
    );
  return toCsv(["measureId", "sequence", "status", "date", "until", "sourceId", "isCurrent", "note"], rows);
}

// --- Capital intelligence registries (v0.6) --------------------------------------

const locationsCell = (locations: readonly { countryCode: string | null; subnational: string | null; asStated: string | null }[]) =>
  locations.map((l) => [l.countryCode, l.subnational, l.asStated].filter(Boolean).join(" / ")).join(LIST_SEP);

export function organizationsCsv(): string {
  return toCsv(
    ["id", "name", "nameOriginal", "aliases", "kind", "countryCode", "actor", "partOf", "establishedBy", "rowsProvided", "rowsReceived", "sourceIds", "notes"],
    getAllOrganizations().map((o) => {
      const roles = organizationRoles(o.id);
      return [
        o.id,
        o.name,
        o.nameOriginal ?? "",
        o.aliases.join(LIST_SEP),
        o.kind,
        o.countryCode ?? "",
        o.actor ?? "",
        o.parents.filter((p) => p.relationship === "part_of").map((p) => p.organizationId).join(LIST_SEP),
        o.parents.filter((p) => p.relationship === "established_by").map((p) => p.organizationId).join(LIST_SEP),
        roles.provided.length,
        roles.received.length,
        evidenceSourceIds(o).join(LIST_SEP),
        o.notes ?? "",
      ];
    }),
  );
}

export function projectsCsv(): string {
  const all = getAllFinancialCommitments();
  return toCsv(
    ["id", "name", "sponsorOrgIds", "locations", "stages", "materialIds", "materialAttribution", "untrackedMaterialsAsStated", "financialRowIds", "designationIds", "sourceIds", "notes", "associatedFinancialRowIds"],
    getAllProjects().map((p) => [
      p.id,
      p.name,
      p.sponsorOrgIds.join(LIST_SEP),
      locationsCell(p.locations),
      p.stages.join(LIST_SEP),
      p.materialIds.join(LIST_SEP),
      p.materialAttribution,
      p.untrackedMaterialsAsStated.join(LIST_SEP),
      all.filter((c) => c.projectId === p.id).map((c) => c.id).join(LIST_SEP),
      getAllProjectDesignations().filter((d) => d.projectId === p.id).map((d) => d.id).join(LIST_SEP),
      evidenceSourceIds(p).join(LIST_SEP),
      p.notes ?? "",
      all.filter((c) => (c.associatedProjectIds ?? []).includes(p.id)).map((c) => c.id).join(LIST_SEP),
    ]),
  );
}

export function programmesCsv(): string {
  const all = getAllFinancialCommitments();
  return toCsv(
    ["id", "name", "nameOriginal", "actor", "kind", "administeringOrgIds", "parentProgrammeId", "legalAuthorityAsStated", "financialRowIds", "designationIds", "sourceIds", "notes"],
    getAllProgrammes().map((g) => [
      g.id,
      g.name,
      g.nameOriginal ?? "",
      g.actor,
      g.kind,
      g.administeringOrgIds.join(LIST_SEP),
      g.parentProgrammeId ?? "",
      g.legalAuthorityAsStated ?? "",
      all.filter((c) => c.programmeId === g.id).map((c) => c.id).join(LIST_SEP),
      getAllProjectDesignations().filter((d) => d.programmeId === g.id).map((d) => d.id).join(LIST_SEP),
      evidenceSourceIds(g).join(LIST_SEP),
      g.notes ?? "",
    ]),
  );
}

export function projectDesignationsCsv(): string {
  return toCsv(
    ["id", "eventId", "programmeId", "projectId", "projectNameAsStated", "holderOrgIds", "locations", "stages", "materialIds", "materialAttribution", "untrackedMaterialsAsStated", "currentStatus", "currentStatusDate", "sourceIds", "notes"],
    getAllProjectDesignations().map((d) => {
      const cur = d.statusHistory[d.statusHistory.length - 1];
      return [
        d.id,
        d.eventId,
        d.programmeId,
        d.projectId,
        d.projectNameAsStated,
        d.holderOrgIds.join(LIST_SEP),
        locationsCell(d.locations),
        d.stages.join(LIST_SEP),
        d.materialIds.join(LIST_SEP),
        d.materialAttribution,
        d.untrackedMaterialsAsStated.join(LIST_SEP),
        cur?.status ?? "",
        cur?.date ?? "",
        evidenceSourceIds(d).join(LIST_SEP),
        d.notes ?? "",
      ];
    }),
  );
}
