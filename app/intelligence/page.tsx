import type { Metadata } from "next";
import Link from "next/link";
import { CallBand } from "@/components/firm/call-band";
import { InlayWindow, SeamSlot } from "@/components/firm/material";
import { FirmPlate } from "@/components/firm/firm-plate";
import { InquiryLink } from "@/components/inquiry-link";
import { ArrowUpRight } from "@/components/home/arrow";
import { Container } from "@/components/ui/container";
import { getAllJurisdictions, getDatasetSummary, getMaterialsByIds } from "@/lib/data";
import { formatDateLongUS } from "@/lib/format";
import { controlMeasureTypeLabels, controlStatusLabels, jurisdictionLabels } from "@/lib/labels";
import { buildPublishedControlsSnapshotBundle } from "@/lib/published-controls-download";

export const metadata: Metadata = {
  title: "Intelligence",
  description:
    "Source-linked strategic materials intelligence for institutional research, commercial analysis, and data integration. Versioned Controls datasets, documented structures, and individually scoped commercial delivery.",
  alternates: { canonical: "/intelligence" },
};

const DOWNLOAD_HREF = "/api/export/controls-snapshot.zip";

/**
 * Worked results quoted from the "Worked result" section of docs/engineering/controls-snapshot/README.md,
 * the README shipped inside the pinned download. They hold for the release named in `release` only. When a
 * new release is admitted, this constant changes with it; the section is withheld while the two differ.
 */
const WORKED_EXAMPLES = {
  release: "2026-11-12",
  items: [
    {
      question:
        "Which Chinese graphite controls applied to a U.S. destination on November 8, 2025, and on the day after?",
      figure: "2 → 1",
      answer:
        "Two clauses under two instruments on November 8. One on November 9, after MOFCOM No. 72 of 2025 suspended item 2 of No. 46 of 2024. The 2023 export licensing clause stayed in force on both dates.",
    },
    {
      question: "How many export restrictions first took effect between January 1, 2025, and November 12, 2026?",
      figure: "8",
      answer:
        "Eight clauses under four instruments, each supported by explicit status evidence from an official primary source. Suspensions, continuations, and resumptions are status changes to existing clauses and leave the count at eight.",
    },
    {
      question: "What happens to the suspended graphite anode licensing after January 10, 2027?",
      figure: "Jan 10, 2027",
      answer:
        "Announcement No. 58 of 2026 continues the suspension through that date. After it, the records leave the status unresolved until a dated source says otherwise.",
    },
  ],
} as const;

/**
 * The two offers compared in the licensing section. Each line names something that exists today: the public
 * snapshot ships status histories, versioned JSON with checksums, and a data dictionary (SNAPSHOT_CONTENTS), so
 * the public list says so rather than leaving them to read as licensed-only. The commercial list is the
 * founder-approved wording of 6 December 2026; expanded coverage and integration support are each agreed in writing.
 */
const PUBLIC_OFFER = [
  "Selected regulatory records",
  "Published dataset snapshot, with status histories and a data dictionary",
  "Source citations and methodology",
  "Reuse under applicable dataset licences",
] as const;

/** The public-offer line that links to /data, where the applicable terms are set out. */
const PUBLIC_TERMS_LINE: (typeof PUBLIC_OFFER)[number] = "Reuse under applicable dataset licences";

const COMMERCIAL_OFFER = [
  "Source-linked regulatory intelligence",
  "Clause-level legal status histories",
  "Versioned, machine-readable datasets",
  "Documented data structures and relationships",
  "Release manifests and integrity verification",
  // Founder-approved (PR #316) as individually scoped offerings, subject to feasibility, capacity, and a written
  // agreement. They are not unconditional coverage commitments or service guarantees; keep "by agreement".
  "Expanded regulatory coverage by agreement",
  "Dataset integration support by agreement",
] as const;

