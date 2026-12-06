/**
 * Intelligence Explorer: what a record says, read from the canonical record its list endpoint serves.
 *
 * Every substantive attribute shown in the Explorer (an amount, a legal status, a milestone date, a quotation)
 * comes from here and so from the record itself, never from the relationship document, which carries links
 * only. Unknowns stay unknown: a null field is reported as not stated and never filled in.
 */
import { formatMoney } from "@/lib/decimal";
import { formatDate } from "@/lib/format";
import {
  capitalSourceLabels,
  controlDirectionLabels,
  controlMeasureTypeLabels,
  controlStatusLabels,
  designationStatusLabels,
  enSourceLabels,
  financialInstrumentLabels,
  financialStatusLabels,
  framingCategoryLabels,
  implementationStatusLabels,
  jurisdictionLabels,
  mechanismLabels,
  organizationKindLabels,
  policyStatusLabels,
  programmeKindLabels,
  sourceTypeLabels,
  supplyChainStageLabels,
  targetScopeLabels,
  valueRoleLabels,
} from "@/lib/labels";
import type {
  ControlMeasure,
  FinancialCommitment,
  FramingClaim,
  Jurisdiction,
  Material,
  Organization,
  PolicyEvent,
  Programme,
  Project,
  ProjectDesignation,
  ProjectMilestone,
  Source,
} from "@/lib/types";
import { humanize, idOfKey, typeOfKey } from "./graph";
import type { Bundle } from "./load";

export type Fact = { label: string; value: string; mono?: boolean; lang?: string; key?: string };
export type StatusLine = { status: string; date: string | null; until: string | null; note: string | null; sourceId: string | null; mark: string | null };
export type StatusBlock = { heading: string; reading: string; lines: StatusLine[] };
export type Quote = { original: string; lang: string | undefined; en: string; provenance: string; attribution: string };

export type Summary = { title: string; subtitle: string };
export type Description = Summary & {
  /** The record's own summary text, where it has one. */
  lead: string | null;
  facts: Fact[];
  statuses: StatusBlock[];
  quote: Quote | null;
  /** Material limits the record itself states, such as an amount no project's share is given for. */
  cautions: string[];
  page: string | null;
  api: string | null;
  external: { href: string; label: string } | null;
};

const lab = <K extends string>(map: Record<K, string>, k: string | null | undefined): string =>
  k == null ? "Not stated" : ((map as Record<string, string>)[k] ?? humanize(k));
const list = <K extends string>(map: Record<K, string>, ks: readonly string[] | undefined): string => (ks ?? []).map((k) => lab(map, k)).join(", ");
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const date = (iso: string | null | undefined) => (iso ? formatDate(iso) : "date not stated");
const QUALIFIER: Record<string, string> = { exact: "", up_to: "up to ", approximately: "approximately ", at_least: "at least " };

export function amountLine(amount: FinancialCommitment["amount"]): string {
  if (!amount) return "No amount stated";
  return `${QUALIFIER[amount.qualifier] ?? ""}${formatMoney(amount.value, amount.currency)}`.replace(/^./, (c) => c.toUpperCase());
}

const rec = <T>(b: Bundle, key: string) => b.records.get(key) as T | undefined;
const nameOf = (b: Bundle, key: string) => summarize(b, key).title;

const CJK = /[぀-ヿ㐀-鿿]/;
const langOf = (text: string, hint?: string | null) => (hint && hint !== "en" ? hint : CJK.test(text) ? "zh" : undefined);

