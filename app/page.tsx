import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { Container } from "@/components/ui/container";
import { getAllMaterials, getDatasetSummary } from "@/lib/data";
import { CapitalFlowExhibit } from "@/components/exhibits/capital-flow";
import { AntimonyCard, EvidenceCard, Figure, HemerdonCard, RecordFields, StatusValue } from "@/components/editorial/evidence-card";
import { ArrowUpRight } from "@/components/home/arrow";
import { CapabilityTriptych } from "@/components/home/capability-triptych";
import { HomeGround } from "@/components/home/home-ground";
import { HomeMotionToggle } from "@/components/home/home-motion-toggle";
import { RotatingHeroWord } from "@/components/home/rotating-hero-word";
import { FeaturedCase } from "@/components/home/featured-case";
import { HomeMarketPreview } from "@/components/home/home-market-preview";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { controlMeasureTypeLabels } from "@/lib/labels";
import { formatDateLongUS } from "@/lib/format";
import { getFinancingCase, getLegalControlCase, getTungstenCase } from "@/lib/homepage-cases";
import { journeys, site } from "@/lib/site";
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

/**
 * Selected publications other than the featured analysis, newest first. Categories are the two public ones.
 * The Hemerdon study is not repeated here: its finding is the Research example above.
 */
const featured = [
  {
    category: "Strategy & Finance",
    date: "2026-11-30",
    title: "Preparing a second source of EV magnets: Narva and Sumter",
    href: "/research/second-source-traction-magnets",
  },
  {
    category: "Policy Research",
    date: "2026-11-09",
    title: "China Extends the Suspension of Six Export-Control Announcements Through January 10, 2027",
    href: "/research/china-export-control-suspension-extension",
  },
  {
    category: "Strategy & Finance",
    date: "2026-11-04",
    title: "U.S. Antimony Supply Resilience, 2027–2031",
    href: "/research/antimony-supply-resilience",
  },
  {
    category: "Policy Research",
    date: "2026-11-03",
    title: "Tungsten Supply Security",
    href: "/research/tungsten-supply-security",
  },
] as const;

/** Column spans of the selected-research grid at desktop widths: two uneven rows, the second mirrored. */

/**
 * The three capabilities, each with the same anatomy: what it is, what an organization can engage it for, and
 * where to go. Record counts are computed at build; no clients, prices, or license terms belong here.
 */
const capabilities = [
  {
    href: "/intelligence#licensing",
    name: "Intelligence",
    lead: "Clause-level records of who restricts what, who funds what, and what is being built.",
    engage:
      "Build the control records into your product or service as a documented snapshot. The public data stays free under CC BY 4.0.",
    action: "License the Controls dataset",
  },
  {
    href: "/research",
    name: "Research",
    lead: "Published studies that test one decision against the documents.",
    engage:
      "Check a capital, sourcing, or policy decision against the evidence. Every study is free, with its sources and method shown.",
    action: "Explore research",
  },
  {
    href: "/advisory",
    name: "Advisory",
    lead: "Founder-led research on one question your organization needs answered.",
    engage:
      "A sourced answer on regulatory exposure, project finance, a competitor, or a supply disruption, scoped to your decision.",
    action: "Explore advisory",
  },
] as const;

/** One concrete line per record journey: what a reader finds there, in the record's own terms. */
const journeyNotes: Record<(typeof journeys)[number]["href"], string> = {
  "/events": "Export controls, laws, funding decisions, and official statements, with legal status by date.",
  "/capital": "Grants, loans, equity, and guarantees, each dated from announcement through contract to disbursement.",
  "/projects": "Mines, refineries, and plants, with their financing and reported milestones.",
  "/compare": "Governments side by side by instrument, material, and supply-chain stage.",
  "/sources": "The source register, methodology, coverage limits, and downloadable data.",
};