const SNAPSHOT_CONTENTS = [
  "Four JSON datasets joined on record IDs: control clauses, policy actions, status history, and cited sources",
  "A manifest with a SHA-256 checksum and a row count for each dataset",
  "A README with the data dictionary and the joins between datasets",
  "A worked Python import example that uses only the standard library and verifies checksums, keys, and joins before printing results",
] as const;

/** The record laid out under the cover. It is read from the pinned release by id and withheld if absent. */
const SPECIMEN_ID = "ctl-cn-us-2024-graphite-end-use-review";

type ReleaseClause = {
  id: string;
  eventId: string;
  issuer: string;
  measureType: keyof typeof controlMeasureTypeLabels;
  clause: string;
  targetJurisdictions: string[];
  materialIds: string[];
  productScopeAsStated: string | null;
  notes: string | null;
  evidence: { sourceId: string; locator: string | null }[];
};
type ReleaseStatus = {
  measureId: string;
  sequence: number;
  status: keyof typeof controlStatusLabels;
  date: string | null;
  sourceId: string;
  until: string | null;
  note: string | null;
};
type ReleaseEvent = { id: string; documentLabel: string; titleOriginal: string | null; issuingBody: string };
type ReleaseSource = { id: string; url: string; title: string; publisher: string; datePublished: string | null };

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

