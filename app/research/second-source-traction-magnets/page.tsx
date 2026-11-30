import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { ResearchCover } from "@/components/editorial/research-cover";
import { site } from "@/lib/site";
import { jsonLdScript, researchReportJsonLd } from "@/lib/structured-data";

/* Stratellar research AS001. The wording below is taken from the published memo (the PDF), which governs. */
const SLUG = "second-source-traction-magnets";
const TITLE = "Qualifying a second source for traction magnets: Narva and Sumter";
const IDENTIFIER = "AS001";
const PUBLISHED = "2026-11-30";
const pdf = "/research/as001/second-source-traction-magnets.pdf";
const DESCRIPTION =
  "A staged diligence memo for a hypothetical Tier 1 electric-drive supplier weighing Neo's Narva plant in Estonia and e-VAC's Sumter plant in South Carolina as second sources of sintered NdFeB traction-motor magnets.";

export const metadata: Metadata = {
  title: `${TITLE} — Strategy & Finance`,
  description: DESCRIPTION,
  alternates: { canonical: `/research/${SLUG}` },
  openGraph: {
    type: "article",
    url: `${site.url}/research/${SLUG}`,
    siteName: site.name,
    title: `${TITLE} | Stratellar`,
    description: "Open diligence with Narva and Sumter. Keep the 2027 launch with the incumbent and decide on qualification by 31 March 2027.",
    publishedTime: PUBLISHED,
    authors: ["Benjamin Yang"],
    images: [{
      url: `/research/${SLUG}/opengraph-image`,
      width: 1200,
      height: 630,
      alt: "Stratellar Strategy & Finance: Qualifying a second source for traction magnets: Narva and Sumter",
    }],
  },
  twitter: {
    card: "summary_large_image",
    images: [`/research/${SLUG}/opengraph-image`],
  },
};

const plants = [
  {
    name: "Narva",
    operator: "Neo Performance Materials · Estonia",
    evidence:
      "On 14 September 2026, Neo said Narva’s initial programmes moved “through full automotive qualification” into commercial production for a Tier 1 traction-motor customer.",
    uncertainty:
      "Public documents leave certification, PPAP approval, and spare Phase 1A tonnage open. Neo reports awards from three Tier 1 motor manufacturers. One reaches 35% of completed Phase I capacity in its 2029 peak year. Bosch also has an uncontracted reservation.",
    request:
      "Ask for a sample slot to the buyer’s specification starting by 1 April 2027 and an indicative reservation for 2028 and 2029. On 10 November, Neo’s CEO expected low 2027 volumes relative to the plant’s infrastructure, giving the buyer a reason to ask. Specify finished-magnet tonnes. Neo’s Phase 1A nameplate of about 2,000 t a year measures block output.",
  },
  {
    name: "Sumter",
    operator: "e-VAC Magnetics and VAC · South Carolina",
    evidence:
      "On 16 July 2026, VAC said Sumter had been making “mass-production-grade sintered magnets for automotive traction motors” since 2025. The release describes the grade.",
    uncertainty:
      "Qualification for a specific Sumter customer programme remains unconfirmed. e-VAC is in arbitration. VAC says the disputed customer’s offtake accounts for a substantial share of expected revenue. On 24 September 2026, lenders agreed to forbear on defaults arising from the customer’s purported termination. Energy Fuels expects the VAC acquisition to close as early as the first quarter of 2027, with repayment of e-VAC’s US credit facility at closing.",
    request:
      "To assess operating continuity, start with the forbearance terms and any end date. Ask which approvals remain before closing and how the plant would fund operations through the buyer’s qualification period. In parallel, ask Sumter to confirm it can begin samples to the buyer’s specification by 1 April 2027 and to provide written evidence of capacity under its contracts and financing. In its 13 October 8-K, Energy Fuels tied capacity for new contracts to a change in the existing offtake terms. The filing leaves the available tonnage open.",
  },
] as const;

