import type { Metadata } from "next";
import { Container, PageHeading } from "@/components/ui/container";
import Link from "next/link";
import { getDatasetSummary } from "@/lib/data";
import { CONTROL_STATUS_URL, INTEGRATION_GUIDE_PATH, MANIFEST_PATH, RECORD_INDEX_URL, RELATIONSHIPS_URL } from "@/lib/dataset-manifest";
import { formatDate } from "@/lib/format";
import { site } from "@/lib/site";
import { PUBLIC_CONTROLS_DOWNLOAD_AS_OF, PUBLIC_CONTROLS_DOWNLOAD_CLAUSES } from "@/lib/published-controls-download";

export const metadata: Metadata = {
  title: "Data export",
  description:
    "Download the full dataset as JSON or CSV — events, framing anchors, materials, jurisdictions and sources, with the same provenance shown on the site.",
};

const downloads = [
  {
    file: "stratellar-dataset.json",
    href: "/api/export/dataset.json",
    fmt: "JSON",
    desc: "The complete dataset in one structured file — events, framing anchors, materials, jurisdictions, sources, financial commitments, control measures, organizations, projects, programmes, project designations and source-reviewed project milestones, plus the capital-and-control and capital-intelligence summaries, counts and the data notice.",
  },
  {
    file: "stratellar-financial-commitments.csv",
    href: "/api/export/financial-commitments.csv",
    fmt: "CSV",
    desc: "Financial commitments, packages, programme envelopes and their components, with source-currency amounts, qualifiers, parties, parent links and status. Rows are not additive: use partOf, drawnFrom and valueRole to avoid double counting.",
  },
  {
    file: "stratellar-control-measures.csv",
    href: "/api/export/control-measures.csv",
    fmt: "CSV",
    desc: "One row per control clause: measure type, direction, targets, materials, product scope in the source's words, product codes, legal basis and current status with any stated end date.",
  },
  {
    file: "stratellar-organizations.csv",
    href: "/api/export/organizations.csv",
    fmt: "CSV",
    desc: "One row per provider, recipient, sponsor or holder: kind, country, the government it belongs to, the bodies it is part of or was established by, and how many financial rows it provides and receives.",
  },
  {
    file: "stratellar-projects.csv",
    href: "/api/export/projects.csv",
    fmt: "CSV",
    desc: "One row per physical project: sponsors, stated location, stages, materials, and the financial rows and designations that point to it. Financial amounts remain in the linked instruments.",
  },
  {
    file: "stratellar-programmes.csv",
    href: "/api/export/programmes.csv",
    fmt: "CSV",
    desc: "One row per named programme or scheme: its government, kind, administering bodies, parent programme, legal authority, and the rows and designations recorded under it.",
  },
  {
    file: "stratellar-project-milestones.json",
    href: "/api/v1/project-milestones",
    fmt: "JSON",
    desc: "The public human-reviewed industrial milestone register, retaining named-facility scope, original publisher statement, pinpoint, event or target date, and real reviewer attribution. Facility operations and disbursements require their own supporting records.",
  },
  {
    file: "stratellar-project-designations.csv",
    href: "/api/export/project-designations.csv",
    fmt: "CSV",
    desc: "One row per project recognized under a designation scheme, such as an EU strategic project: the scheme, project, holders, location, stages, materials and current status. Designation status is recorded separately from financing.",
  },
  {
    file: "stratellar-financial-status-history.csv",
    href: "/api/export/financial-status-history.csv",
    fmt: "CSV",
    desc: "One row per financial or implementation status entry, in order, with its date, source and whether it is current.",
  },
  {
    file: "stratellar-control-status-history.csv",
    href: "/api/export/control-status-history.csv",
    fmt: "CSV",
    desc: "One row per control status entry, in order, with its date, stated end, source and whether it is current.",
  },
  {
    file: "stratellar-events.csv",
    href: "/api/export/events.csv",
    fmt: "CSV",
    desc: "One row per policy event, with mechanisms, affected materials and sectors, status, document number and source IDs.",
  },
  {
    file: "stratellar-framing.csv",
    href: "/api/export/framing.csv",
    fmt: "CSV",
    desc: "One row per framing claim, with the original-language quote, its translation, the translation provenance and the source ID.",
  },
  {
    file: "stratellar-materials.csv",
    href: "/api/export/materials.csv",
    fmt: "CSV",
    desc: "One row per material, with the China-position note, downstream industries and linked events.",
  },
  {
    file: "stratellar-jurisdictions.csv",
    href: "/api/export/jurisdictions.csv",
    fmt: "CSV",
    desc: "One row per actor, with roles, supply-chain position, key bodies and framing posture.",
  },
  {
    file: "stratellar-sources.csv",
    href: "/api/export/sources.csv",
    fmt: "CSV",
    desc: "The full source register, with publisher, URL, language, dates, type and confidence.",
  },
];