export default function IntelligencePage() {
  const summary = getDatasetSummary();
  // Every Controls figure comes from the pinned release the download serves, so the page states what the ZIP
  // contains even after the live record moves on.
  const { manifest, files, zipSha256 } = buildPublishedControlsSnapshotBundle();
  const rows = (name: string) => manifest.datasets[name].rows;
  const asOf = formatDateLongUS(manifest.asOf);
  const read = <T,>(name: string) => JSON.parse(files.find((file) => file.name === name)?.content ?? "[]") as T[];

  // Clauses in the release by issuing jurisdiction, largest first, and the in-scope jurisdictions with none.
  const releaseClauses = read<ReleaseClause>("control-clauses.json");
  const byIssuer = new Map<string, number>();
  for (const clause of releaseClauses) byIssuer.set(clause.issuer, (byIssuer.get(clause.issuer) ?? 0) + 1);
  const issuers = [...byIssuer.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const label = (code: string) => jurisdictionLabels[code as keyof typeof jurisdictionLabels] ?? code;
  const noClauses = getAllJurisdictions().map((j) => j.id).filter((id) => !byIssuer.has(id));

  // One clause from the release, with the action it sits under, its dated statuses and the sources cited.
  const specimen = releaseClauses.find((clause) => clause.id === SPECIMEN_ID);
  const specimenEvent = specimen
    ? read<ReleaseEvent>("policy-events.json").find((event) => event.id === specimen.eventId)
    : undefined;
  const specimenHistory = read<ReleaseStatus>("control-status-history.json")
    .filter((entry) => entry.measureId === SPECIMEN_ID)
    .sort((a, b) => a.sequence - b.sequence);
  const releaseSources = new Map(read<ReleaseSource>("sources.json").map((source) => [source.id, source]));
  const specimenSources = specimen
    ? [...new Set(specimen.evidence.map((e) => e.sourceId))]
        .map((id) => releaseSources.get(id))
        .filter((source): source is ReleaseSource => Boolean(source))
    : [];
  const locator = (sourceId: string) => specimen?.evidence.find((e) => e.sourceId === sourceId)?.locator ?? null;

  const figures = [
    ["Control clauses", rows("control-clauses.json")],
    ["Policy actions", rows("policy-events.json")],
    ["Status entries", rows("control-status-history.json")],
    ["Cited sources", rows("sources.json")],
  ] as const;

  /** Each row: the framework layer, the record kept for it, and what the record holds. */
  const records = [
    {
      layer: "Policy",
      href: "/events",
      name: "Policy actions",
      count: summary.events,
      note: "Laws, regulations, funding decisions, and official statements.",
    },
    {
      layer: "Capital",
      href: "/capital",
      name: "Financing",
      count: summary.financialCommitments,
      note: "Financial commitments, with their programs and organizations.",
    },
    {
      layer: "Industrial execution",
      href: "/projects",
      name: "Industrial projects",
      count: summary.projects,
      note: "Projects, with reported milestones and linked financing.",
    },
  ] as const;

  const showWorkedExamples = WORKED_EXAMPLES.release === manifest.asOf;

  return (
    <div data-flush-footer>
      <section aria-labelledby="cover-heading" className="on-seam slate-cover">
        <Container width="wide" className="slate-cover-inner">
          <InlayWindow className="slate-cover-window" focus="22% 50%" wideBelow="1023px" priority />
          <div className="settle min-w-0">
            <p className="sheet-kicker">Intelligence</p>
            <h1 id="cover-heading" className="sheet-title" data-length="long">
              Which export controls were in force on the day a shipment left port?
            </h1>
            <p className="standfirst">
              Stratellar provides structured intelligence on the regulatory developments shaping strategic materials
              supply chains, enabling institutions to incorporate source-linked evidence into their own research, risk
              models, and commercial products.
            </p>
            <div className="sheet-actions">
              <a href={DOWNLOAD_HREF} className="research-button">Download the public snapshot</a>
              <a href="#licensing" className="research-button-secondary">Compare public and licensed use</a>
            </div>
          </div>
          <div className="min-w-0">
            <dl className="fig-row seam-rule slate-cover-figs">
              {figures.map(([term, value]) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd className="fig-md">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="slate-cover-foot seam-quiet">
              <p>In the public snapshot. Legal status through {asOf}.</p>
            </div>
          </div>
        </Container>
      </section>

      {specimen && specimenEvent && specimenHistory.length > 0 ? (
        <section aria-labelledby="specimen-heading" className="bg-background">
          <Container width="wide" className="sec">
            <div className="sec-head">
              <h2 id="specimen-heading">One clause, as the snapshot records it</h2>
              <p>Legal status through {asOf}</p>
            </div>
            <article className="specimen">
              <header className="specimen-head">
                <span className="mono-id">{specimen.id}</span>
                <span>
                  {controlMeasureTypeLabels[specimen.measureType]}, {label(specimen.issuer)}
                </span>
              </header>
              <div className="specimen-body sec-split">
                <div className="min-w-0">
                  <h3 className="specimen-title">{specimenEvent.documentLabel}</h3>
                  {specimenEvent.titleOriginal ? (
                    <p className="specimen-original" lang="zh">{specimenEvent.titleOriginal}</p>
                  ) : null}
                  <dl className="ledger mt-6">
                    <div>
                      <dt>Issued by</dt>
                      <dd>{specimenEvent.issuingBody}</dd>
                    </div>
                    <div>
                      <dt>Clause</dt>
                      <dd>{specimen.clause}</dd>
                    </div>
                    <div>
                      <dt>Destination</dt>
                      <dd>{specimen.targetJurisdictions.map((code) => regionNames.of(code) ?? code).join(", ")}</dd>
                    </div>
                    <div>
                      <dt>Material</dt>
                      <dd>{getMaterialsByIds(specimen.materialIds).map((m) => m.nameEn).join(", ")}</dd>
                    </div>
                    {specimen.productScopeAsStated ? (
                      <div>
                        <dt>Scope as stated</dt>
                        <dd lang="zh">{specimen.productScopeAsStated}</dd>
                      </div>
                    ) : null}
                    {specimen.notes ? (
                      <div>
                        <dt>Note</dt>
                        <dd>{specimen.notes}</dd>
                      </div>
                    ) : null}
                    <div>
                      <dt>Sources</dt>
                      <dd>
                        {specimenSources.map((source) => (
                          <a key={source.id} href={source.url} className="link-quiet block text-accent" lang="zh">
                            {source.title}
                            {locator(source.id) ? <span lang="en" className="text-muted">, {locator(source.id)}</span> : null}
                          </a>
                        ))}
                      </dd>
                    </div>
                  </dl>
                </div>
                <div className="min-w-0">
                  <h3 className="foot-label mb-4">Status history</h3>
                  <ol className="status-rail">
                    {specimenHistory.map((entry, i) => (
                      <li key={entry.sequence} data-current={i === specimenHistory.length - 1 ? "" : undefined}>
                        {entry.date ? <time dateTime={entry.date}>{formatDateLongUS(entry.date)}</time> : null}
                        <strong>
                          {controlStatusLabels[entry.status]}
                          {entry.until ? ` until ${formatDateLongUS(entry.until)}` : ""}
                        </strong>
                        {entry.note ? <span lang="zh">{entry.note}</span> : null}
                        <span className="mono-id">{entry.sourceId}</span>
                      </li>
                    ))}
                  </ol>
                  <p className="sec-note mt-6">
                    This is the row in the release of {asOf}. The live record may carry later entries.
                  </p>
                  <Link href={`/controls/${specimen.id}`} className="onward">
                    Open the live record <ArrowUpRight className="home-arrow" />
                  </Link>
                </div>
              </div>
            </article>
          </Container>
        </section>
      ) : null}

      {showWorkedExamples ? (
        <section aria-labelledby="questions-heading" className="bg-background">
          <Container width="wide" className="sec">
            <div className="sec-head">
              <h2 id="questions-heading">Three questions the dataset answers</h2>
              <p>Worked examples from the snapshot&rsquo;s README, legal status through {asOf}.</p>
            </div>
            <div className="strip-photo mb-10 sm:mb-14">
              <FirmPlate photo="bayport-terminal" frame="aspect-auto" sizes="(min-width: 80rem) 76rem, 100vw" />
            </div>
            <ol className="rows">
              {WORKED_EXAMPLES.items.map((item) => (
                <li key={item.figure}>
                  <h3 className="row-question">{item.question}</h3>
                  <div className="min-w-0">
                    <p className="fig-md text-accent">{item.figure}</p>
                    <p className="sec-body mt-4">{item.answer}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="sec-note mt-8">
              A match covers the items a clause specifies. Whether a particular shipment is caught still depends
              on the product and conditions in the source document, which every record links to.
            </p>
          </Container>
        </section>
      ) : null}

      <section id="controls" aria-labelledby="controls-heading" className="scroll-mt-24 bg-card">
        <Container width="wide" className="sec">
          <div className="sec-head">
            <h2 id="controls-heading">What is in the snapshot</h2>
            <p>Legal status as of {asOf}</p>
          </div>
          <p className="sec-lede" data-measure="wide">
            Every clause, policy event, status entry, and cited source in one versioned download. A team can
            verify that the files it received are the files that were published.
          </p>

          <div className="mt-14 overflow-hidden">
            <table className="file-table">
              <caption>
                Dataset version <span className="mono-id">{manifest.datasetVersion}</span>. SHA-256 of the ZIP:{" "}
                <span className="mono-id">{zipSha256}</span>
              </caption>
              <thead>
                <tr>
                  <th scope="col">File</th>
                  <th scope="col" className="num">Rows</th>
                  <th scope="col">SHA-256</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(manifest.datasets).map(([name, entry]) => (
                  <tr key={name}>
                    <td className="mono-id">{name}</td>
                    <td className="num">{entry.rows}</td>
                    <td className="hash mono-id">{entry.sha256}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="sec-split mt-14">
            <div className="min-w-0">
              <h3 className="foot-label">Contents</h3>
              <ul className="mt-3 border-t border-border-strong font-display text-base leading-7 text-foreground">
                {SNAPSHOT_CONTENTS.map((line) => (
                  <li key={line} className="border-b border-border py-3">{line}</li>
                ))}
              </ul>
            </div>
            <div className="min-w-0">
              <h3 className="foot-label">Coverage</h3>
              <p className="tnum mt-3 border-t border-border-strong pt-3 font-display text-base leading-7 text-foreground">
                Clauses by issuer: {issuers.map(([code, n]) => `${label(code)} ${n}`).join(", ")}.
                {noClauses.length > 0 ? ` None is recorded for ${noClauses.map(label).join(", ")}.` : null}
              </p>
              <p className="mt-3 font-display text-base leading-7 text-foreground">
                Coverage is selective. A missing row cannot establish that a material or destination is
                unrestricted. Instruments issued after {asOf} are outside this snapshot.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-3">
            <a href={DOWNLOAD_HREF} className="research-button">Download the public snapshot</a>
            <Link href="/controls" className="research-button-secondary">Open Controls</Link>
          </div>
          <p className="onward-row mt-4">
            <Link href="/intelligence/explorer" className="onward">Intelligence Atlas <ArrowUpRight className="home-arrow" /></Link>
            <Link href="/data" className="onward">Data and API <ArrowUpRight className="home-arrow" /></Link>
            <Link href="/coverage" className="onward">Coverage <ArrowUpRight className="home-arrow" /></Link>
            <Link href="/methodology" className="onward">Methodology <ArrowUpRight className="home-arrow" /></Link>
          </p>
        </Container>
      </section>

      <section id="licensing" aria-labelledby="licensing-heading" className="scroll-mt-24 bg-background">
        <Container width="wide" className="sec">
          <div className="sec-head">
            <h2 id="licensing-heading">Stratellar Controls</h2>
          </div>
          <div className="sec-split">
            <p className="sec-lede">
              Regulatory intelligence, built for integration.
            </p>
            <div className="sec-body">
              <p>
                Stratellar&rsquo;s Controls dataset connects clause-level regulatory provisions with their underlying
                sources, affected materials, and dated legal status. Its documented, machine-readable structure
                reduces the cost of independently reconstructing and maintaining regulatory evidence.
              </p>
              <p>
                Commercial arrangements support direct dataset delivery, individually scoped coverage, and
                institutional integration.
              </p>
            </div>
          </div>

          <div className="mt-12 grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-stretch">
            <section
              aria-labelledby="offer-public-heading"
              className="flex min-w-0 flex-col border border-border-strong bg-card p-6 sm:p-8 lg:border-r-0"
            >
              <p className="kicker">Open access</p>
              <h3 id="offer-public-heading" className="row-title mt-2">Public Controls</h3>
              <ul className="m-0 mt-6 list-none border-t border-border-strong p-0 font-display text-base leading-6 text-foreground">
                {PUBLIC_OFFER.map((line) => (
                  <li key={line} className="border-b border-border py-3">
                    {line === PUBLIC_TERMS_LINE ? <Link href="/data" className="link-quiet">{line}</Link> : line}
                  </li>
                ))}
              </ul>
              <p className="mt-auto pt-8">
                <Link href="/data" className="research-button-secondary">Explore public data</Link>
              </p>
            </section>

            <section
              aria-labelledby="offer-commercial-heading"
              className="on-seam flex min-w-0 flex-col p-6 sm:p-10"
            >
              <p className="kicker">Commercial licensing</p>
              <h3 id="offer-commercial-heading" className="row-title mt-2">Commercial Controls</h3>
              <ul className="seam-rule m-0 mt-6 list-none p-0 font-display text-base leading-6">
                {COMMERCIAL_OFFER.map((line) => (
                  <li
                    key={line}
                    className="border-b border-[color-mix(in_oklab,var(--malachite-light)_32%,var(--seam))] py-3"
                  >
                    {line}
                  </li>
                ))}
              </ul>
              <InquiryLink kind="licence" label="Discuss licensing" primary tone="seam" className="mt-auto pt-8" />
            </section>
          </div>

          <div className="mt-10 max-w-[44rem] font-display">
            <p className="text-base leading-7 text-foreground">
              Commercial arrangements are individually scoped according to each institution&rsquo;s coverage,
              delivery, and integration requirements. Previously granted licence rights remain unaffected.
            </p>
            <p className="mt-4 text-sm leading-6 text-muted">
              A commercial license is a written agreement with Stratellar LLC. Designated Stratellar datasets are
              available under{" "}
              <a href="https://creativecommons.org/licenses/by/4.0/" className="link-quiet text-foreground">CC BY 4.0</a>{" "}
              to the extent of Stratellar&rsquo;s applicable rights. CC BY 4.0 requires attribution, a link to the
              license, and a note of any changes.
            </p>
            <p className="mt-3 text-sm leading-6 text-muted">
              The historical Controls snapshot remains available as originally issued. Its manifest predates
              dataset-specific licence statements. Previously granted licence rights remain unaffected. See{" "}
              <Link href="/data" className="link-quiet text-foreground">Data and API</Link> for applicable terms.
            </p>
            <p className="mt-3 text-sm leading-6 text-muted">
              Stratellar&rsquo;s CC BY 4.0 licence applies to the rights Stratellar holds in the designated material,
              including its original contributions to compilations, analysis, and translations. Third-party material
              remains subject to any applicable rights and source-specific terms. Previously granted licences,
              public-domain status, and applicable legal exceptions remain unaffected.
            </p>
            <p className="mt-3 text-sm leading-6 text-muted">
              Price series on the{" "}
              <Link href="/markets" className="link-quiet text-foreground">Market Monitor</Link> are republished
              from the World Bank, the IMF, and USGS under each publisher&rsquo;s terms and are outside any
              Stratellar license. Quoted source text and photographs keep their own rights.
            </p>
          </div>
        </Container>
      </section>

      <section aria-labelledby="commercial-work-label" className="bg-background">
        <Container width="wide" className="sec">
          <div className="sec-head">
            <h2 id="commercial-work-label">Selected work</h2>
            <p>Commercial data licensing</p>
          </div>
          <div className="sec-split">
            <h3 id="commercial-work-heading" className="sec-lede">Export-control intelligence for Interzona.ai</h3>
            <div className="min-w-0">
              <p className="sec-body">
                Stratellar supplied a versioned dataset of control clauses, policy events, historical legal statuses, and source metadata for use in a commercial research platform.
              </p>
              <Link href="/work/interzona" className="onward mt-3">
                Read the commercial case study <ArrowUpRight className="home-arrow" />
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <section id="records" aria-labelledby="records-heading" className="scroll-mt-24 bg-card">
        <SeamSlot bed="fault" />
        <Container width="wide" className="pb-[clamp(3rem,6vw,5.5rem)]">
          <dl className="fig-hang">
            {records.map((r) => (
              <div key={r.href}>
                <dt>
                  <Link href={r.href} className="block text-foreground hover:text-accent">
                    <span className="fig block">{r.count}</span>
                    <span className="mt-2 block font-display font-medium">{r.name}</span>
                  </Link>
                  <span className="mt-1 block font-display text-[0.9375rem] leading-6 text-muted">{r.note}</span>
                </dt>
                <dd className="foot-label">{r.layer}</dd>
              </div>
            ))}
          </dl>
          <div className="sec-head mt-12" style={{ marginBottom: 0 }}>
            <h2 id="records-heading">Also in the public record</h2>
            <Link href="/explore" className="onward">Explore all records <ArrowUpRight className="home-arrow" /></Link>
          </div>
          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <p className="onward-row">
              <Link href="/intelligence/explorer" className="onward">Intelligence Atlas <ArrowUpRight className="home-arrow" /></Link>
              <Link href="/coverage" className="onward">Coverage <ArrowUpRight className="home-arrow" /></Link>
              <Link href="/methodology" className="onward">Methodology <ArrowUpRight className="home-arrow" /></Link>
              <Link href="/data" className="onward">Data and API <ArrowUpRight className="home-arrow" /></Link>
            </p>
          </div>
        </Container>
      </section>

      <CallBand
        id="license-inquiry"
        kicker="Licensing"
        title="Ask about a license"
        body="Send one email naming the dataset, the product or service it would go into, and how your users would see it."
        kind="licence"
        label="Request license terms"
        above="card"
      />
    </div>
  );
}
