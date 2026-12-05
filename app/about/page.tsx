import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { CallBand } from "@/components/firm/call-band";
import { FirmPlate } from "@/components/firm/firm-plate";
import { BedStrip } from "@/components/firm/bed-strip";
import { ArrowUpRight } from "@/components/home/arrow";
import { FirmHead } from "@/components/firm/firm-head";
import { getAllSources } from "@/lib/data";
import { formatDateLongUS } from "@/lib/format";
import { site } from "@/lib/site";
import { jsonLdScript, organizationJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "About",
  description:
    "Stratellar LLC is an independent strategic-materials intelligence and advisory firm. Explore its research, evidence standards, commercial work, and leadership.",
  alternates: { canonical: "/about" },
};

/** The three capabilities, in the order the header lists them. */
const capabilities = [
  {
    href: "/intelligence",
    label: "Intelligence",
    note: "Source-linked records of control clauses, policy actions, financial commitments, and industrial projects. Free to use under CC BY 4.0; Controls is also available under a commercial license.",
  },
  { href: "/research", label: "Research", note: "Published studies, free to read, each with its sources and method." },
  { href: "/advisory", label: "Advisory", note: "Selectively commissioned research and advisory engagements, scoped to one decision." },
] as const;

/** The four questions every record and study follows. */
const framework = [
  { step: "Policy", line: "What a government has decided, in what legal form, and whether it is in force." },
  { step: "Capital", line: "What money is committed, by whom, on what terms, and at what status." },
  { step: "Industrial execution", line: "What is financed, permitted, built, and operating." },
  { step: "Commercial outcomes", line: "What changed for supply, cost, and access, with anticipated implications kept apart from observed results." },
] as const;

/** Where the evidence behind the research is kept. Each entry is an existing page at its existing URL. */
const evidence = [
  { href: "/methodology", label: "Methodology", note: "Definitions, counting rules, and what each status means." },
  { href: "/sources", label: "Sources", note: "The register of official documents, filings, and disclosures." },
  { href: "/coverage", label: "Coverage", note: "What the records include and where they stop." },
  { href: "/data", label: "Data and API", note: "Downloads in JSON and CSV, with the public endpoints." },
] as const;