export default function DataPage() {
  const s = getDatasetSummary();

  return (
    <Container className="py-12">
      <PageHeading title="Data export" />

      <p className="tnum mt-6 max-w-4xl font-display text-sm leading-6 text-muted">
        Corpus: {s.events} events · {s.framingClaims} framing anchors ·{" "}
        {s.materials} materials · {s.jurisdictions} jurisdictions · {s.sources}{" "}
        sources · {s.financialCommitments} financial commitments · {s.controlMeasures} control clauses ·{" "}
        {s.organizations} organizations · {s.projects} projects · {s.programmes} programmes ·{" "}
        {s.projectDesignations} project designations · {s.projectMilestones} reviewed industrial milestones.
      </p>

      <section className="mt-8 max-w-prose text-sm leading-7" aria-labelledby="manifest-and-guide">
        <h2 id="manifest-and-guide" className="font-display text-base font-semibold text-foreground">Manifest and integration guide</h2>
        <p className="mt-3 text-muted">
          The <a href={MANIFEST_PATH} className="link-quiet">dataset manifest</a> (<code className="font-mono text-sm">{MANIFEST_PATH}</code>) lists
          the release and legal-status dates, record counts, corpus download and API paths, and the fields that join one
          collection to another. The <Link href={INTEGRATION_GUIDE_PATH} className="link-quiet">integration guide</Link> walks
          from an event to a control clause, its status and its source, explains each date field, and shows how to total
          financing without double counting.
        </p>
        <p className="mt-3 text-muted">
          <code className="font-mono text-sm">{RECORD_INDEX_URL}</code> gives a digest for every record, so a downstream
          copy can fetch only what changed. <code className="font-mono text-sm">{CONTROL_STATUS_URL}</code> gives each
          control clause&apos;s status on the legal-status cutoff, copied from its sourced status history.
        </p>
        <p className="mt-3 text-muted">
          <code className="font-mono text-sm">{RELATIONSHIPS_URL}</code> serves every published record as a node and
          every recorded link between two records as an edge, with the sources behind each edge. The manifest&apos;s{" "}
          <code className="font-mono text-sm">relationships</code> entry gives its schema, contract version and limits.
          The <Link href="/intelligence/explorer" className="link-quiet">Intelligence Atlas</Link> reads this
          document in the browser.
        </p>
      </section>

      <section id="controls-snapshot" aria-labelledby="controls-snapshot-heading" className="mt-8 grid gap-4 border border-border-strong bg-plate p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div>
          <h2 id="controls-snapshot-heading" className="font-display text-base font-semibold text-foreground">Export controls snapshot</h2>
          <p className="mt-2 max-w-prose text-sm leading-6 text-muted">
            Download the issued historical snapshot of {PUBLIC_CONTROLS_DOWNLOAD_CLAUSES} export-control clauses with linked policy events, dated status histories, and sources.
            The ZIP includes a versioned manifest with checksums, a data dictionary, and a worked import example.
            The historical Controls snapshot remains available as originally issued. Its manifest predates
            dataset-specific licence statements. Previously granted licence rights remain unaffected. Applicable terms
            are set out under Terms of use below.
          </p>
          <p className="mt-2 text-sm text-muted">
            Snapshot status as of <time dateTime={PUBLIC_CONTROLS_DOWNLOAD_AS_OF}>{formatDate(PUBLIC_CONTROLS_DOWNLOAD_AS_OF)}</time> · Immutable historical release · Selective coverage
          </p>
        </div>
        <a
          href="/api/export/controls-snapshot.zip"
          download
          className="inline-flex min-h-11 w-fit items-center border border-border-strong bg-elevated px-3 font-display text-sm font-medium transition-colors hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Download snapshot (ZIP)
        </a>
      </section>

      <p className="mt-4 max-w-prose text-sm text-muted">Live record: targeted revision reviewed {formatDate(site.controlsTargetedRevision.date)} ({site.controlsTargetedRevision.scope}); source check {formatDate(site.controlsTargetedRevision.sourceCheckedOn)}. The global legal-status cutoff remains {formatDate(site.legalStatusAsOf)}. The historical ZIP excludes this revision.</p>

      <ul className="mt-8 border-y border-border-strong">
        {downloads.map((d) => (
          <li
            key={d.file}
            data-site-motion="card"
            className="grid gap-x-6 gap-y-2 border-b border-border py-4 last:border-b-0 sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)_auto] sm:items-baseline"
          >
            <h2 className="break-all font-mono text-sm text-foreground">{d.file}</h2>
            <p className="text-sm leading-6 text-muted">{d.desc}</p>
            <a
              href={d.href}
              download
              aria-label={`Download ${d.file}`}
              className="inline-flex min-h-11 w-fit items-center border border-border-strong bg-plate px-3 font-display text-sm font-medium transition-colors hover:border-foreground hover:bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:justify-self-end"
            >
              Download {d.fmt}
            </a>
          </li>
        ))}
      </ul>

      <section className="mt-12 max-w-prose text-sm leading-7" aria-labelledby="investigation-downloads">
        <h2 id="investigation-downloads" className="font-display text-base font-semibold text-foreground">Project downloads</h2>
        <p className="mt-3 text-muted">Each project investigation offers a structured JSON download at <code className="break-all">/api/v1/projects/[id]/investigation</code>. <a href="/api/v1/projects/prj-au-alcoa-sojitz-gallium/investigation" download className="link-quiet">Download the Wagerup example</a>.</p>
        <p className="mt-3 text-muted">Packets contain project, financing, status and source references. Unallocated amounts remain separate; unknown dates remain null.</p>
      </section>

      <div className="mt-12 max-w-prose space-y-3 text-sm leading-7 text-muted">
        <h2 className="font-display text-base font-semibold text-foreground">
          JSON API
        </h2>
        <p>
          Read-only endpoints under <code className="font-mono text-sm text-foreground">/api/v1</code>:
          {" "}<code className="font-mono text-sm">events</code>, <code className="font-mono text-sm">framing</code>,{" "}
          <code className="font-mono text-sm">materials</code>, <code className="font-mono text-sm">actors</code>,{" "}
          <code className="font-mono text-sm">sources</code>, <code className="font-mono text-sm">financial-commitments</code>,{" "}
          <code className="font-mono text-sm">control-measures</code>, <code className="font-mono text-sm">organizations</code>,{" "}
          <code className="font-mono text-sm">projects</code>, <code className="font-mono text-sm">programmes</code>,{" "}
          <code className="font-mono text-sm">project-designations</code> and{" "}
          <code className="font-mono text-sm">project-milestones</code>. Events, financial commitments, control measures,
          organizations, projects, programmes and project designations also have a{" "}
          <code className="font-mono text-sm">/[id]</code> record that bundles its sources.
        </p>
        <p>
          The <a href={MANIFEST_PATH} className="link-quiet">manifest</a> describes the corpus. Other endpoints include{" "}
          <code className="font-mono text-sm">coverage</code>, the evidence and coverage report;{" "}
          <code className="font-mono text-sm">capital-control/summary</code>, the double-count-safe totals and status
          counts behind the Capital and Controls pages; and{" "}
          <code className="font-mono text-sm">capital-intelligence/summary</code>: portfolios, capital stacks, programme
          ledgers, co-investment, flows and the stage response map. Totals are per currency and per value role, with
          statuses evaluated on the data&apos;s as-of date; API outputs retain separate currencies and value roles.
        </p>
        <p>
          Designated Stratellar datasets are available under CC BY 4.0 to the extent of Stratellar&apos;s applicable
          rights. Dataset-specific licences and third-party source terms are identified in the relevant documentation
          and release manifests. Previously granted licence rights remain unaffected. The exceptions are named under
          Terms of use below and in the <code className="font-mono text-sm">license</code> block of the manifest and the full export.
        </p>
      </div>

      <div className="mt-12 max-w-prose space-y-3 text-sm leading-7 text-muted">
        <h2 className="font-display text-base font-semibold text-foreground">
          Terms of use
        </h2>
        <p>
          The public data is free to use under CC BY 4.0 with attribution, including commercially, and is
          provided as-is. A commercial license is a separate written agreement, described under{" "}
          <a href="/intelligence#licensing" className="link-quiet">Public and licensed use</a>. Categorical
          labels are research classifications grounded in the cited sources.
          Formal legal determinations require qualified legal assessment. Quotations are reproduced from the linked
          originals under fair-use for commentary; please cite the original
          publisher as well as this database. Use the underlying official publications and qualified counsel for legal
          or compliance decisions.
        </p>
        <p>
          Stratellar&apos;s CC BY 4.0 licence applies to the rights Stratellar holds in the designated material,
          including its original contributions to compilations, analysis, and translations. Third-party material
          remains subject to any applicable rights and source-specific terms. Previously granted licences,
          public-domain status, and applicable legal exceptions remain unaffected.
        </p>
        <p>
          Third-party material in the data includes the quoted source text in framing claims: the original-language
          quotation (<code className="font-mono text-xs">quoteOriginal</code>) and any English quotation that is an
          official translation or an English original (<code className="font-mono text-xs">quoteEn</code> where{" "}
          <code className="font-mono text-xs">quoteEnSource</code> is <code className="font-mono text-xs">official</code>{" "}
          or <code className="font-mono text-xs">na</code>). Stratellar&apos;s own translations
          (<code className="font-mono text-xs">self</code>) are its contribution and are covered by the licence. Market
          data on <a href="/markets" className="link-quiet">/markets</a> carries each publisher&apos;s terms in its release
          manifest. Photographs shown on the website are not part of the data and keep their own rights.
        </p>
      </div>
    </Container>
  );
}
