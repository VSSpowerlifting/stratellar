import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "@/components/home/arrow";
import { RotatingHeroWord } from "@/components/home/rotating-hero-word";
import { formatDateLongUS } from "@/lib/format";
import { site } from "@/lib/site";
import { datasetJsonLd, jsonLdScript, websiteJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = {
  // `absolute`: the root layout's title template does not reach the page of its own segment.
  title: { absolute: `${site.name}: ${site.descriptor}` },
  description:
    "Stratellar documents export controls, public financing, and industrial projects in strategic materials, with licensed data, published research, and scoped advisory work.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: site.url,
    siteName: site.name,
    title: `${site.name}: ${site.descriptor}`,
    description: "Independent intelligence, research, and advisory across global strategic-material supply chains.",
  },
};

const services = [
  { name: "Intelligence", href: "/intelligence#licensing", description: "Source-linked data on policy, capital, and industrial development.", action: "Records and licensing" },
  { name: "Research", href: "/research", description: "Independent analysis of markets, policy, and project economics.", action: "Published studies" },
  { name: "Advisory", href: "/advisory", description: "A sourced answer on regulatory exposure, project finance, a competitor, or a supply disruption, scoped to your decision.", action: "Scoped work" },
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
  return (
    <div className="seam-home" data-flush-footer>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(datasetJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(websiteJsonLd()) }} />
      <section className="seam-masthead" aria-labelledby="home-heading">
        <picture className="seam-image">
          <source media="(max-width: 640px)" srcSet="/home/seam-portrait.webp" />
          <Image src="/home/seam-wide.webp" width={1920} height={1080} unoptimized fetchPriority="high" loading="eager" alt="" />
        </picture>
        <div>
          <p className="seam-descriptor">{site.descriptor}</p>
          <h1 id="home-heading" className="seam-headline" aria-label="Intelligence for the world’s strategic materials.">
            <span data-title-first><RotatingHeroWord /></span>{" "}
            <span data-title-join>for the world’s</span>{" "}
            <span data-title-end>strategic materials.</span>
          </h1>
        </div>
        <div className="seam-frame-foot">
          <p className="seam-credit"><cite>Throw</cite>, Film 002. Stratellar Studio. Illustrative CGI.</p>
          <p className="seam-lede">
            Independent <strong>intelligence</strong>, <strong>research</strong>, and <strong>advisory</strong> across critical minerals and strategic materials supply chains.
          </p>
        </div>
      </section>
      <nav id="capabilities" aria-label="Stratellar capabilities" className="seam-services">
        <ul>
          {services.map(({ name, description, action, href }) => (
            <li key={name}>
              <Link href={href} prefetch={false}>
                <span className="seam-service-title">{name}<ArrowUpRight /></span>
                <p>{description}</p>
                <span className="seam-action">{action}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <section className="seam-work" aria-labelledby="latest-heading">
        <div className="seam-section-head">
          <h2 id="latest-heading">Selected work</h2>
          <Link href="/work" className="seam-index-link" aria-label="View all selected work">View all <ArrowUpRight /></Link>
        </div>
        <div className="seam-work-grid">
          <article className="seam-commercial">
            <div className="seam-meta"><span>Commercial data licensing</span></div>
            <h3>Export-control intelligence for Interzona.ai</h3>
            <p>In November 2026, Interzona.ai licensed Stratellar’s Controls dataset for use in its research platform.</p>
            <dl className="seam-delivery">
              <div><dt>Control clauses</dt><dd>53</dd></div>
              <div><dt>Historical status entries</dt><dd>119</dd></div>
            </dl>
            <p className="seam-cutoff">Coverage of the licensed dataset, as of <time dateTime="2026-11-12">12 November 2026</time>.</p>
            <Link href="/work/interzona" className="seam-index-link">Read the case study <ArrowUpRight /></Link>
          </article>
          <div className="seam-research">
            <h3>Independent research</h3>
            <ul>
              {studies.map((study) => (
                <li key={study.href}>
                  <div className="seam-meta"><time dateTime={study.date}>{formatDateLongUS(study.date)}</time><span>{study.category}</span></div>
                  <h4><Link href={study.href}>{study.title}</Link></h4>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