const comparison = [
  {
    row: "Qualified product and deliveries",
    narva:
      "Neo reports commercial shipments after “full automotive qualification” for a Tier 1 traction-motor programme (14 September 2026, issuer release). Certificate and PPAP records remain undisclosed.",
    sumter:
      "“Mass-production-grade sintered magnets for automotive traction motors” since 2025 (VAC release, 16 July 2026; issuer statement). kEUR 38,050 of H1 2026 permanent-magnet revenue attributed to e-VAC’s commercial start, with no volume, customer, or product form stated. Completed qualification for a specific customer programme not confirmed.",
  },
  {
    row: "Capacity open to a new buyer",
    narva:
      "About 2,000 t a year block nameplate. Awards from three Tier 1 motor manufacturers and an uncontracted Bosch reservation; uncommitted share undisclosed. CEO expects low 2027 volumes relative to infrastructure.",
    sumter:
      "About 2,000 t a year block nameplate (about 1,600 t finished). Tonnage for new customers remains unquantified and depends on how the disputed anchor offtake is resolved.",
  },
  {
    row: "Heavy rare earths",
    narva: "Moderate long-term risk (issuer). Carester supply prospective; initial ASM shipments disclosed without volume.",
    sumter:
      "Group procurement restructured after export restrictions. Captive supply prospective: Korean Metals Plant targets 2027, supply to VAC after closing; White Mesa oxide as early as Q1 2028.",
  },
  {
    row: "Financing and schedule",
    narva: "Phase 1B undated. Innovation Fund grant of up to €126 million selected, signature due by 23 March 2027. EDC loan fully drawn.",
    sumter:
      "Lenders forbearing since 24 September 2026. Closing as early as Q1 2027, with the US credit facility repaid. Ara comfort letters end on 30 September 2027, six months into an 18-month qualification.",
  },
] as const;

const dates = [
  { date: "29 November 2026", label: "Evidence cutoff" },
  { date: "23 March 2027", label: "Innovation Fund signature due" },
  { date: "31 March 2027", label: "Stop date: decide on qualification money" },
  { date: "1 April 2027", label: "Latest viable sample start (18-month assumption)" },
  { date: "1 October 2028", label: "Illustrative need date" },
] as const;

const sourceLinks = [
  { label: "Neo Performance Materials, commercial production release (14 September 2026)", href: "https://www.neomaterials.com/neo-advances-commercial-production-magnet-facility/" },
  { label: "Neo Performance Materials, Q3 2026 earnings call transcript", href: "https://www.neomaterials.com/wp-content/uploads/2026/11/NPM-Q3-2026-Earnings-Transcript.pdf" },
  { label: "Neo Performance Materials, Innovation Fund selection release (19 October 2026)", href: "https://www.neomaterials.com/neos-european-integrated-magnet-project-selected-for-e126-million-grant-under-eu-innovation-fund/" },
  { label: "VAC, Sumter opening-ceremony release (16 July 2026)", href: "https://www.vacuumschmelze.com/Newsroom/evac-magnetics-holds-opening-ceremony-for-sumter-south-carolina-rare-earth-magnet-manufacturing-facility-n2902" },
  { label: "Energy Fuels, Form 8-K (13 October 2026)", href: "https://www.sec.gov/Archives/edgar/data/1385849/000106299326005306/form8k.htm" },
  { label: "VAC H1 2026 interim statements (Energy Fuels 8-K, Exhibit 99.2)", href: "https://www.sec.gov/Archives/edgar/data/1385849/000106299326005306/exhibit99-2.htm" },
  { label: "MOFCOM, Announcement No. 61 of 2025", href: "https://www.mofcom.gov.cn/zwgk/zcfb/art/2025/art_7fc9bff0fb4546ecb02f66ee77d0e5f6.html" },
  { label: "MOFCOM and General Administration of Customs, Announcement No. 58 of 2026", href: "https://www.mofcom.gov.cn/zwgk/zcfb/art/2026/art_91466027f465467985942a639a9485f4.html" },
  { label: "European Commission, TARIC measures for CN 8505 11 (US origin, 29 November 2026)", href: "https://ec.europa.eu/taxation_customs/dds2/taric/measures.jsp?Lang=en&SimDate=20261129&Area=US&Taric=8505110000" },
] as const;

const downloads = [
  { name: "Research memo (PDF)", detail: "15 pages, with claim-level source notes", url: pdf },
] as const;