/** Title and one-line subtitle for lists, search results and the trail. */
export function summarize(b: Bundle, key: string): Summary {
  const type = typeOfKey(key);
  const node = b.index.nodes.get(key);
  const fallback = { title: node?.label ?? idOfKey(key), subtitle: "" };
  switch (type) {
    case "event": {
      const r = rec<PolicyEvent>(b, key);
      if (!r) return fallback;
      return { title: r.titleEn, subtitle: `${lab(jurisdictionLabels, r.jurisdiction)} · ${date(r.date)} · ${lab(policyStatusLabels, r.policyStatus)}` };
    }
    case "framing_claim": {
      const r = rec<FramingClaim>(b, key);
      if (!r) return fallback;
      return { title: `“${clip(r.quoteEn, 96)}”`, subtitle: `${lab(jurisdictionLabels, r.actor)} · ${list(framingCategoryLabels, r.category)}` };
    }
    case "material": {
      const r = rec<Material>(b, key);
      if (!r) return fallback;
      return { title: r.nameEn, subtitle: r.nameZh ?? "" };
    }
    case "jurisdiction": {
      const r = rec<Jurisdiction>(b, key);
      if (!r) return fallback;
      return { title: r.name, subtitle: "Tracked actor" };
    }
    case "source": {
      const r = rec<Source>(b, key);
      if (!r) return fallback;
      return { title: r.title, subtitle: `${r.publisher} · ${r.datePublished ? `published ${formatDate(r.datePublished)}` : "publication date not stated"}` };
    }
    case "financial_commitment": {
      const r = rec<FinancialCommitment>(b, key);
      if (!r) return fallback;
      const subject = (r.projectId && nameOf(b, `project:${r.projectId}`)) || r.project || r.recipient || r.provider || "recipient not stated";
      return {
        title: `${lab(financialInstrumentLabels, r.instrument)} · ${subject}`,
        subtitle: `${lab(valueRoleLabels, r.valueRole)} · ${amountLine(r.amount)}`,
      };
    }
    case "control_measure": {
      const r = rec<ControlMeasure>(b, key);
      if (!r) return fallback;
      const ev = rec<PolicyEvent>(b, `event:${r.eventId}`);
      const where = ev ? (ev.documentNumber ?? clip(ev.titleEn, 72)) : r.eventId;
      return { title: `${lab(controlMeasureTypeLabels, r.measureType)} · ${where}`, subtitle: [r.clause, lab(controlDirectionLabels, r.direction)].filter(Boolean).join(" · ") };
    }
    case "organization": {
      const r = rec<Organization>(b, key);
      if (!r) return fallback;
      return { title: r.name, subtitle: [lab(organizationKindLabels, r.kind), r.countryCode].filter(Boolean).join(" · ") };
    }
    case "project": {
      const r = rec<Project>(b, key);
      if (!r) return fallback;
      const where = (r.locations ?? []).map((l) => l.asStated ?? l.countryCode).filter(Boolean)[0];
      return { title: r.name, subtitle: [list(supplyChainStageLabels, r.stages), where].filter(Boolean).join(" · ") };
    }
    case "programme": {
      const r = rec<Programme>(b, key);
      if (!r) return fallback;
      return { title: r.name, subtitle: `${lab(jurisdictionLabels, r.actor)} · ${lab(programmeKindLabels, r.kind)}` };
    }
    case "project_designation": {
      const r = rec<ProjectDesignation>(b, key);
      if (!r) return fallback;
      const last = r.statusHistory[r.statusHistory.length - 1];
      return { title: r.projectNameAsStated, subtitle: `${nameOf(b, `programme:${r.programmeId}`)} · ${last ? lab(designationStatusLabels, last.status) : "Status not stated"}` };
    }
    case "project_milestone": {
      const r = rec<ProjectMilestone>(b, key);
      if (!r) return fallback;
      const when = r.claimMode === "planned" ? `planned for ${date(r.targetOn)}` : `occurred, ${date(r.occurredOn)}`;
      return { title: `${humanize(r.kind)} · ${nameOf(b, `project:${r.projectId}`)}`, subtitle: `Reviewed publisher statement · ${when}` };
    }
    default:
      return fallback;
  }
}

const history = <S extends string>(
  entries: readonly { status: S; date: string | null; sourceId: string; note?: string | null; until?: string | null }[] | undefined,
  labels: Record<S, string>,
  mark: (e: { status: S; date: string | null }, i: number, n: number) => string | null,
): StatusLine[] =>
  (entries ?? []).map((e, i, all) => ({
    status: lab(labels, e.status),
    date: e.date,
    until: e.until ?? null,
    note: e.note ?? null,
    sourceId: e.sourceId ?? null,
    mark: mark(e, i, all.length),
  }));

const latest = (_: unknown, i: number, n: number) => (i === n - 1 ? "Latest recorded" : null);