export default function AboutPage() {
  const sourceCount = getAllSources().length;

  return (
    <div data-flush-footer>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationJsonLd()) }} />

      <FirmHead
        kicker="About"
        title="An independent firm for strategic-materials decisions."
        standfirst={`${site.legalName} examines how policy and capital shape strategic-material supply chains and the commercial decisions surrounding them.`}
        bed={<BedStrip bed="seam" still priority />}
        bedBleed
        aside={
          <dl className="ledger">
            <div>
              <dt>Company</dt>
              <dd>{site.legalName}</dd>
            </div>
            <div>
              <dt>Founded</dt>
              <dd className="tnum">2026</dd>
            </div>
            <div>
              <dt>Specialism</dt>
              <dd>{site.descriptor}</dd>
            </div>
          </dl>
        }
      />

      <section aria-labelledby="firm-heading" className="bg-background">
        <Container width="wide" className="sec">
          <div className="sec-head"><h2 id="firm-heading">The firm</h2></div>
          <div className="sec-body">
            <p>
              Export controls, public financing, and industrial projects now decide who can buy, process, and
              sell rare earths, tungsten, antimony, gallium, and copper. The facts sit in ministry
              announcements, loan agreements, securities filings, and company disclosures, published in
              different languages and on different dates.
            </p>
            <p>
              Stratellar reads those documents and connects them. Each record names the instrument, its legal
              status, its terms, and the source it came from. The firm publishes that work in three forms.
            </p>
          </div>
          <ul className="m-0 mt-12 grid list-none gap-x-10 border-t border-border-strong p-0 md:grid-cols-3">
            {capabilities.map((c) => (
              <li key={c.href} className="border-b border-border md:border-b-0">
                <Link href={c.href} className="group block min-h-11 py-5">
                  <span className="row-title block text-foreground group-hover:text-accent">{c.label}</span>
                  <span className="mt-3 block font-display text-[0.9375rem] leading-6 text-muted">{c.note}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="framework-heading" className="on-seam slate-step" data-step="left">
        <Container width="wide" className="pb-14 pt-[calc(var(--throw)+3.5rem)] sm:pb-24 sm:pt-[calc(var(--throw)+6rem)]">
          <p className="kicker">Every record and study follows the same four questions.</p>
          <h2 id="framework-heading" className="call-title" style={{ maxWidth: "22ch" }}>Policy, capital, industrial execution, commercial outcomes</h2>
          <ol className="m-0 mt-10 grid list-none gap-x-10 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {framework.map((f, i) => (
              <li key={f.step} className="seam-rule py-5">
                <p className="kicker tnum">{i + 1}</p>
                <h3 className="mt-2 font-display text-2xl font-normal leading-tight">{f.step}</h3>
                <p className="seam-quiet mt-2 font-display text-base leading-7">{f.line}</p>
              </li>
            ))}
          </ol>
          <p className="seam-rule seam-quiet mt-6 max-w-2xl pt-4 font-display text-[0.9375rem] leading-6">
            Anticipated commercial implications are labeled as analysis. Observed outcomes are recorded only
            when a source reports them.
          </p>
        </Container>
      </section>

      <section aria-labelledby="independence-heading" className="bg-card">
        <Container width="wide" className="grid gap-10 py-14 sm:py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-[clamp(2rem,6vw,6rem)]">
          <p className="m-0">
            <span className="fig block">{sourceCount}</span>
            <span className="mt-3 block max-w-[16rem] font-display text-sm leading-6 text-muted">
              sources in the{" "}
              <Link href="/sources" className="link-quiet text-foreground">public register</Link>
            </span>
          </p>
          <div className="min-w-0">
            <h2 id="independence-heading" className="sec-lede">Research independence and governance</h2>
            <div className="sec-body mt-6">
              <p>
                Stratellar retains editorial control over its public records and research. Licensing and advisory
                clients have no approval rights over public coverage, classifications, corrections, or conclusions.
              </p>
              <p className="text-muted">
                The public record and the published studies carry their sources, method, and coverage limits.
                Government and company disclosures are attributed to their publishers,
                and reported progress is kept apart from independently verified outcomes.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="evidence-heading" className="bg-background">
        <Container width="wide" className="sec">
          <div className="sec-head"><h2 id="evidence-heading">Evidence</h2></div>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16">
            <div className="min-w-0">
              <ul className="m-0 grid list-none gap-x-10 border-t border-border-strong p-0 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {evidence.map((e) => (
                  <li key={e.href} className="border-b border-border">
                    <Link href={e.href} className="group block min-h-11 py-5">
                      <span className="block font-display text-2xl leading-tight text-foreground group-hover:text-accent">{e.label}</span>
                      <span className="mt-1 block font-display text-[0.9375rem] leading-6 text-muted">{e.note}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-4 font-display text-sm text-faint">
                Last revised <time dateTime={site.revisedOn}>{formatDateLongUS(site.revisedOn)}</time>.
              </p>
            </div>
            <FirmPlate
              photo="usgs-rock-core"
              frame="aspect-[16/9] sm:aspect-[21/9] lg:aspect-[4/3]"
              sizes="(min-width: 80rem) 30rem, (min-width: 64rem) 40vw, 100vw"
              limits
            />
          </div>
        </Container>
      </section>

      <section aria-labelledby="experience-heading" className="bg-card">
        <Container width="wide" className="sec">
          <div className="sec-head">
            <h2 id="experience-heading">Selected work</h2>
            <Link href="/work" className="onward">Explore selected work <ArrowUpRight className="home-arrow" /></Link>
          </div>
          <p className="sec-body">
            Stratellar has supplied structured export-control intelligence under a commercial data license with Interzona.ai. Our independent studies demonstrate related financial and industrial analysis methods.
          </p>
        </Container>
      </section>
      <section aria-labelledby="leadership-heading" className="bg-background">
        <Container width="wide" className="sec">
          <div className="sec-head"><h2 id="leadership-heading">Leadership</h2></div>
          <h3 className="sec-lede">{site.founder}</h3>
          <p className="mt-3 font-display text-base italic text-muted">Founder &amp; Chief Executive Officer</p>
        </Container>
      </section>
      <CallBand
        id="contact-heading"
        kicker="Contact"
        title="Contact Stratellar"
        body="For data licensing, commissioned research, advisory briefs, research questions, or corrections."
        kind="advisory"
        label="Email Stratellar"
      >
        <Link href="/contact" className="link-quiet inline-flex min-h-11 items-center">All contact routes</Link>
      </CallBand>
    </div>
  );
}