export default function SecondSourceTractionMagnets() {
  const jsonLd = researchReportJsonLd({
    slug: SLUG,
    title: TITLE,
    description: DESCRIPTION,
    identifier: IDENTIFIER,
    datePublished: PUBLISHED,
    pdf,
  });

  return (
    <div data-flush-footer>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
      <section className="border-b border-border-strong">
        <Container width="wide" className="article-hero py-12 sm:py-20">
          <a href="/research" className="font-display text-sm text-muted underline underline-offset-4 hover:text-accent">
            ← Research
          </a>
          <p className="mt-8 font-display text-[0.8125rem] font-medium text-accent">Strategy &amp; Finance</p>
          <h1 className="article-title mt-4 text-foreground">{TITLE}</h1>
          <p className="standfirst mt-6 max-w-[38rem]">
            Open diligence with Narva and Sumter. Keep the 2027 launch with the incumbent and decide on qualification by 31 March 2027.
          </p>
          <p className="mt-6 font-display text-sm text-muted">
            By <Link href="/about" className="text-foreground underline underline-offset-4">Benjamin Yang</Link>
            {" · "}30 November 2026{" · "}Evidence cutoff 29 November 2026
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <a href={pdf} target="_blank" rel="noopener noreferrer" className="research-button">
              Read the memo (PDF)
            </a>
          </div>
          <ResearchCover
            data-cover={SLUG}
            data-frame="banner"
            data-caption="full"
            sizes="(min-width: 1280px) 1216px, 100vw"
            className="mt-12 sm:mt-16"
          />
        </Container>
      </section>

      <section className="bg-paper text-paper-foreground">
        <Container width="wide" className="py-12 sm:py-16">
          <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-16">
            <article className="min-w-0 max-w-4xl">
              <section className="border-b border-paper-border pb-10">
                <h2 className="article-h2 mt-3">Decide on qualification money by 31 March 2027</h2>
                <p className="mt-5 font-display text-lg leading-8">
                  In December 2026, ask Neo Performance Materials&rsquo; Narva plant in Estonia and e-VAC Magnetics&rsquo; Sumter plant in South Carolina what they can offer. Both plants&rsquo; uncommitted 2027 capacity remains undisclosed. With sampling beginning in 2027, approved serial supply is unlikely by launch. The March decision concerns supply for 2028 and 2029.
                </p>
                <p className="mt-4 font-display text-base leading-8">
                  Consider a hypothetical Tier 1 electric-drive supplier. Its sourcing team needs a second source of finished sintered NdFeB traction-motor magnets for a programme launching in 2027. Working back 18 months from the illustrative need date of 1 October 2028 puts the latest sample start at 1 April 2027. Before that date, the team needs answers from the supplier, a confirmed slot, and a decision on qualification spending.
                </p>
                <ol className="mt-6 grid gap-x-6 gap-y-3 border-y border-paper-border py-5 font-display text-sm leading-6 sm:grid-cols-2 lg:grid-cols-5">
                  {dates.map((d) => (
                    <li key={d.date}>
                      <span className="block font-semibold">{d.date}</span>
                      <span className="block text-paper-muted">{d.label}</span>
                    </li>
                  ))}
                </ol>
              </section>

              <section className="border-b border-paper-border py-10">
                <h2 className="article-h2">What each plant has shown, and the first request</h2>
                <div className="mt-6 grid gap-10 md:grid-cols-2">
                  {plants.map((p) => (
                    <div key={p.name} className="min-w-0 border-t border-paper-border pt-5">
                      <h3 className="font-display text-xl font-semibold">{p.name}</h3>
                      <p className="mt-1 font-display text-sm text-paper-muted">{p.operator}</p>
                      <h4 className="mt-5 font-display text-[0.8125rem] font-medium text-paper-muted">Evidence</h4>
                      <p className="mt-1 font-display text-base leading-7">{p.evidence}</p>
                      <h4 className="mt-5 font-display text-[0.8125rem] font-medium text-paper-muted">Remaining uncertainty</h4>
                      <p className="mt-1 font-display text-base leading-7">{p.uncertainty}</p>
                      <h4 className="mt-5 font-display text-[0.8125rem] font-medium text-paper-muted">First supplier request</h4>
                      <p className="mt-1 font-display text-base leading-7">{p.request}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="border-b border-paper-border py-10">
                <h2 className="article-h2">What would justify qualification money</h2>
                <p className="mt-5 font-display text-base leading-8">
                  For Narva, require a sample start by 1 April 2027 and an indicative finished-magnet reservation for 2028 and 2029. Clear the grade and route in the trade review. For Sumter, require the same sample start and operating continuity through the qualification period. Continuity can come from an arbitration outcome that specifies the capacity retained or released and leaves the plant adequately funded, from acquisition closing and repayment of the US credit facility, or from credible alternative financing. Settling the dispute or confirming capacity does not by itself show financial continuity. Even at closing, the buyer needs written capacity evidence and trade clearance.
                </p>
                <p className="mt-4 font-display text-base leading-8">
                  At award, require a firm allocation and PPAP approval of the buyer&rsquo;s part. Leave the 4,000 t expansion outside the base case. Its timing and funding remain open, and Energy Fuels&rsquo; November timeline puts it around 2029.
                </p>
                <h3 className="mt-8 font-display text-base font-semibold">When to stop</h3>
                <p className="mt-3 font-display text-base leading-8">
                  By 31 March 2027, drop from the 2028 plan any plant that still owes evidence or a confirmed sample slot. If both fall short, plan 2028 supply with the incumbent and reopen the decision when one of the triggers listed in the memo occurs. By then, check whether China extended the suspension of MOFCOM Announcement No. 61 of 2025 beyond 10 January 2027. Check also whether Neo signed its Innovation Fund grant agreement, due 23 March 2027, and whether Energy Fuels closed the VAC acquisition.
                </p>
              </section>

              <section className="border-b border-paper-border py-10">
                <h2 className="article-h2">Narva and Sumter at 29 November 2026</h2>
                <div className="mt-5 overflow-x-auto border-y border-paper-border">
                  <table className="w-full min-w-[640px] border-collapse font-display text-sm leading-6">
                    <caption className="sr-only">Narva Phase 1A and Sumter compared at the 29 November 2026 evidence cutoff</caption>
                    <thead>
                      <tr>
                        <th scope="col" className="w-[22%] p-3 text-left font-semibold"><span className="sr-only">Question</span></th>
                        <th scope="col" className="p-3 text-left font-semibold">Narva Phase 1A (Neo, Estonia)</th>
                        <th scope="col" className="p-3 text-left font-semibold">Sumter (e-VAC Magnetics, South Carolina)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {comparison.map((c) => (
                        <tr key={c.row}>
                          <th scope="row" className="border-t border-paper-border p-3 text-left align-top font-semibold">{c.row}</th>
                          <td className="border-t border-paper-border p-3 align-top">{c.narva}</td>
                          <td className="border-t border-paper-border p-3 align-top">{c.sumter}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="border-b border-paper-border py-10">
                <h2 className="article-h2">Trade conditions on either route</h2>
                <p className="mt-5 font-display text-base leading-8">
                  For grades free of dysprosium and terbium, coverage under Annex 1 of MOFCOM Announcement No. 61 of 2025 remains an open legal question. A grade containing either element could also bring the buyer&rsquo;s motors within scope. Review the actual composition, including any grain-boundary diffusion, and trace the origin of equipment and process technology. Check the shipment route and confirm what applies after 10 January 2027, the last day of the stated suspension. For European assembly, price a Sumter shipment at zero duty only if the tariff subcode, US origin, and proof qualify on the actual 2027 entry date. Settle these points with trade counsel and customs specialists before committing qualification funds.
                </p>
              </section>

              <section className="py-10" aria-labelledby="scope-heading">
                <h2 id="scope-heading" className="article-h2">Scope and sources</h2>
                <p className="mt-4 font-display text-base leading-8">
                  The analysis uses public sources through 29 November 2026. The 2028 need date and 18-month lead time are illustrative inputs. The memo focuses on supplier qualification. Forecasting, investment views, and legal advice fall outside its scope.
                </p>
                <p className="mt-4 font-display text-base leading-8">
                  Independent Stratellar research. No affiliation, sponsorship, or endorsement by any company named in this memo, including Neo Performance Materials, VACUUMSCHMELZE, e-VAC Magnetics, Energy Fuels, USA Rare Earth, MP Materials, and General Motors.
                </p>
                <h3 className="mt-8 font-display text-base font-semibold">Selected original sources</h3>
                <ul className="mt-3 space-y-2 font-display text-sm leading-7">
                  {sourceLinks.map((src) => (
                    <li key={src.href}>
                      <a href={src.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-paper-accent underline decoration-2 underline-offset-4 hover:text-paper-foreground">
                        {src.label}
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="mt-8 font-display text-sm leading-7 text-paper-muted">
                  Stratellar research AS001. Research and writing by Benjamin Yang. Published by Stratellar LLC on 30 November 2026. Evidence cutoff 29 November 2026. Suggested citation: Yang, Benjamin. &ldquo;Qualifying a second source for traction magnets: Narva and Sumter.&rdquo; Stratellar Research AS001, 30 November 2026.
                </p>
              </section>
            </article>

            <aside className="lg:sticky lg:top-32">
              <h2 className="font-display text-[0.8125rem] font-medium text-paper-muted">Downloads</h2>
              <ul className="mt-4 space-y-5 border-l border-paper-border pl-4 font-display">
                {downloads.map((file) => (
                  <li key={file.url}>
                    <a href={file.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-paper-accent underline decoration-2 underline-offset-4 hover:text-paper-foreground">{file.name}</a>
                    <span className="mt-1 block text-xs text-paper-muted">{file.detail}</span>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </Container>
      </section>
    </div>
  );
}