/** The analytical framework, in the order a study tests it. The record covers the first three links. */
const framework = [
  ["Policy", "What a measure requires, and from which date."],
  ["Capital", "Who commits money, through which instrument."],
  ["Industrial execution", "Permits, construction, and output."],
  ["Commercial outcomes", "What changed for supply, cost, and access, with anticipated implications kept apart from observed results."],
] as const;

const mastheadRows = [
  ["Intelligence", "Records and licensing", "/intelligence"],
  ["Research", "Published studies", "/research"],
  ["Advisory", "Scoped work", "/advisory"],
] as const;

function RowArrow() {
  return (
    <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden className="home-caps-arrow">
      <path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8" />
    </svg>
  );
}

export default function Home() {
  const materials = getAllMaterials();
  const legal = getLegalControlCase();
  const financing = getFinancingCase();
  const tungsten = getTungstenCase();
  const summary = getDatasetSummary();

  return (
    <div data-flush-footer className="home">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(datasetJsonLd()) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(websiteJsonLd()) }}
      />

      <HomeGround />
      <noscript>
        <style
          dangerouslySetInnerHTML={{
            __html:
              ".home-band{background-image:linear-gradient(to top,rgba(10,28,26,.62),rgba(10,28,26,.62) 34%,rgba(10,28,26,0) 88%),url(/home/poster-seam.jpg);background-size:cover;background-position:42% 50%}.home-close{background-image:linear-gradient(rgba(10,28,26,.84),rgba(10,28,26,.84)),url(/home/poster-fault.jpg);background-size:cover;background-position:50% 50%}",
          }}
        />
      </noscript>

      {/* The masthead sits on the ground: descriptor, headline, one sentence, and the three capabilities as rows. */}
      <section aria-labelledby="home-heading" data-zone="settle" className="home-masthead">
        <div className="home-hero settle">
          <p className="home-tagline">{site.descriptor}.</p>
          <h1 id="home-heading" className="home-display" aria-label="Intelligence for the world’s strategic materials.">
            <RotatingHeroWord />{" "}for the world’s <br className="hidden lg:inline" />
            strategic materials.
          </h1>
          <p className="home-lede">
            Independent analysis of the markets, policies, financing, and industrial developments shaping critical
            mineral and strategic material supply chains.
          </p>
          <nav aria-label="Capability links" className="home-caps">
            <ul>
              {mastheadRows.map(([name, cue, href]) => (
                <li key={href}>
                  <Link href={href}>
                    <span className="home-caps-name">{name}</span>
                    <span className="home-caps-cue">{cue}</span>
                    <RowArrow />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <HomeMotionToggle variant="icon" />
        </div>
      </section>

      {/* The light sheet arrives over the ground and carries the photographs, the evidence and the featured study. */}
      <div className="home-sheet home-sheet-a">
      <CapabilityTriptych />

      {/* One piece of evidence per capability: a record, a published finding, an illustrative decision analysis. */}
      <section id="capabilities" aria-labelledby="capabilities-heading" className="scroll-mt-20">
        <Container width="wide" className="py-16 sm:py-24">
          <div className="home-head">
            <h2 id="capabilities-heading" className="home-h2">One example from each</h2>
            <p className="home-intro">
              A control record, a published finding, and an illustrative decision analysis, each linked to its page.
            </p>
          </div>
          <ScrollReveal kind="columns" className="mt-10 sm:mt-14">
            <ul className="m-0 grid list-none gap-y-14 p-0 lg:grid-cols-3 lg:gap-y-0 lg:gap-x-8 xl:gap-x-12">
              {capabilities.map((c) => (
                <li
                  key={c.name}
                  className="work-column flex w-full min-w-0 flex-col border-t border-border-strong pt-4 lg:row-span-5 lg:grid lg:grid-rows-subgrid lg:gap-y-0"
                >
                  <h3 className="home-h3 text-accent">{c.name}</h3>
                  <div className="mt-5 w-full">
                    {c.name === "Intelligence" ? (
                      legal && (
                        <EvidenceCard
                          label="Source-linked record"
                          tag="Controls dataset"
                          href={`/controls/${legal.control.id}`}
                          statement={
                            <>
                              China’s April 2025 export licensing on <Figure>seven rare-earth elements</Figure> and
                              the magnets made with them.
                            </>
                          }
                          source={
                            <>
                              Source:{" "}
                              <a href={legal.source.url} className="relative z-10 link-quiet">
                                {legal.event.documentNumber}
                              </a>
                              , {legal.source.publisher}
                            </>
                          }
                        >
                          <RecordFields
                            caption="Fields of the control record"
                            rows={[
                              {
                                label: "Record",
                                value: (
                                  <span className="font-mono text-xs">
                                    {legal.control.id.split("-").map((part, i, all) => (
                                      <Fragment key={i}>
                                        {part}
                                        {i < all.length - 1 ? (
                                          <>
                                            -<wbr />
                                          </>
                                        ) : null}
                                      </Fragment>
                                    ))}
                                  </span>
                                ),
                              },
                              { label: "Measure", value: controlMeasureTypeLabels[legal.control.measureType] },
                              {
                                label: "Status",
                                value: (
                                  <StatusValue>
                                    {legal.status.label}
                                    {legal.status.from ? ` since ${formatDateLongUS(legal.status.from)}` : null}
                                  </StatusValue>
                                ),
                              },
                              { label: "Clause", value: legal.control.clause },
                              { label: "Stages", value: legal.stages.join(", ") },
                            ]}
                          />
                        </EvidenceCard>
                      )
                    ) : c.name === "Research" ? (
                      <HemerdonCard />
                    ) : (
                      <AntimonyCard />
                    )}
                  </div>
                  <p className="mt-6 max-w-[32ch] font-display text-[1.25rem] font-medium leading-[1.35] tracking-[-0.012em] text-foreground">{c.lead}</p>
                  <p className="mt-3 max-w-[44ch] font-display text-[0.9375rem] leading-7 text-muted lg:self-start">{c.engage}</p>
                  {/* Its own subgrid row, so the three actions share one line at desktop widths. */}
                  <p className="mt-4 font-display text-sm">
                    <Link href={c.href} className="home-text-link">
                      {c.action}
                      <ArrowUpRight />
                    </Link>
                  </p>
                </li>
              ))}
            </ul>
          </ScrollReveal>
        </Container>
      </section>

      <FeaturedCase />

      {/* Record-wide coverage, computed at build: a slab that hangs past the sheet's lower edge. */}
      <div className="home-wrap">
        <div className="home-counts">
          <p className="home-counts-head">
            <span>Across the record</span>
            <span>As of <time dateTime={site.lastUpdated}>{formatDateLongUS(site.lastUpdated)}</time></span>
          </p>
          <ul className="tnum">
            {[
              [summary.controlMeasures, "control clauses"],
              [summary.events, "policy actions"],
              [summary.financialCommitments, "financial commitments"],
              [summary.projects, "projects"],
            ].map(([n, label]) => (
              <li key={label}>
                <span className="home-count">{n}</span>
                <span className="home-count-label">{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      </div>

      {/* First cut-out: the tagline on the ground. */}
      <div data-zone="seam" className="home-band">
        <p className="home-band-tagline">
          {site.tagline.split(" ").map((word) => (
            <Fragment key={word}><span>{word}</span>{" "}</Fragment>
          ))}
        </p>
      </div>

      {/* Selected publications other than the flagship, as a ruled list under a raised tab. */}
      <section aria-labelledby="latest-heading" className="home-research">
        <div className="home-tabrow">
          <div className="home-tab">
            <h2 id="latest-heading" className="home-h2">Selected research</h2>
            <Link href="/research" className="home-text-link">
              Explore research
              <ArrowUpRight />
            </Link>
          </div>
          <div data-zone="seam" aria-hidden className="home-notch" />
        </div>
        <div className="home-sheet">
          <div className="home-wrap">
            <ScrollReveal kind="cards">
              <ol className="home-studies">
                {featured.map((item, i) => (
                  <li key={item.href} data-motion-item style={{ "--reveal-order": i } as React.CSSProperties}>
                    <p className="home-study-meta">
                      <time dateTime={item.date}>{formatDateLongUS(item.date)}</time>
                      <span>{item.category}</span>
                    </p>
                    <h3 className="home-study-title">
                      <Link href={item.href}>{item.title}</Link>
                    </h3>
                    <RowArrow />
                  </li>
                ))}
              </ol>
            </ScrollReveal>
          </div>
        </div>
      </section>

      <div className="home-sheet">
      {/* Signature exhibit: one event's financing, drawn by what has been paid, promised or made conditional. */}
      <section aria-label="Capital-flow exhibit" className="border-t border-border-strong bg-card [--capflow-surface:var(--surface)]">
        <Container width="wide" className="py-16 sm:py-24">
          <CapitalFlowExhibit eventId="evt-us-dod-mp-2025" density="summary" />
        </Container>
      </section>

      {/* Market Monitor preview: the chart is the section. */}
      <section aria-label="Mineral price trends" className="border-t border-border-strong">
        <Container width="wide" className="py-16 sm:py-24">
          <ScrollReveal kind="chart"><HomeMarketPreview /></ScrollReveal>
        </Container>
      </section>

      {/* Entry to the record: the five journeys, the materials, and three records as examples. */}
      <section id="tools" aria-labelledby="tools-heading" className="border-t border-border-strong">
        <Container width="wide" className="py-16 sm:py-24">
          <div className="home-head">
            <h2 id="tools-heading" className="home-h2">Explore the record</h2>
            <div className="home-intro">
              <p>Every record links to the document it comes from. Amounts stay in their original currency.</p>
              <Link href="/explore" className="research-button-secondary mt-5">Explore the data</Link>
            </div>
          </div>

          <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
            <nav aria-label="Database sections" className="min-w-0">
              <ul className="m-0 list-none divide-y divide-border border-y border-border-strong p-0">
                {journeys.map((journey) => (
                  <li key={journey.href}>
                    <Link
                      href={journey.href}
                      className="group grid gap-1 py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6"
                    >
                      <span className="font-display text-[1.25rem] font-semibold leading-7 tracking-[-0.012em] text-foreground group-hover:text-accent">
                        {journey.label}
                      </span>
                      <span className="font-display text-sm leading-6 text-muted">{journeyNotes[journey.href]}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Materials in scope" className="min-w-0">
              <h3 className="border-b border-border-strong pb-3 font-display text-base font-semibold">
                <Link href="/materials" className="hover:text-accent">Materials</Link>
              </h3>
              <ul className="m-0 mt-4 flex list-none flex-wrap gap-x-5 gap-y-2 p-0 font-display text-sm leading-6">
                {materials.map((m) => (
                  <li key={m.id}>
                    <Link href={`/materials/${m.slug}`} className="link-quiet text-muted">
                      {m.nameEn}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div id="examples" className="mt-14">
            <h3 className="font-display text-base font-semibold">Examples</h3>
            <ScrollReveal kind="cards" className="mt-5 grid gap-x-10 gap-y-8 md:grid-cols-3">
              {legal ? (
                <article
                  data-motion-item
                  style={{ "--reveal-order": 0 } as React.CSSProperties}
                  className="border-t border-border-strong pt-4"
                >
                  <p className="label">Legal controls</p>
                  <h4 className="mt-2 font-display text-[0.9375rem] font-medium leading-6">
                    <Link href={`/events/${legal.event.id}`} className="hover:text-accent">
                      {legal.event.titleEn}
                    </Link>
                  </h4>
                  <ul className="mt-3 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 font-display text-sm text-muted">
                    <li>{legal.status.label}</li>
                    <li>
                      <time dateTime={legal.event.date}>{formatDateLongUS(legal.event.date)}</time>
                    </li>
                    <li>
                      <Link href={`/controls/${legal.control.id}`} className="link-quiet">View clause</Link>
                    </li>
                  </ul>
                </article>
              ) : null}
              {financing.length ? (
                <article
                  data-motion-item
                  style={{ "--reveal-order": 1 } as React.CSSProperties}
                  className="border-t border-border-strong pt-4"
                >
                  <p className="label">Public financing</p>
                  <h4 className="mt-2 font-display text-[0.9375rem] font-medium leading-6">
                    <Link href={`/capital/${financing[0].commitment.id}`} className="hover:text-accent">
                      {financing[0].provider}: {financing[0].instrument.toLowerCase()}
                    </Link>
                  </h4>
                  <ul className="mt-3 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 font-display text-sm text-muted">
                    <li>{financing[0].status.label}</li>
                    <li className="tnum">
                      {financing[0].amount.currency} {financing[0].amount.value}
                    </li>
                  </ul>
                </article>
              ) : null}
              {tungsten.length ? (
                <article
                  data-motion-item
                  style={{ "--reveal-order": 2 } as React.CSSProperties}
                  className="border-t border-border-strong pt-4"
                >
                  <p className="label">Tungsten comparison</p>
                  <h4 className="mt-2 font-display text-[0.9375rem] font-medium leading-6">
                    <Link href={tungsten[0].href} className="hover:text-accent">{tungsten[0].title}</Link>
                  </h4>
                  <ul className="mt-3 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 font-display text-sm text-muted">
                    <li>{tungsten[0].jurisdiction}</li>
                    <li>{tungsten[0].status}</li>
                    <li>
                      <Link href="/materials/tungsten" className="link-quiet">Tungsten profile</Link>
                    </li>
                  </ul>
                </article>
              ) : null}
            </ScrollReveal>
          </div>
        </Container>
      </section>

      {/* The four links a study tests, in order; the record holds the first three. The full method lives on /methodology. */}
      <section aria-labelledby="method-heading" className="home-method">
        <Container width="wide" className="py-16 sm:py-24">
          <div className="home-head">
            <h2 id="method-heading" className="home-h2">From policy to commercial outcomes</h2>
            <p className="home-intro">
              A study tests each link against the documents. The record covers the first three: policy, capital, and industrial execution.
            </p>
          </div>
          <ol className="home-sequence">
            {framework.map(([name, note], i) => (
              <li key={name}>
                <span aria-hidden className="home-step tnum">{i + 1}</span>
                <h3 className="home-h3 mt-3">{name}</h3>
                <p className="mt-2 max-w-[34ch] font-display text-[0.9375rem] leading-7 text-muted">{note}</p>
              </li>
            ))}
          </ol>
          <ul className="m-0 mt-10 flex list-none flex-wrap gap-x-8 gap-y-2 p-0 font-display text-sm text-foreground">
            <li><Link href="/methodology" className="link-quiet">Methodology</Link></li>
            <li><Link href="/coverage" className="link-quiet">Coverage</Link></li>
            <li><Link href="/data" className="link-quiet">Data and API</Link></li>
          </ul>
        </Container>
      </section>

      </div>

      {/* Second cut-out: one invitation and the three reasons people write. The footer continues on the ground. */}
      <section aria-labelledby="contact-heading" data-zone="fault" className="home-close">
        <div className="home-close-inner">
          <h2 id="contact-heading" className="home-close-title">Bring a question</h2>
          <p className="home-close-lede">
            Every inquiry goes to the founder by email: a data license, an advisory brief, or a research question
            or correction.
          </p>
          <Link href="/contact" className="home-close-button">
            Contact Stratellar
            <ArrowUpRight />
          </Link>
          <ul className="home-close-links">
            <li><Link href="/intelligence#licensing">Data licensing</Link></li>
            <li><Link href="/advisory">Advisory</Link></li>
            <li><Link href="/research">Research</Link></li>
          </ul>
        </div>
      </section>
    </div>
  );
}
