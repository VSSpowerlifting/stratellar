import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { ResearchCover } from "@/components/editorial/research-cover";
import { site } from "@/lib/site";
import { jsonLdScript, researchReportJsonLd } from "@/lib/structured-data";

/*
 * Stratellar research AS001. This page is the web edition of the published memo (the PDF), which governs.
 * The display headline is the article's reading title; TITLE is the formal bibliographic title used in the
 * citation, structured data and the PDF, and stays unchanged.
 */
const SLUG = "second-source-traction-magnets";
const TITLE = "Qualifying a second source for traction magnets: Narva and Sumter";
const HEADLINE = "Preparing a second source of EV magnets: Narva and Sumter";
const IDENTIFIER = "AS001";
const PUBLISHED = "2026-11-30";
const pdf = "/research/as001/second-source-traction-magnets.pdf";
const DESCRIPTION =
  "A sourcing assessment for a hypothetical Tier 1 electric-drive supplier comparing Neo's Narva plant in Estonia and e-VAC's Sumter plant in South Carolina as alternative suppliers of sintered neodymium-iron-boron (NdFeB) magnets for traction motors.";
const STANDFIRST =
  "New magnet plants in Estonia and South Carolina are widening the sourcing options available to automotive suppliers. For a hypothetical Tier 1 supplier launching an electric-drive programme in 2027, the question is when either plant could deliver magnets approved for its programme in the volumes it needs.";

