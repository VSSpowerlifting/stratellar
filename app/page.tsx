import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "@/components/home/arrow";
import { MarkerBed, type Capability } from "@/components/home/marker-bed";
import { InlayWindow } from "@/components/firm/material";
import { getDatasetSummary } from "@/lib/data";
import { formatDateLongUS } from "@/lib/format";
import { site } from "@/lib/site";
import { datasetJsonLd, jsonLdScript, websiteJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = {
  // `absolute`: the root layout's title template does not reach the page of its own segment.
  title: { absolute: `${site.name}: ${site.descriptor}` },
  description:
    "Stratellar documents export controls, public financing, and industrial projects in strategic materials, with licensed data, published studies, and commissioned research.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: site.url,
    siteName: site.name,
    title: `${site.name}: ${site.descriptor}`,
    description: "Independent intelligence, research, and advisory across global strategic-material supply chains.",
  },
};

const services: Capability[] = [
  { name: "Intelligence", href: "/intelligence#licensing", description: "Source-linked data on policy, capital, and industrial development.", action: "Records and licensing" },
  { name: "Research", href: "/research", description: "Independent analysis of markets, policy, and project economics.", action: "Published studies" },
  { name: "Advisory", href: "/advisory", description: "Commissioned research and financial analysis for organizations evaluating markets, industrial investments, and the commercial implications of strategic materials policy.", action: "Explore commissioned research" },
];

const studies = [
  {
    title: "How MP Materials is financing America’s rare-earth magnet ambitions",
    href: "/research/mp-materials-10x-financing",
    date: "2026-12-01",
    category: "Strategy & Finance",
  },
  {
    title: "Preparing a second source of EV magnets: Narva and Sumter",
    href: "/research/second-source-traction-magnets",
    date: "2026-11-30",
    category: "Strategy & Finance",
  },
  {
    title: "China Extends the Suspension of Six Export-Control Announcements Through January 10, 2027",
    href: "/research/china-export-control-suspension-extension",
    date: "2026-11-09",
    category: "Policy Research",
  },
];

export default function Home() {
  const [lead, ...others] = studies;
  const summary = getDatasetSummary();
  const record = [
    { label: "Policy actions", href: "/events", count: summary.events },
    { label: "Financial commitments", href: "/capital", count: summary.financialCommitments },
    { label: "Industrial projects", href: "/projects", count: summary.projects },
  ];

  return (
    <div className="bed-home" data-flush-footer>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(datasetJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(websiteJsonLd()) }} />
      <MarkerBed capabilities={services} />

      <section className="bed-desk" aria-labelledby="latest-heading">
        <div className="bed-section-head">
          <h2 id="latest-heading">Independent research</h2>
          <Link href="/research" className="bed-more">All research <ArrowUpRight /></Link>
        </div>
        <ul className="bed-studies">
          {[lead, ...others].map((study) => (
            <li key={study.href}>
              <p className="bed-meta"><time dateTime={study.date}>{formatDateLongUS(study.date)}</time><span>{study.category}</span></p>
              <h3><Link href={study.href}>{study.title}</Link></h3>
            </li>
          ))}
        </ul>
      </section>

      <section className="bed-record on-seam slate-step" aria-labelledby="record-heading">
        <div className="bed-record-body">
          <div className="bed-section-head">
            <h2 id="record-heading">The record</h2>
            <Link href="/explore" className="bed-more">Explore the records <ArrowUpRight /></Link>
          </div>
          <div className="bed-record-list">
            {record.map(({ label, href, count }) => (
              <Link key={href} href={href} prefetch={false}>
                <span className="bed-count">{count}</span>
                <span className="bed-count-label">{label}</span>
              </Link>
            ))}
          </div>
          <div className="bed-atlas">
            <Link href="/intelligence/explorer" className="bed-atlas-shot" prefetch={false} aria-hidden tabIndex={-1}>
              <Image src="/home/atlas-capture.jpg" alt="" width={768} height={480} sizes="(max-width: 960px) 100vw, 34vw" />
            </Link>
            <div className="bed-atlas-text">
              <h3>Intelligence Atlas</h3>
              <p>Explore the connections between government policy, capital investment, and industrial development across strategic materials supply chains.</p>
              <Link href="/intelligence/explorer" className="bed-more" prefetch={false}>Explore the Atlas →</Link>
            </div>
          </div>
          <div className="bed-record-foot">
            <p className="bed-note">Source-linked records, revised <time dateTime={site.revisedOn}>{formatDateLongUS(site.revisedOn)}</time>.</p>
          </div>
        </div>
        <InlayWindow className="bed-record-window" wideBelow="760px" />
      </section>

      <section className="bed-work" aria-labelledby="work-heading">
        <div className="bed-section-head">
          <h2 id="work-heading">Selected work</h2>
          <Link href="/work" className="bed-more" aria-label="View all selected work">View all <ArrowUpRight /></Link>
        </div>
        <article className="bed-case">
          <div>
            <p className="bed-meta"><span>Commercial data licensing</span></p>
            <h3><Link href="/work/interzona">Export-control intelligence for Interzona.ai</Link></h3>
            <p className="bed-case-text">In November 2026, Interzona.ai licensed Stratellar’s Controls dataset for use in its research platform.</p>
          </div>
          <div>
            <dl className="bed-delivery">
              <div><dt>Control clauses</dt><dd>53</dd></div>
              <div><dt>Historical status entries</dt><dd>119</dd></div>
            </dl>
            <p className="bed-note">Coverage of the licensed dataset, as of <time dateTime="2026-11-12">12 November 2026</time>.</p>
          </div>
        </article>
      </section>
    </div>
  );
}