/** The full reading of one record. */
export function describe(b: Bundle, key: string): Description {
  const type = typeOfKey(key);
  const id = idOfKey(key);
  const info = b.index.doc.nodeTypes.find((t) => t.type === type);
  const base: Description = {
    ...summarize(b, key),
    lead: null,
    facts: [],
    statuses: [],
    quote: null,
    cautions: [],
    page: null,
    api: info?.record ? info.record.replace("{id}", id) : (info?.list ?? null),
    external: null,
  };
  const f = (label: string, value: string | null | undefined, extra: Partial<Fact> = {}) => {
    if (value) base.facts.push({ label, value, ...extra });
  };
  const links = (label: string, type: string, ids: readonly string[] | undefined) => {
    for (const x of ids ?? []) base.facts.push({ label, value: nameOf(b, `${type}:${x}`), key: `${type}:${x}` });
  };

  switch (type) {
    case "event": {
      const r = rec<PolicyEvent>(b, key);
      if (!r) break;
      base.lead = r.summary;
      base.page = `/events/${id}`;
      f("Date", formatDate(r.date));
      f("Issued or announced by", r.issuingBody);
      f("Policy status", lab(policyStatusLabels, r.policyStatus));
      f("Document number", r.documentNumber ?? "Not stated");
      f("Mechanism", list(mechanismLabels, r.mechanism));
      if (r.titleOriginal && r.titleOriginal !== r.titleEn && r.titleOriginal !== "Not yet coded") f("Original title", r.titleOriginal, { lang: langOf(r.titleOriginal, r.titleOriginalLang) });
      break;
    }
    case "framing_claim": {
      const r = rec<FramingClaim>(b, key);
      if (!r) break;
      base.page = `/events/${r.eventId}#framing`;
      base.quote = {
        original: r.quoteOriginal,
        lang: langOf(r.quoteOriginal),
        en: r.quoteEn,
        provenance: lab(enSourceLabels, r.quoteEnSource),
        attribution: `Official text of ${lab(jurisdictionLabels, r.actor)}`,
      };
      f("Framing", list(framingCategoryLabels, r.category));
      base.cautions.push("A quotation records how an official text frames a measure. It does not establish the facts it asserts or the measure's legal effect.");
      break;
    }
    case "material": {
      const r = rec<Material>(b, key);
      if (!r) break;
      base.lead = r.statusSummary;
      base.page = `/materials/${r.slug}`;
      f("Name in Chinese", r.nameZh, { lang: "zh" });
      break;
    }
    case "jurisdiction": {
      const r = rec<Jurisdiction>(b, key);
      if (!r) break;
      base.lead = r.supplyChainPosition;
      base.page = `/actors/${String(r.code).toLowerCase()}`;
      break;
    }
    case "source": {
      const r = rec<Source>(b, key);
      if (!r) break;
      base.page = `/sources/${id}`;
      base.external = { href: r.url, label: "Open the source" };
      f("Publisher", r.publisher);
      f("Published", r.datePublished ? formatDate(r.datePublished) : "Not stated");
      f("Accessed by Stratellar", formatDate(r.dateAccessed));
      f("Type", lab(sourceTypeLabels, r.sourceType));
      f("Language", r.language);
      break;
    }
    case "financial_commitment": {
      const r = rec<FinancialCommitment>(b, key);
      if (!r) break;
      base.page = `/capital/${id}`;
      f("Amount", amountLine(r.amount));
      if (r.amount) f("As the source states it", r.amount.amountAsStated, { lang: langOf(r.amount.amountAsStated) });
      f("Instrument", lab(financialInstrumentLabels, r.instrument));
      f("What the figure is", lab(valueRoleLabels, r.valueRole));
      f("Capital source", lab(capitalSourceLabels, r.capitalSource));
      f("Provider, as stated", r.provider ?? "Not stated");
      f("Recipient, as stated", r.recipient ?? "Not stated");
      f("Stage", list(supplyChainStageLabels, r.stages));
      base.statuses.push({
        heading: "Financial status",
        reading: "As recorded, oldest first. The last entry is the latest one a source states.",
        lines: history(r.financialStatusHistory, financialStatusLabels, latest),
      });
      if (r.implementationStatusHistory?.length) {
        base.statuses.push({
          heading: "Implementation status",
          reading: "Physical progress as sources report it, kept apart from the financial status.",
          lines: history(r.implementationStatusHistory, implementationStatusLabels, latest),
        });
      }
      if (r.associatedProjectIds?.length) {
        base.cautions.push(`This is one unsplit amount that supports ${r.associatedProjectIds.length} projects. No source states a share for any one of them, so it belongs to no project's total.`);
      }
      if (r.valueRole !== "commitment") base.cautions.push(`The figure is recorded as ${lab(valueRoleLabels, r.valueRole).toLowerCase()}, which is kept apart from commitments.`);
      if (r.relationships?.length) base.cautions.push("This row is a component of, or is drawn from, another row. The two amounts are never added together.");
      break;
    }
    case "control_measure": {
      const r = rec<ControlMeasure>(b, key);
      if (!r) break;
      base.page = `/controls/${id}`;
      base.lead = r.productScopeAsStated ?? null;
      f("Measure", lab(controlMeasureTypeLabels, r.measureType));
      f("Direction", lab(controlDirectionLabels, r.direction));
      f("Clause", r.clause ?? "Not stated");
      f("Applies to", list(targetScopeLabels, r.targetScopes));
      if (r.targetJurisdictions?.length) f("Named jurisdictions", r.targetJurisdictions.join(", "));
      f("Legal basis, as stated", r.legalBasisAsStated, { lang: r.legalBasisAsStated ? langOf(r.legalBasisAsStated) : undefined });
      const reading = b.controlStatus.get(id);
      const same = (a: { status: string; date: string | null } | null | undefined, e: { status: string; date: string | null }) => !!a && a.status === e.status && a.date === e.date;
      base.statuses.push({
        heading: "Legal status",
        reading: reading
          ? `Evaluated on ${formatDate(b.statusAsOf)}, the date the legal status is read through. ${reading.inEffect ? "" : "No entry was in effect on that date. "}Entries are as the instrument states them.`
          : "As the instrument states it, oldest first.",
        lines: history(r.statusHistory, controlStatusLabels, (e) =>
          same(reading?.inEffect, e) ? `In effect on ${formatDate(b.statusAsOf)}` : same(reading?.scheduled, e) ? "Scheduled" : null,
        ),
      });
      break;
    }
    case "organization": {
      const r = rec<Organization>(b, key);
      if (!r) break;
      base.page = `/organizations/${id}`;
      f("Kind", lab(organizationKindLabels, r.kind));
      f("Country", r.countryCode ?? "Not stated");
      f("Name in the original", r.nameOriginal, { lang: r.nameOriginal ? langOf(r.nameOriginal) : undefined });
      if (r.aliases?.length) f("Also written", r.aliases.join(", "));
      break;
    }
    case "project": {
      const r = rec<Project>(b, key);
      if (!r) break;
      base.page = `/projects/${id}`;
      f("Stage", list(supplyChainStageLabels, r.stages));
      f("Location", (r.locations ?? []).map((l) => l.asStated ?? l.countryCode).filter(Boolean).join("; ") || "Not stated");
      break;
    }
    case "programme": {
      const r = rec<Programme>(b, key);
      if (!r) break;
      base.page = `/programmes/${id}`;
      f("Actor", lab(jurisdictionLabels, r.actor));
      f("Kind", lab(programmeKindLabels, r.kind));
      f("Legal authority, as stated", r.legalAuthorityAsStated);
      f("Name in the original", r.nameOriginal, { lang: r.nameOriginal ? langOf(r.nameOriginal) : undefined });
      base.cautions.push("A programme record holds no money. Amounts sit on the commitments recorded under it.");
      break;
    }
    case "project_designation": {
      const r = rec<ProjectDesignation>(b, key);
      if (!r) break;
      base.page = `/projects/${r.projectId}#designations`;
      f("Project name, as stated", r.projectNameAsStated);
      links("Scheme", "programme", [r.programmeId]);
      f("Stage", list(supplyChainStageLabels, r.stages));
      base.statuses.push({
        heading: "Designation status",
        reading: "As recorded, oldest first.",
        lines: history(r.statusHistory, designationStatusLabels, latest),
      });
      base.cautions.push("A designation is a recognition. It carries no money.");
      break;
    }
    case "project_milestone": {
      const r = rec<ProjectMilestone>(b, key);
      if (!r) break;
      base.page = `/projects/${r.projectId}#milestone-${id}`;
      base.quote = {
        original: r.statementOriginal,
        lang: langOf(r.statementOriginal),
        en: r.statementEn,
        provenance: lab(enSourceLabels, r.statementEnSource),
        attribution: "Publisher's statement",
      };
      f("Milestone", humanize(r.kind));
      f("Claim", r.claimMode === "planned" ? "Planned" : "Occurred");
      f(r.claimMode === "planned" ? "Target date" : "Date it occurred", r.claimMode === "planned" ? (r.targetOn ? formatDate(r.targetOn) : "Not stated") : r.occurredOn ? formatDate(r.occurredOn) : "Not stated");
      f("Scope", humanize(r.scope));
      f("Scope, as stated", r.scopeAsStated);
      f("Reviewed against the source", formatDate(r.reviewedAt));
      base.cautions.push("This is the publisher's own account, checked by a reviewer against the source. It is not independent verification, and it says nothing beyond the scope stated.");
      break;
    }
  }
  return base;
}

/** The public page for a record, for "open the full record" links. */
export const pageHref = (b: Bundle, key: string) => describe(b, key).page;