export const metadata: Metadata = {
  title: `${HEADLINE} — Strategy & Finance`,
  description: DESCRIPTION,
  alternates: { canonical: `/research/${SLUG}` },
  authors: [{ name: site.name, url: site.url }],
  openGraph: {
    type: "article",
    url: `${site.url}/research/${SLUG}`,
    siteName: site.name,
    title: `${HEADLINE} | Stratellar`,
    description: STANDFIRST,
    publishedTime: PUBLISHED,
    authors: [site.url],
    images: [{
      url: `/research/${SLUG}/opengraph-image`,
      width: 1200,
      height: 630,
      alt: "Stratellar Strategy & Finance: Preparing a second source of EV magnets: Narva and Sumter",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${HEADLINE} | Stratellar`,
    description: STANDFIRST,
    images: [`/research/${SLUG}/opengraph-image`],
  },
};

const findings = [
  { id: "window", title: "An October 2028 supply target sets the timetable for qualification", line: "Assuming 18 months for qualification, samples to the buyer's specification must start by 1 April 2027 for deliveries in October 2028." },
  { id: "readiness", title: "Narva and Sumter are at different stages of commercial readiness", line: "Neo reports a qualified programme at Narva. Programme qualification at Sumter is unconfirmed." },
  { id: "capacity", title: "Both plants have yet to disclose how much they can supply to a new customer", line: "Both plants report capacity of about 2,000 tonnes a year of sintered blocks before finishing. The volume available to a new buyer remains undisclosed." },
  { id: "materials", title: "Buyers must also establish where the magnet materials originate", line: "At either plant, buyers need to establish where heavy rare-earth inputs come from and which Chinese export controls may apply." },
  { id: "prepare", title: "How buyers could prepare for a second source in 2028", line: "Send first requests in December 2026 and decide on qualification funding by 31 March 2027." },
] as const;

/* Exhibit 01: latest sample start for a 1 October 2028 need date. Axis runs from 1 July 2026 (month 0) to 1 October 2028 (month 27). */
const AXIS_MONTHS = 27;
const CUTOFF_MONTH = 4.93; // 29 November 2026
const leadTimes = [
  { months: 15, start: "1 July 2027", startMonth: 12, note: "" },
  { months: 18, start: "1 April 2027", startMonth: 9, note: "Base assumption" },
  { months: 21, start: "1 January 2027", startMonth: 6, note: "" },
  { months: 24, start: "1 October 2026", startMonth: 3, note: "Already past at the cutoff" },
] as const;

type Status = "Issuer-reported" | "Filing" | "Not disclosed" | "Disputed" | "Buyer step";

const readiness = [
  {
    row: "Qualified product and deliveries",
    narva:
      "Neo reports commercial shipments to a Tier 1 traction-motor customer after “full automotive qualification” (14 September 2026, issuer release). Its CEO describes the first programme as large-volume and multiyear, and Neo expects two to three programmes in commercial production by the end of 2026.",
    sumter:
      "VAC says the plant makes “mass-production-grade sintered magnets for automotive traction motors” and began production in 2025 (16 July 2026, issuer release). VAC's group attributes €38.05 million of first-half 2026 permanent-magnet revenue to the commercial start; the volumes, customers, and product form are unspecified.",
  },
  {
    row: "Evidence of customer programme approval",
    narva:
      "Neo reports that its initial programme has passed automotive qualification. The Neo documents reviewed contain no IATF 16949 certificate, PPAP record, or customer confirmation, and Neo has reported no yield figure since commercial start.",
    sumter:
      "No reviewed source confirms completed qualification for a specific customer programme. VAC’s FY2025 statements, authorised on 19 June 2026, still described e-VAC as in pre-production.",
  },
  {
    row: "Heavy rare earths",
    narva:
      "Neo rates access to heavy rare earths from outside China as a moderate long-term risk. Carester supply is prospective; initial ASM shipments of terbium and dysprosium are disclosed without volume.",
    sumter:
      "Alloy-flake source undisclosed. VAC’s group buys oxides from US and European suppliers. Captive supply is prospective: the Korean Metals Plant targets 2027, with supply to VAC after closing; White Mesa oxide as early as Q1 2028.",
  },
  {
    row: "Financing and schedule",
    narva:
      "Phase 1B undated. Innovation Fund grant of up to €126 million selected, signature due by 23 March 2027. EDC loan fully drawn.",
    sumter:
      "Lenders forbearing since 24 September 2026. Closing of the Energy Fuels acquisition expected as early as Q1 2027, with the US credit facility repaid. Ara comfort letters end on 30 September 2027.",
  },
] as const;

const capacityLadder: readonly {
  measure: string;
  hint: string;
  narva: { status: Status; text: string };
  sumter: { status: Status; text: string };
}[] = [
  {
    measure: "Designed capacity for sintered blocks",
    hint: "Rated output of sintered blocks before machining",
    narva: { status: "Issuer-reported", text: "About 2,000 t a year (Phase 1A). Phase 1B would raise this to about 5,000 t; it is undated." },
    sumter: { status: "Issuer-reported", text: "About 2,000 t a year (Energy Fuels investor decks; slide data from VAC management)." },
  },
  {
    measure: "Finished-magnet capacity",
    hint: "Cut, ground, and coated magnets",
    narva: { status: "Not disclosed", text: "Finished-magnet capacity and achieved output are undisclosed." },
    sumter: { status: "Issuer-reported", text: "About 1,600 t a year (same decks). The 13 October 2026 8-K states 2,000 t a year “of permanent magnets” without a basis." },
  },
  {
    measure: "Committed to existing customers",
    hint: "Customer awards, purchase agreements, and reservations",
    narva: { status: "Issuer-reported", text: "Awards from three Tier 1 motor manufacturers; one reaches about 35% of finished-magnet capacity in its 2029 peak year, subject to finalising contracts. Bosch reservation uncontracted. Total committed share undisclosed." },
    sumter: { status: "Disputed", text: "The anchor customer's purchase agreement is in arbitration. Committed volume remains undisclosed." },
  },
  {
    measure: "Open to a new buyer",
    hint: "Uncommitted capacity",
    narva: { status: "Not disclosed", text: "Undisclosed. Neo’s CEO expects 2027 volumes to be low relative to the size of the infrastructure." },
    sumter: { status: "Not disclosed", text: "Unquantified. Capacity for new customers exists to the extent the disputed offtake does not remain on its existing terms (8-K)." },
  },
  {
    measure: "Qualified to the buyer’s specification",
    hint: "Samples made to this buyer’s part",
    narva: { status: "Buyer step", text: "Starts with samples to the buyer’s specification, by 1 April 2027 under the base assumption." },
    sumter: { status: "Buyer step", text: "Starts with samples to the buyer’s specification, by 1 April 2027 under the base assumption." },
  },
  {
    measure: "Approved supply for this buyer's series production",
    hint: "Production Part Approval Process (PPAP) approval and a firm volume allocation",
    narva: { status: "Buyer step", text: "Requires PPAP approval of the buyer’s own part and a firm tonnage allocation." },
    sumter: { status: "Buyer step", text: "Requires PPAP approval of the buyer’s own part, a firm tonnage allocation, and a continuity route that still holds at award." },
  },
];

type CalendarKind = "Official text" | "Stratellar reading" | "Issuer expectation" | "Issuer-reported" | "Filing" | "Recommendation" | "Assumption" | "Issuer timeline";

const calendar: readonly { date: string; event: string; kind: CalendarKind }[] = [
  { date: "December 2026", event: "Send first requests to Neo for Narva and to e-VAC and VAC for Sumter.", kind: "Recommendation" },
  { date: "10 January 2027", event: "Last day of the suspension of MOFCOM Announcement No. 61 of 2025, as extended by Announcement No. 58 of 2026.", kind: "Official text" },
  { date: "11 January 2027", event: "Absent a further extension, all three No. 61 licensing limbs take effect.", kind: "Stratellar reading" },
  { date: "As early as Q1 2027", event: "Energy Fuels closes its acquisition of VAC and repays e-VAC’s US credit facility, subject to foreign direct investment and other approvals.", kind: "Issuer expectation" },
  { date: "23 March 2027", event: "Signature due on Neo’s Innovation Fund grant of up to €126 million, which bears on Phase 1B.", kind: "Issuer-reported" },
  { date: "31 March 2027", event: "Decide whether either plant justifies qualification funding.", kind: "Recommendation" },
  { date: "1 April 2027", event: "Latest sample start under the 18-month lead time.", kind: "Assumption" },
  { date: "30 September 2027", event: "Ara Funds’ comfort letters to the VAC group end, about six months into an 18-month qualification. VAC’s FY2025 statements gave June 2027.", kind: "Filing" },
  { date: "1 October 2028", event: "Need date for serial deliveries from the second source.", kind: "Assumption" },
  { date: "Around 2029", event: "Sumter’s step to 4,000 t a year on existing infrastructure, subject to customer needs and market conditions. Outside the 2028 base case.", kind: "Issuer timeline" },
];

const plants = [
  {
    name: "Narva",
    operator: "Neo Performance Materials · Estonia",
    request:
      "Ask for a sample slot to the buyer’s specification starting by 1 April 2027 and an indicative reservation for 2028 and 2029, stated in finished-magnet tonnes from Phase 1A or from a dated and financed Phase 1B. Ask for the PPAP level and status of each current traction-motor programme, Narva’s IATF 16949 certificate, a customer reference, and the time each programme took from first samples to approval.",
    conditions:
      "A confirmed sample slot and an indicative 2028–2029 reservation. A trade review of the grade, including its composition and any grain-boundary diffusion, the origin of Narva’s equipment and process technology, and the shipment route, under No. 61 as it stands after 10 January 2027. For a grade containing terbium or dysprosium, named sources for both elements and their origin.",
  },
  {
    name: "Sumter",
    operator: "e-VAC Magnetics and VAC · South Carolina",
    request:
      "Establish how Sumter would finance operations throughout the buyer's qualification period, beginning with the terms and any end date of the lenders' 24 September 2026 forbearance agreement and the approvals still needed for the acquisition to close. In parallel, ask Sumter to confirm a sample start by 1 April 2027 and to state in writing the tonnage it can offer for 2028 and 2029 under its existing contracts and financing, including how that would change under a settlement or a termination.",
    conditions:
      "A continuity route through qualification: an arbitration outcome that specifies the capacity retained or released and leaves the plant adequately funded, closing of the acquisition with the US credit facility repaid, or credible alternative financing. Settling the dispute or confirming capacity alone leaves financial continuity open. Also a sample start by 1 April 2027, written capacity evidence, the same trade review as for Narva, agreed changes to the finishing line and their cost, and named alloy and heavy rare-earth sources.",
  },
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

const body = "mt-4 font-display text-base leading-8";

function Exhibit({ n, kicker, title, units, note, children }: {
  n: string;
  kicker: string;
  title: string;
  units: string;
  note: ReactNode;
  children: ReactNode;
}) {
  return (
    <figure className="my-10 border-t-2 border-paper-foreground pt-4">
      <figcaption>
        <span className="block font-display text-[0.8125rem] font-medium text-paper-muted">Exhibit {n} / {kicker}</span>
        <h3 className="mt-2 font-display text-lg font-semibold leading-7 sm:text-xl">{title}</h3>
        <p className="mt-1 font-display text-sm text-paper-muted">{units}</p>
      </figcaption>
      <div className="mt-5">{children}</div>
      <p className="mt-4 border-t border-paper-border pt-3 font-display text-xs leading-5 text-paper-muted">{note}</p>
    </figure>
  );
}

function StatusTag({ children, muted = false }: { children: ReactNode; muted?: boolean }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-sm border px-1.5 py-px font-display text-[0.6875rem] font-semibold leading-5 ${
        muted ? "border-dashed border-paper-muted text-paper-muted" : "border-paper-foreground text-paper-foreground"
      }`}
    >
      {children}
    </span>
  );
}

const quietStatuses: readonly string[] = ["Not disclosed", "Buyer step", "Assumption", "Stratellar reading", "Recommendation"];

function LeadTimeChart() {
  const pct = (m: number) => `${(m / AXIS_MONTHS) * 100}%`;
  return (
    <div>
      <div
        role="img"
        aria-label="Latest sample start for a 1 October 2028 need date under four assumed lead times. 15 months: 1 July 2027. 18 months, the base assumption: 1 April 2027. 21 months: 1 January 2027. 24 months: 1 October 2026, already past at the 29 November 2026 evidence cutoff."
      >
        <div className="space-y-4">
          {leadTimes.map((l) => (
            <div key={l.months}>
              <p className="flex flex-wrap items-baseline gap-x-2 font-display text-sm leading-6">
                <span className="font-semibold">{l.months} months</span>
                <span>start samples by {l.start}</span>
                {l.note ? <span className="text-paper-muted">· {l.note}</span> : null}
              </p>
              <div className="relative mt-1 h-3 bg-paper-border/50">
                <div
                  className={`absolute inset-y-0 right-0 ${l.months === 18 ? "bg-paper-accent" : l.months === 24 ? "bg-paper-muted/45" : "bg-paper-foreground/70"}`}
                  style={{ left: pct(l.startMonth) }}
                />
                <div aria-hidden="true" className="absolute -inset-y-1 border-l border-dashed border-paper-foreground" style={{ left: pct(CUTOFF_MONTH) }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="relative mt-2 h-10 font-display text-[0.6875rem] leading-4 text-paper-muted" aria-hidden="true">
        <span className="absolute left-0">Jul 2026</span>
        <span className="absolute -translate-x-1/2 whitespace-nowrap font-semibold text-paper-foreground" style={{ left: pct(CUTOFF_MONTH), top: "1.1rem" }}>Cutoff 29 Nov</span>
        <span className="absolute -translate-x-1/2" style={{ left: pct(18) }}>Jan 2028</span>
        <span className="absolute right-0 text-right">Need date<br />1 Oct 2028</span>
      </div>
    </div>
  );
}

function ComparisonTable({ caption, rows }: {
  caption: string;
  rows: readonly { row: string; narva: ReactNode; sumter: ReactNode; hint?: string }[];
}) {
  return (
    <>
      <div className="hidden border-y border-paper-border md:block">
        <table className="w-full table-fixed border-collapse font-display text-sm leading-6">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              <th scope="col" className="w-[24%] p-3 text-left font-semibold"><span className="sr-only">Measure</span></th>
              <th scope="col" className="w-[38%] p-3 text-left font-semibold">Narva Phase 1A (Neo, Estonia)</th>
              <th scope="col" className="w-[38%] p-3 text-left font-semibold">Sumter (e-VAC Magnetics, South Carolina)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.row}>
                <th scope="row" className="border-t border-paper-border p-3 text-left align-top font-semibold">
                  {r.row}
                  {r.hint ? <span className="mt-1 block text-xs font-normal leading-5 text-paper-muted">{r.hint}</span> : null}
                </th>
                <td className="border-t border-paper-border p-3 align-top">{r.narva}</td>
                <td className="border-t border-paper-border p-3 align-top">{r.sumter}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-6 md:hidden">
        {rows.map((r) => (
          <div key={r.row} className="border-t border-paper-border pt-3 font-display text-sm leading-6">
            <h4 className="font-semibold">{r.row}</h4>
            {r.hint ? <p className="text-xs leading-5 text-paper-muted">{r.hint}</p> : null}
            <h5 className="mt-3 text-xs font-semibold text-paper-muted">Narva Phase 1A</h5>
            <div className="mt-1">{r.narva}</div>
            <h5 className="mt-3 text-xs font-semibold text-paper-muted">Sumter</h5>
            <div className="mt-1">{r.sumter}</div>
          </div>
        ))}
      </div>
    </>
  );
}

function LadderCell({ status, text }: { status: Status; text: string }) {
  return (
    <>
      <StatusTag muted={quietStatuses.includes(status)}>{status}</StatusTag>
      <span className="mt-1 block">{text}</span>
    </>
  );
}

export default function SecondSourceTractionMagnets() {
  const jsonLd = researchReportJsonLd({
    slug: SLUG,
    title: TITLE,
    headline: HEADLINE,
    description: DESCRIPTION,
    identifier: IDENTIFIER,
    datePublished: PUBLISHED,
    pdf,
  });

  return (
    <div data-flush-footer>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
      <section className="border-b border-border-strong">
        <Container width="wide" className="article-hero">
          <div className="article-head">
          <a href="/research" className="font-display text-sm text-muted underline underline-offset-4 hover:text-accent">
            ← Research
          </a>
          <p className="mt-8 font-display text-[0.8125rem] font-medium text-accent">Strategy &amp; Finance</p>
          <h1 className="article-title mt-4 text-foreground">{HEADLINE}</h1>
          <p className="standfirst mt-6 max-w-[40rem]">{STANDFIRST}</p>
          <p className="mt-6 font-display text-sm text-muted">
            Stratellar
            {" · "}30 November 2026{" · "}Evidence cutoff 29 November 2026
          </p>
          <p className="mt-2 font-display text-sm text-muted">
            Stratellar research {IDENTIFIER}: <cite className="not-italic">{TITLE}</cite>
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <a href={pdf} target="_blank" rel="noopener noreferrer" className="research-button">
              Read the memo (PDF)
            </a>
          </div>
          </div>
          <ResearchCover
            data-cover={SLUG}
            data-frame="opening"
            data-caption="full"
            sizes="(min-width: 1024px) 34rem, 100vw"
            priority
          />
        </Container>
      </section>

      <section className="bg-paper text-paper-foreground">
        <Container width="wide" className="py-12 sm:py-16">
          <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-16">
            <article className="min-w-0 max-w-4xl">
              <section className="border-b border-paper-border pb-10" aria-labelledby="summary-heading">
                <h2 id="summary-heading" className="article-h2 mt-3">Supply for 2028 is decided by 31 March 2027</h2>
                <p className="mt-5 font-display text-lg leading-8">
                  Consider a hypothetical Tier 1 supplier of electric-drive systems preparing to launch a traction-motor programme in 2027. With its existing magnet supplier supporting the launch, the sourcing team is looking ahead to subsequent years and seeking a second source of finished sintered neodymium-iron-boron (NdFeB) magnets, the high-strength permanent magnets fitted to the rotor of a permanent-magnet traction motor.
                </p>
                <p className={body}>
                  Two new plants are the practical candidates: Neo Performance Materials&rsquo; Narva plant in Estonia and e-VAC Magnetics&rsquo; Sumter plant in South Carolina. Neither has disclosed how much of its 2027 capacity remains uncommitted. With sampling beginning in 2027, approved serial supply from either plant is unlikely by launch, so the decision that matters concerns supply for 2028 and 2029.
                </p>
                <p className={body}>
                  Stratellar recommends keeping the 2027 launch with the incumbent, opening diligence with both plants in December 2026, and deciding by 31 March 2027 whether either plant justifies spending on qualification. Drawing on company filings, financing agreements, and trade regulations, the study sets out what to ask each plant, what answers would justify that spending, and when to stay with the incumbent.
                </p>
                <h3 className="mt-8 font-display text-[0.8125rem] font-medium text-paper-muted">Five findings</h3>
                <ol className="mt-3 divide-y divide-paper-border border-y border-paper-border font-display">
                  {findings.map((f, i) => (
                    <li key={f.id} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-2 py-3">
                      <span className="text-sm font-semibold leading-6 text-paper-muted">{i + 1}</span>
                      <span>
                        <a href={`#${f.id}`} className="text-base font-semibold leading-6 text-paper-foreground underline decoration-paper-border decoration-2 underline-offset-4 hover:decoration-paper-accent">
                          {f.title}
                        </a>
                        <span className="mt-1 block text-sm leading-6 text-paper-muted">{f.line}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </section>

              <section id="window" className="scroll-mt-28 border-b border-paper-border py-10">
                <p className="font-display text-[0.8125rem] font-medium text-paper-muted">Finding 1</p>
                <h2 className="article-h2 mt-2">An October 2028 supply target sets the timetable for qualification</h2>
                <p className="mt-5 font-display text-base leading-8">
                  Qualification is the period in which a buyer tests a new supplier&rsquo;s magnets and production line until it can approve the part for series production. In automotive supply, that approval runs through the Production Part Approval Process (PPAP): the supplier submits measurements, trial-run results, and process documents, and the buyer signs off before serial deliveries begin. The buyer will also want the plant&rsquo;s IATF 16949 certificate, the automotive industry&rsquo;s quality-management standard.
                </p>
                <p className={body}>
                  For illustration, Stratellar assumes that the second source must begin serial deliveries on 1 October 2028 and that qualification takes 18 months from the first samples made to the buyer&rsquo;s specification. Working back from the need date puts the latest sample start at 1 April 2027. By 31 March 2027 the buyer therefore needs a confirmed sample slot and a decision on qualification spending, and the plants&rsquo; answers have to arrive before then.
                </p>
                <Exhibit
                  n="01"
                  kicker="Illustrative timing"
                  title="Each added month of lead time moves the latest sample start a month earlier"
                  units="Latest sample start for serial deliveries from 1 October 2028, by assumed months from first samples to approved supply"
                  note={<>Assumption: the need date and all four lead times are illustrative inputs chosen by Stratellar, with 18 months as the base case. They are not supplier forecasts. Dashed line: evidence cutoff, 29 November 2026. Source: Stratellar, AS001 memo, &ldquo;Timing from an illustrative 2028 need date&rdquo;.</>}
                >
                  <LeadTimeChart />
                </Exhibit>
                <p className={body}>
                  Public examples give context only, because they measure different events. Neo reported first commercial volumes at Narva on 14 September 2026, about 16.5 months after it shipped initial samples to a Tier 1 customer in April 2025; that interval may span more than one programme. MP Materials reported completing General Motors&rsquo; qualification by 5 November 2026, about 11 months after it began manufacturing in Fort Worth in December 2025, although GM&rsquo;s qualification may have begun earlier and the grade is undisclosed. The buyer should measure its own lead time from sample start to PPAP approval and confirm that each plant has room for samples and PPAP builds in 2027.
                </p>
              </section>

              <section id="readiness" className="scroll-mt-28 border-b border-paper-border py-10">
                <p className="font-display text-[0.8125rem] font-medium text-paper-muted">Finding 2</p>
                <h2 className="article-h2 mt-2">Narva and Sumter are at different stages of commercial readiness</h2>
                <p className="mt-5 font-display text-base leading-8">
                  Neo says Narva has crossed the first commercial threshold. On 14 September 2026 it reported that the plant&rsquo;s initial programmes had moved &ldquo;through full automotive qualification&rdquo; into commercial production and that Narva was shipping sintered magnets to a Tier 1 traction-motor customer. In November its chief executive described that first programme as a large-volume, multiyear programme for a European Tier 1. These are the company&rsquo;s own statements. The Neo documents Stratellar reviewed contain no IATF 16949 certificate, PPAP record, or customer confirmation, and Neo has reported no yield figure since the commercial start.
                </p>
                <p className={body}>
                  Sumter&rsquo;s public record is less consistent. Energy Fuels, which agreed to acquire VAC, says initial production began in the fourth quarter of 2025. VAC&rsquo;s release of 16 July 2026 says the plant makes &ldquo;mass-production-grade sintered magnets for automotive traction motors&rdquo; and names no customer or programme. VAC&rsquo;s FY2025 statements, authorised a month earlier, still described e-VAC as in pre-production. The group attributes €38.05 million of additional revenue in the first half of 2026, mainly in North America, to Sumter&apos;s commercial start, without identifying volumes, customers, or product form. Whether Sumter has delivered magnets to customers, and in what volume, remains unconfirmed, as does qualification for a specific customer programme. The buyer&rsquo;s own samples will have to test the grade.
                </p>
                <Exhibit
                  n="02"
                  kicker="Readiness at 29 November 2026"
                  title="Narva reports a qualified programme; Sumter’s programme qualification is unconfirmed"
                  units="Status as stated in company releases and filings at the evidence cutoff"
                  note={<>Issuer statements are attributed as such and were not independently verified. Sources: Neo production release (14 September 2026), Q3 2026 call transcript and MD&amp;A; VAC Sumter release (16 July 2026); VAC FY2025 audited statements and H1 2026 interim statements; Energy Fuels 8-K (13 October 2026); Energy Fuels Q3 2026 10-Q. Claim-level notes are in the PDF memo.</>}
                >
                  <ComparisonTable caption="Narva Phase 1A and Sumter compared at the 29 November 2026 evidence cutoff" rows={readiness} />
                </Exhibit>
                <p className={body}>
                  A third plant sits outside this decision on public evidence. USA Rare Earth&rsquo;s first sales from Stillwater, reported on 9 November 2026, were sintered blocks sold to a materials manufacturer, with prototype finished-magnet sales planned for the end of 2026.
                </p>
              </section>

              <section id="capacity" className="scroll-mt-28 border-b border-paper-border py-10">
                <p className="font-display text-[0.8125rem] font-medium text-paper-muted">Finding 3</p>
                <h2 className="article-h2 mt-2">Both plants have yet to disclose how much they can supply to a new customer</h2>
                <p className="mt-5 font-display text-base leading-8">
                  Rated capacity describes what a plant can make. A new buyer needs the share that existing customers have left open. Both plants state nameplate capacity in sintered blocks, the pressed and fired material that is then cut, ground, and coated into finished magnets, and both quote about 2,000 t a year. At Sumter, figures from VAC management put that at about 1,600 t of finished magnets. Neither plant has disclosed how much a new buyer could obtain.
                </p>
                <p className={body}>
                  At Narva, finished-magnet capacity and achieved output are undisclosed. Neo holds awards from three Tier 1 motor manufacturers. In August 2024 it said one award would reach 35% of &ldquo;completed Phase I capacity&rdquo; in its 2029 peak year, about 35% of finished-magnet capacity, subject to finalising certain project contracts. A September 2025 memorandum of understanding reserved &ldquo;significant annual magnet production capacity&rdquo; for Bosch without a contract. Neo&rsquo;s chief executive has described demand as above capacity, without naming a phase or year, and said in November that 2027 volumes would be &ldquo;low &hellip; relative to the size of the infrastructure&rdquo;. Those remarks point to lower 2027 utilisation and give the buyer a reason to ask for a sample slot. The tonnage open for 2028 and 2029 remains unknown.
                </p>
                <p className={body}>
                  At Sumter, open capacity depends on a dispute with the plant&rsquo;s anchor customer, which the filings leave unnamed. VAC&rsquo;s audited statements say the arbitration mainly concerns how compensation for underutilised production capacity is calculated. Stratellar reads this as suggesting the customer used less of the plant than the agreement provided for, although the filings give no volumes. Energy Fuels&rsquo; 13 October 2026 8-K says Sumter can serve the existing offtake in full and will have capacity for new customer contracts to the extent that offtake does not remain on its existing terms. It quantifies no tonnage for new customers and says new contracts may require significant capital spending to meet customer specifications. The same filing says existing infrastructure can accommodate 4,000 t a year, a step Energy Fuels&rsquo; November timeline places around 2029, subject to customer needs, so it belongs outside a 2028 base case.
                </p>
                <Exhibit
                  n="03"
                  kicker="From plant capacity to customer deliveries"
                  title="Both plants report capacity for sintered blocks, but the volume available to new buyers remains undisclosed"
                  units="Annual tonnes as reported. Sintered blocks and finished magnets are separate measures, with no conversion applied."
                  note={<>Each step down the ladder is a narrower measure, and rated capacity at the top does not indicate tonnage available to a new buyer. &ldquo;Buyer step&rdquo; marks work the hypothetical buyer would still have to complete. Sources: Neo award releases (6 August 2024 and July 2025); Neo&ndash;Bosch release (19 September 2025); Neo Q1&ndash;Q3 2026 call transcripts; Energy Fuels investor decks (July and November 2026; furnished, slide data sourced to VAC management); Energy Fuels 8-K (13 October 2026); VAC FY2025 audited statements.</>}
                >
                  <ComparisonTable
                    caption="Capacity at Narva Phase 1A and Sumter, from designed block output to approved series deliveries"
                    rows={capacityLadder.map((c) => ({
                      row: c.measure,
                      hint: c.hint,
                      narva: <LadderCell {...c.narva} />,
                      sumter: <LadderCell {...c.sumter} />,
                    }))}
                  />
                </Exhibit>
              </section>

              <section id="materials" className="scroll-mt-28 border-b border-paper-border py-10">
                <p className="font-display text-[0.8125rem] font-medium text-paper-muted">Finding 4</p>
                <h2 className="article-h2 mt-2">Buyers must also establish where the magnet materials originate</h2>
                <p className="mt-5 font-display text-base leading-8">
                  A magnet made outside China can still depend on Chinese inputs. The questions concern dysprosium and terbium, heavy rare earths added to some magnet grades, and the origin of the equipment and process technology used to make them. Neither plant discloses where its heavy rare earths come from.
                </p>
                <p className={body}>
                  Neo rates access to heavy rare earths from outside China as a moderate long-term risk for Narva. Its August 2026 term sheet with Carester, whose Caremag plant in Lacq was under construction at the time, gives no volume or start date. Energy Fuels reports initial terbium and dysprosium shipments to Narva from ASM&rsquo;s Korean Metals Plant, without volumes. ASM is now an Energy Fuels subsidiary, so the only heavy rare-earth deliveries to Narva that a named supplier has disclosed came from a company owned by the acquirer of Narva&rsquo;s competitor. At Sumter, the Department of Energy&rsquo;s 2024 assessment describes a process that starts from alloy flakes of undisclosed source. Energy Fuels says export restrictions led VAC&rsquo;s group to buy oxides from US and European suppliers. Captive supply after the acquisition, from the Korean plant from 2027 and White Mesa oxide as early as the first quarter of 2028, depends on the deal closing.
                </p>
                <p className={body}>
                  China&rsquo;s export controls apply in two layers. Announcement No. 18 of 2025 has required licences since 4 April 2025 for terbium- and dysprosium-containing NdFeB magnets and magnetic powders, for those elements&rsquo; metals, oxides, and compounds, and for four named alloys. Announcement No. 61 of 2025 adds three licensing provisions, covering listed items made abroad that meet a 0.1% value test for listed materials of Chinese origin, listed items made abroad using specified Chinese rare-earth technologies (including magnet manufacturing), and Chinese-origin listed items. All three are suspended, and Announcement No. 58 of 2026 extended the suspension through 10 January 2027. Absent a further extension, Stratellar reads the texts as bringing all three into effect on 11 January 2027.
                </p>
                <p className={body}>
                  On Stratellar&rsquo;s reading, a magnet free of both elements falls outside Annex 1 of No. 61, and a motor containing either may fall within its provision on parts, components, and assemblies. Both points are legal questions for counsel, as is how the limbs apply to a sale from a plant outside China to a buyer outside China. The review should cover the actual grade, including any grain-boundary diffusion, a process that concentrates heavy rare earths at the boundaries between the magnet&rsquo;s grains, together with the origin of equipment and process technology and the shipment route.
                </p>
                <p className={body}>
                  Tariffs separate the routes by less. Under the US measures reviewed, the difference between the two plants is the 2.1% general duty on a Narva magnet entering a US motor programme; Sumter shipments to a US motor plant are domestic. For European assembly, Narva sits inside the EU customs union. A Sumter magnet enters the EU duty-free only if, on the actual 2027 entry date, it falls in a covered tariff subcode, is determined to be of US origin, and is entered with the required proof; otherwise the 2.20% third-country duty applies. Trade counsel and customs specialists should settle these points before the buyer commits qualification funding.
                </p>
              </section>

              <section id="prepare" className="scroll-mt-28 border-b border-paper-border py-10">
                <p className="font-display text-[0.8125rem] font-medium text-paper-muted">Finding 5</p>
                <h2 className="article-h2 mt-2">How buyers could prepare for a second source in 2028</h2>
                <p className="mt-5 font-display text-base leading-8">
                  Stratellar recommends a staged approach. Send each plant a first request in December 2026. Fund qualification only where the answers meet stated conditions, and award volume only after the buyer&rsquo;s own part is approved.
                </p>
                <p className={body}>
                  At Narva, the question is how far a reservation depends on expansion. Phase 1B would take the plant from about 2,000 t to about 5,000 t a year of block nameplate. Proceeds from Neo&rsquo;s May 2026 equity offering already fund long-lead equipment, but the phase is undated, its investment decision is pending, and the EU Innovation Fund grant of up to &euro;126 million selected in October awaits signature, due by 23 March 2027. Stratellar infers that Phase 1B bears on the programme&rsquo;s later years more than on 2028 supply, so the Narva request rests on Phase 1A.
                </p>
                <p className={body}>
                  At Sumter, the buyer&apos;s first question is how the plant will remain financed throughout qualification. On 24 September 2026, all of e-VAC&apos;s lenders agreed to forbear, holding off on enforcing events of default that include matters arising from the customer&apos;s purported termination. The US$300.0 million term loan retains its principal and maturity, and the note describing the forbearance agreement specifies no end date. The Ara Funds, which indirectly own VAC, have issued comfort letters undertaking to provide financial support through 30 September 2027; the reviewed sources disclose no amount provided under them. Energy Fuels expects to close its acquisition of VAC as early as the first quarter of 2027 and repay e-VAC&apos;s U.S. credit facility at closing, subject to foreign direct investment and other approvals.
                </p>
                <div className="mt-8 grid gap-10 md:grid-cols-2">
                  {plants.map((p) => (
                    <div key={p.name} className="min-w-0 border-t border-paper-border pt-5">
                      <h3 className="font-display text-xl font-semibold">{p.name}</h3>
                      <p className="mt-1 font-display text-sm text-paper-muted">{p.operator}</p>
                      <h4 className="mt-5 font-display text-[0.8125rem] font-medium text-paper-muted">First request, December 2026</h4>
                      <p className="mt-1 font-display text-base leading-7">{p.request}</p>
                      <h4 className="mt-5 font-display text-[0.8125rem] font-medium text-paper-muted">What would justify qualification funding</h4>
                      <p className="mt-1 font-display text-base leading-7">{p.conditions}</p>
                    </div>
                  ))}
                </div>
                <h3 className="mt-10 font-display text-base font-semibold">Conditions for an award</h3>
                <p className="mt-3 font-display text-base leading-8">
                  After qualification, award volume against a firm tonnage allocation from the qualified plant, an approved PPAP on the buyer&rsquo;s own part, an IATF 16949 certificate, and a customer reference. At Sumter, confirm that the continuity route still holds on the award date. Leave Sumter&rsquo;s 4,000 t expansion outside the base case until its date, funding, and customer commitments are known.
                </p>
                <h3 className="mt-8 font-display text-base font-semibold">When to stay with the incumbent</h3>
                <p className="mt-3 font-display text-base leading-8">
                  By 31 March 2027, remove from the 2028 sourcing plan any plant that has yet to confirm a sample slot or supply the requested evidence. Stay with the incumbent if No. 61 applies after 10 January 2027 and the trade review leaves the grade, technology, or route uncleared. At Sumter, stay with the incumbent if no continuity route has cleared by that date: the acquisition has not closed with the US credit facility repaid, no arbitration outcome establishes capacity and adequate funding through qualification, and no credible alternative financing is documented. At Narva, the same applies if 23 March 2027 passes without a signed Innovation Fund agreement or another financing plan for Phase 1B and Neo cannot place the reservation in Phase 1A.
                </p>
                <p className={body}>
                  If both plants qualify for funding, run the two evaluations in parallel and award on results. If both fall short, plan 2028 supply with the incumbent and reopen the decision when one of the triggers listed in the memo occurs. The incumbent carries the 2027 launch in every scenario.
                </p>
                <Exhibit
                  n="04"
                  kicker="Decision calendar"
                  title="The No. 61 suspension ends and Neo’s grant signature falls due before 31 March; the VAC closing may come in the same quarter"
                  units="Dates as stated in each source; each entry is labelled by the kind of evidence behind it"
                  note={<>&ldquo;Issuer expectation&rdquo; and &ldquo;Issuer timeline&rdquo; entries are company plans and may move. &ldquo;Assumption&rdquo; entries are Stratellar&rsquo;s illustrative inputs. Sources: MOFCOM and GACC Announcement No. 58 of 2026; MOFCOM Announcement No. 61 of 2025; Neo Innovation Fund release (19 October 2026); Energy Fuels 8-K (13 October 2026); VAC FY2025 audited statements and H1 2026 interim statements; Energy Fuels deck (November 2026, timeline slide).</>}
                >
                  <ol className="border-l border-paper-border font-display">
                    {calendar.map((c) => (
                      <li key={c.date + c.event} className="relative grid gap-x-4 gap-y-1 py-2.5 pl-5 sm:grid-cols-[9.5rem_minmax(0,1fr)]">
                        <span aria-hidden="true" className={`absolute -left-[5px] top-[1.05rem] h-2.5 w-2.5 rounded-full border border-paper-foreground ${c.date === "31 March 2027" ? "bg-paper-accent" : "bg-paper"}`} />
                        <span className={`text-sm leading-6 ${c.date === "31 March 2027" ? "font-semibold text-paper-accent" : "font-semibold"}`}>{c.date}</span>
                        <span className="text-sm leading-6">
                          {c.event}{" "}
                          <StatusTag muted={quietStatuses.includes(c.kind)}>{c.kind}</StatusTag>
                        </span>
                      </li>
                    ))}
                  </ol>
                </Exhibit>
              </section>

              <section className="py-10" aria-labelledby="scope-heading">
                <h2 id="scope-heading" className="article-h2">Scope and sources</h2>
                <p className="mt-4 font-display text-base leading-8">
                  The analysis uses public sources through 29 November 2026. The 2028 need date and 18-month lead time are illustrative inputs. The memo focuses on supplier qualification. Forecasting, investment views, and legal advice fall outside its scope.
                </p>
                <p className="mt-4 font-display text-base leading-8">
                  Independent Stratellar research. No affiliation, sponsorship, or endorsement by any company named in this memo, including Neo Performance Materials, VACUUMSCHMELZE, e-VAC Magnetics, Energy Fuels, USA Rare Earth, MP Materials, and General Motors.
                </p>
                <p className="mt-4 font-display text-base leading-8">
                  This web edition is written for a general business reader. The memo (PDF) governs and carries the claim-level source notes, the full diligence questions, and the open checks.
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
                  Stratellar research AS001. Published by Stratellar LLC on 30 November 2026. Evidence cutoff 29 November 2026. Suggested web edition citation: Stratellar. &ldquo;Qualifying a second source for traction magnets: Narva and Sumter.&rdquo; Stratellar Research AS001, 30 November 2026. The original memo retains its issued attribution.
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
