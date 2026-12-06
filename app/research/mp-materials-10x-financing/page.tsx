import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Container, PageContents } from "@/components/ui/container";
import { ResearchCover } from "@/components/editorial/research-cover";
import { site } from "@/lib/site";
import { jsonLdScript, researchReportJsonLd } from "@/lib/structured-data";
import styles from "./publication.module.css";

/*
 * Stratellar research FI003. This page is the web edition of the published report (the PDF), which governs.
 * The display headline is the article's reading title; TITLE is the formal bibliographic title used in the
 * citation, structured data and the PDF, and stays unchanged. Every figure on this page is taken from the
 * report's key-figures register; amounts in different rows are separate instruments and are never added.
 */
const SLUG = "mp-materials-10x-financing";
const TITLE = "MP Materials' 10X Financing: Cash, Covenants, and Construction Risk";
const HEADLINE = "How MP Materials is financing America’s rare-earth magnet ambitions";
const IDENTIFIER = "FI003";
const PUBLISHED = "2026-12-01";
const pdf = "/research/fi003/report.pdf";
const DESCRIPTION =
  "How MP Materials is financing 10X, its second U.S. rare-earth magnet plant, from its July 2025 share offering and original bank commitment to its $275 million credit facility and the financial conditions governing future borrowing. Evidence through 6 November 2026, with SEC filings reviewed through 30 November 2026.";
const STANDFIRST =
  "MP Materials expects to spend more than $1.25 billion on 10X, its second U.S. rare-earth magnet plant. In 2025, a share offering that raised $724.2 million after costs and a $275 million revolving credit facility replaced the original bank construction commitment. How MP finances the remaining work will depend on its cash reserves and access to credit, as the facility's financial requirements shift from a minimum cash balance to earnings-based tests.";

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
      alt: "Stratellar Strategy & Finance: How MP Materials is financing America’s rare-earth magnet ambitions",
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
  { id: "decision", label: "Common equity", title: "Equity gave MP greater financing flexibility during construction", line: "The offering raised $724.2 million net against the Defense agreement’s $350 million financing requirement, with no repayment date and no lender draw conditions." },
  { id: "commitment", label: "Construction commitment", title: "The share offering and credit facility replaced the original construction commitment", line: "The joint JPMorgan and Goldman Sachs commitment, originally of at least $1 billion, was reduced dollar for dollar and expired on 26 August 2025, after $7.4 million of fees." },
  { id: "revolver", label: "Revolving credit", title: "MP's access to bank credit depends on its lending conditions", line: "At 30 September 2026, MP had no loans outstanding under the facility and $203 million of remaining borrowing capacity, subject to its lending conditions. The figures imply that about $72 million was in use for letters of credit." },
  { id: "debt", label: "Financing alternatives", title: "Construction debt could have been preferable on different terms", line: "The timing of principal repayments relative to reliable offtake receipts would be central to that comparison." },
  { id: "tests", label: "Funding the rest of construction", title: "MP’s lenders will shift from a cash requirement to earnings-based tests", line: "MP must hold at least $500 million in unrestricted cash and cash equivalents at each quarter-end until the agreement switches to earnings-based financial tests. On the ordinary filing timetable, that change comes by mid-August 2027, with the first leverage test at 30 September 2027." },
] as const;

const keyFigureGroups = [
  { title: "Cash received", rows: [
    { status: "Received cash", item: "Net common equity proceeds of the July offering", amount: "$724.2 million", date: "July 2025" },
    { status: "Received cash", item: "Defense Series A preferred stock, cash consideration", amount: "$400 million", date: "10 July 2025, as dated in the 2025 10-K" },
    { status: "Received cash", item: "Defense samarium loan, repayable, for the separate samarium project", amount: "$150 million", date: "August 2025" },
    { status: "Received cash", item: "Price-protection receipts from Defense, for income recognized in the fourth quarter of 2025 and the first half of 2026", amount: "$110.9 million", date: "Nine months to 30 September 2026" },
  ] },
  { title: "Consolidated balance", rows: [
    { status: "Held balance", item: "Consolidated cash and short-term investments", amount: "$1.338 billion", date: "At 30 September 2026" },
  ] },
  { title: "Credit commitments and capacity", rows: [
    { status: "Committed capacity (expired)", item: "Joint JPMorgan and Goldman Sachs construction commitment", amount: "At least $1 billion", date: "Required 9 July 2025; expired undrawn 26 August 2025" },
    { status: "Committed capacity", item: "Revolving credit commitment", amount: "$275 million", date: "Signed 25 August 2025" },
    { status: "Undrawn capacity", item: "Remaining revolver borrowing capacity, with no loans outstanding", amount: "$203 million", date: "At 30 September 2026" },
    { status: "Letters of credit", item: "Letters of credit outstanding under the revolver, implied", amount: "About $72 million", date: "At 30 September 2026" },
    { status: "Letters of credit", item: "Unused capacity within the $200 million letter-of-credit sublimit", amount: "$128 million", date: "At 30 September 2026" },
  ] },
  { title: "Conditional or future funding", rows: [
    { status: "Conditional or future", item: "Texas Semiconductor Innovation Fund grant ceiling, of which $10.075 million recognized as a non-cash receivable", amount: "Up to $53.5 million", date: "Agreement May 2026; recognition at 30 September 2026" },
    { status: "Conditional or future", item: "Defense reimbursable 10X cost receivable, uncollected", amount: "$2.506 million", date: "At 30 September 2026" },
    { status: "Conditional or future", item: "10X offtake facilitation payments; the first falls due in the quarter after commercial operation", amount: "Not quantified", date: "Commissioning expected in 2028" },
  ] },
] as const;

type CalendarKind = "Filing" | "Contract term" | "Stratellar reading" | "Stratellar screen" | "Issuer expectation";

const calendar: readonly { date: string; event: string; kind: CalendarKind; milestone?: string }[] = [
  { date: "Q4 2026", event: "Holders of the 2030 convertible notes may convert in the three months ending 31 December 2026. MP may settle in cash, shares, or both; cash settlement would reduce the cash counted toward the floor.", kind: "Filing" },
  { date: "Each quarter-end", event: "Until the covenant trigger, at least $500 million of unrestricted cash and Cash Equivalents. A shortfall is an immediate Event of Default.", kind: "Contract term" },
  { date: "30 June 2027", event: "Financial statements for this quarter trigger the move to leverage and coverage tests, unless a compliance certificate showing at least $400 million of Consolidated EBITDA comes first.", kind: "Contract term" },
  { date: "By mid-August 2027", milestone: "Covenant transition", event: "The covenant trigger on ordinary filing timing: 14 August 2027 or, because that is a Saturday, the next Business Day (§1.07). A late-filing notice would add five days.", kind: "Stratellar reading" },
  { date: "30 September 2027", milestone: "First testing period", event: "First leverage test, at 4.00 times, and first coverage test, at 3.00 times. Illustrative break-even screens: covenant EBITDA of about $232 million under the 50% cash-netting provision, about $209 million under the 100% provision, and about $108–109 million for coverage.", kind: "Stratellar screen" },
  { date: "2028", event: "Commissioning of 10X expected to begin.", kind: "Issuer expectation" },
  { date: "After commercial operation", event: "First quarterly Magnet Facilitation Payment under the offtake, on the first day of the following quarter, with a partial-quarter adjustment.", kind: "Contract term" },
  { date: "30 November 2029", event: "Revolver maturity springs forward from August 2030 if the 2030 notes remain outstanding above a threshold and neither exception applies. On the $862.793 million of notes outstanding at 30 September 2026, the 125% test was $1,078.5 million (Stratellar derivation).", kind: "Stratellar reading" },
];

const sourceLinks = {
  defense8k: { label: "MP Materials, Form 8-K on the Department of Defense transaction (July 2025)", href: "https://www.sec.gov/Archives/edgar/data/1801368/000119312525157310/d43796d8k.htm" },
  announcement: { label: "MP Materials, announcement of the Defense transaction, furnished as Exhibit 99.1 (10 July 2025)", href: "https://www.sec.gov/Archives/edgar/data/1801368/000119312525157310/d43796dex991.htm" },
  transaction: { label: "Transaction agreement, effective 9 July 2025 (Exhibit 10.1)", href: "https://www.sec.gov/Archives/edgar/data/1801368/000119312525157310/d43796dex101.htm" },
  offtake: { label: "10X magnet offtake agreement (Exhibit 10.5)", href: "https://www.sec.gov/Archives/edgar/data/1801368/000119312525157310/d43796dex105.htm" },
  prospectus: { label: "Equity prospectus supplement dated 16 July 2025", href: "https://www.sec.gov/Archives/edgar/data/1801368/000119312525160635/d923027d424b5.htm" },
  underwriting: { label: "Underwriting agreement of 16 July 2025", href: "https://www.sec.gov/Archives/edgar/data/1801368/000119312525161255/d923222dex11.htm" },
  revolver8k: { label: "MP Materials, Form 8-K on the revolving credit facility (25 August 2025)", href: "https://www.sec.gov/Archives/edgar/data/1801368/000119312525187776/d15553d8k.htm" },
  creditAgreement: { label: "Credit agreement of 25 August 2025 (Exhibit 10.1)", href: "https://www.sec.gov/Archives/edgar/data/1801368/000119312525187776/d15553dex101.htm" },
  annualFiling: { label: "MP Materials, 2025 Form 10-K", href: "https://www.sec.gov/Archives/edgar/data/1801368/000180136826000008/mp-20251231.htm" },
  quarterlyFiling: { label: "MP Materials, Form 10-Q for the quarter ended 30 September 2026", href: "https://www.sec.gov/Archives/edgar/data/1801368/000180136826000057/mp-20260930.htm" },
  apple8k: { label: "MP Materials, Form 8-K on the Apple agreement (15 July 2025)", href: "https://www.sec.gov/Archives/edgar/data/1801368/000119312525159093/d904727d8k.htm" },
  jpmorgan: { label: "J.P. Morgan, transaction article on MP Materials", href: "https://www.jpmorgan.com/insights/banking/investment-banking/mp-materials" },
  texas: { label: "Office of the Texas Governor, Northlake grant announcement", href: "https://gov.texas.gov/news/post/governor-abbott-announces-mp-materials-rare-earth-magnet-manufacturing-expansion-in-northlake" },
} as const;

const downloads = [
  { name: "Research report (PDF)", detail: "Version 1.1, with section-level source citations", url: pdf },
  { name: "Original edition (PDF)", detail: "Version 1.0 as first issued, preserved unchanged", url: "/research/fi003/report-v1.0.pdf" },
  { name: "Presentation (PPTX)", detail: "Editable slides of the findings and exhibits", url: "/research/fi003/presentation.pptx" },
  { name: "Presentation (PDF)", detail: "The same slides as a PDF", url: "/research/fi003/presentation.pdf" },
  { name: "Citation (BibTeX)", detail: "Reference entry for citation managers", url: "/research/fi003/citation.bib" },
  { name: "Evidence register (CSV)", detail: "Each claim with its sources, locators and evidence class", url: "/research/fi003/evidence-register.csv" },
] as const;

const body = "mt-4 font-display text-base leading-8";

const headlineFigures = [
  { value: "$724.2m", label: "Net common equity proceeds", basis: "July 2025 offering" },
  { value: "7.68%", label: "Ownership dilution from the offering alone", basis: "Basic shares, offering only" },
  { value: "$275m", label: "Revolving credit commitment", basis: "August 2025" },
];

const financingChronology = [
  { month: "July", events: [
    { date: "2025-07-09", day: "9 July", event: "Defense transaction agreement took effect" },
    { date: "2025-07-15", day: "15 July", event: "Apple supply agreement announced" },
    { date: "2025-07-16", day: "16 July", event: "Common stock offering priced" },
  ] },
  { month: "August", events: [
    { date: "2025-08-25", day: "25 August", event: "Revolving credit facility signed" },
    { date: "2025-08-26", day: "26 August", event: "Construction financing commitment expired undrawn" },
  ] },
] as const;

const financingRoutes = ["Common equity", "Construction debt", "Equity and construction debt"] as const;

const financingComparison = [
  { criterion: "Ownership dilution", terms: ["7.68% isolated", "None under a debt-only route", "Could be lower with a smaller offering"] },
  { criterion: "Debt service during construction", terms: ["None on the equity proceeds", "Would depend on undisclosed terms", "Would depend on terms for the debt portion"] },
  { criterion: "Availability of capital", terms: ["Cash at the offering close", "Would depend on draw conditions", "Equity at closing, debt subject to draw conditions"] },
  { criterion: "Exposure to commissioning delays", terms: ["A delay extends the funding period", "A delay could affect draws and repayment", "A delay could affect the debt portion"] },
  { criterion: "Recourse to corporate assets", terms: ["None from the equity offering", "Terms undisclosed. Project-level recourse was permitted.", "Terms for the debt portion undisclosed"] },
  { criterion: "Funding flexibility", terms: ["No lender draw conditions", "Would depend on lender draw conditions", "Debt portion subject to lender conditions"] },
] as const;

function sourceLink(source: keyof typeof sourceLinks, text: string) {
  return <a href={sourceLinks[source].href} target="_blank" rel="noopener noreferrer">{text}</a>;
}

function Exhibit({ n, kicker, title, units, note, children }: {
  n?: string;
  kicker?: string;
  title: string;
  units: string;
  note: ReactNode;
  children: ReactNode;
}) {
  return (
    <figure className={styles.exhibit}>
      <figcaption>
        {n && <span className={styles.exhibitNumber}>Exhibit {n} / {kicker}</span>}
        <h3>{title}</h3>
        <p>{units}</p>
      </figcaption>
      <div className={styles.exhibitBody}>{children}</div>
      <p className={styles.sourceNote}>{note}</p>
    </figure>
  );
}

const exhibitAmount = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

function ComparisonBars({ rows }: {
  rows: readonly { label: string; amount: number; emphasized?: boolean }[];
}) {
  const scale = Math.max(...rows.map(({ amount }) => amount));
  return (
    <dl className={styles.comparisonBars}>
      {rows.map(({ label, amount, emphasized }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd className="tnum">${exhibitAmount.format(amount)}m</dd>
          <dd className={styles.barTrack} aria-hidden="true">
            <span data-emphasized={emphasized ? "" : undefined} style={{ width: `${amount / scale * 100}%` }} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function RevolverComposition() {
  const commitment = 275;
  const capacity = 203;
  const lettersOfCredit = commitment - capacity;
  return (
    <div>
      <p className={styles.revolverTotal}><strong className="tnum">${commitment}m</strong> total commitment</p>
      <div className={styles.compositionBar} aria-hidden="true">
        <span style={{ flexBasis: `${lettersOfCredit / commitment * 100}%` }} />
        <span style={{ flexBasis: `${capacity / commitment * 100}%` }} />
      </div>
      <dl className={styles.compositionLegend}>
        <div>
          <dt>Implied letters of credit</dt>
          <dd className="tnum">About ${lettersOfCredit}m</dd>
        </div>
        <div>
          <dt>Remaining borrowing capacity</dt>
          <dd className="tnum">${capacity}m</dd>
        </div>
      </dl>
    </div>
  );
}

function FinancingChronology() {
  return (
    <div className={styles.chronology}>
      {financingChronology.map(({ month, events }) => (
        <div key={month}>
          <h4>{month}</h4>
          <ol role="list">
            {events.map(({ date, day, event }) => (
              <li key={date}>
                <time className="tnum" dateTime={date}>{day}</time>
                <span>{event}</span>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

function FinancingMatrix() {
  return (
    <table className={styles.matrix} role="table">
      <caption className="sr-only">Comparison by financing criterion and route</caption>
      <thead role="rowgroup">
        <tr role="row">
          <th scope="col" role="columnheader">Criterion</th>
          {financingRoutes.map((route, index) => (
            <th key={route} id={`route-${index}`} scope="col" role="columnheader">{route}</th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {financingComparison.map(({ criterion, terms }, rowIndex) => (
          <tr key={criterion} role="row">
            <th id={`criterion-${rowIndex}`} scope="row" role="rowheader">{criterion}</th>
            {terms.map((term, columnIndex) => (
              <td key={financingRoutes[columnIndex]} headers={`criterion-${rowIndex} route-${columnIndex}`} role="cell">
                <span aria-hidden="true" className={styles.matrixMobileLabel}>{financingRoutes[columnIndex]}</span>
                {term}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function KeyFiguresTable() {
  return (
    <>
      <table className={styles.keyTable}>
        <caption className="sr-only">Key figures for MP Materials&rsquo; 10X financing, by status, each at the date shown</caption>
        <thead>
          <tr>
            <th scope="col">Item and status</th>
            <th scope="col">Amount</th>
            <th scope="col">Date</th>
          </tr>
        </thead>
        {keyFigureGroups.map(({ title, rows }) => (
          <tbody key={title} aria-label={title}>
            <tr><th colSpan={3} scope="rowgroup" className={styles.groupLabel}>{title}</th></tr>
            {rows.map(({ status, item, amount, date }) => (
              <tr key={item}>
                <th scope="row">{item}<span className={styles.evidenceType}>{status}</span></th>
                <td className="tnum font-semibold">{amount}</td>
                <td>{date}</td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
      <div className={styles.keyList}>
        {keyFigureGroups.map(({ title, rows }) => (
          <div key={title}>
            <h4 className={styles.groupLabel}>{title}</h4>
            <dl>
              {rows.map(({ status, item, amount, date }) => (
                <div key={item}>
                  <dt>{item}</dt>
                  <dd className="tnum font-semibold">{amount}</dd>
                  <dd className={styles.evidenceType}>{status} · {date}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </>
  );
}


export default function MpMaterials10xFinancing() {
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
            {" · "}1 December 2026{" · "}Evidence cutoff 6 November 2026
          </p>
          <p className="mt-2 font-display text-sm text-muted">
            Stratellar research {IDENTIFIER}: <cite className="not-italic">{TITLE}</cite>
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <a href={pdf} target="_blank" rel="noopener noreferrer" className="research-button">
              Read the report (PDF)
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

      <section className={`bg-paper text-paper-foreground ${styles.edition}`}>
        <Container width="wide" className="border-b border-paper-border">
          <dl className={styles.metrics} aria-label="Financing figures">
            {headlineFigures.map(({ label, value, basis }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd className="tnum">{value}</dd>
                <dd className={styles.metricBasis}>{basis}</dd>
              </div>
            ))}
          </dl>
        </Container>
        <Container width="wide" className="py-10 sm:py-16">
          <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-16 xl:gap-24">
            <article className="min-w-0 max-w-4xl">
              <section className="border-b border-paper-border pb-10" aria-labelledby="summary-heading">
                <h2 id="summary-heading" className="article-h2">Executive summary</h2>
                <p className="mt-5 font-display text-lg leading-8">
                  In July 2025, MP Materials agreed with the U.S. Department of Defense to build 10X, a second domestic rare-earth magnet plant, at an estimated $1.25 billion through start-up, and sold common stock in a public offering. A joint JPMorgan and Goldman Sachs construction commitment, originally of at least $1 billion, expired undrawn on 26 August 2025. MP had signed a separate $275 million revolving credit facility the day before.
                </p>
                <p className={body}>
                  For a company financing a plant several years ahead of its first operating receipts, the timing of debt service can matter as much as the cost of borrowing. By raising equity, MP obtained capital without scheduled repayments on that financing, at the cost of diluting existing shareholders&apos; ownership. Whether construction debt would have been cheaper depends on the terms the banks offered, which remain undisclosed. Filings through 6 November 2026 show how MP&apos;s financial position has evolved since the offering.
                </p>
                <nav className={styles.summaryContents} aria-labelledby="findings-heading">
                  <h3 id="findings-heading" className="font-display text-sm font-semibold">Five findings</h3>
                  <ol role="list" className="mt-3 divide-y divide-paper-border border-t border-paper-border font-display">
                    {findings.map((f, i) => (
                      <li key={f.id} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-2 py-3">
                        <span aria-hidden="true" className="tnum text-sm font-semibold leading-6 text-paper-accent">{i + 1}</span>
                        <span>
                          <a href={`#${f.id}`} className="text-base font-semibold leading-6 text-paper-foreground underline decoration-border-strong underline-offset-4 hover:text-paper-accent">
                            {f.title}
                          </a>
                          <span className="mt-1 block text-sm leading-6 text-paper-muted">{f.line}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                </nav>
              </section>

              <section id="decision" className={styles.finding}>
                <p className={styles.findingNumber}>Finding 1</p>
                <h2 className="article-h2 mt-2">Equity gave MP greater financing flexibility during construction</h2>
                <p className="mt-5 font-display text-base leading-8">
                  The Defense transaction agreement put development of 10X through start-up at an estimated $1.25 billion. It required MP to hold a binding commitment for cash, lines of credit, or other debt financing of at least $1 billion, with at least $650 million allocated to 10X construction, at or before the closing, which the agreement scheduled for 11 July 2025. The executed commitment letter was required on the effective date, 9 July 2025. The agreement also committed up to $600 million of MP&rsquo;s existing cash to specified uses, and it required MP to seek at least $350 million of incremental net financing within 45 days of the closing, with a Defense preferred-stock backstop for any shortfall.
                </p>
                <p className={body}>
                  The offering priced on 16 July 2025 at $55 a share, and the underwriters paid $53.35. MP issued 13,590,908 shares, including the underwriters&rsquo; option, for gross proceeds of approximately $747.5 million (Stratellar derivation from the share count and price) and $724.2 million of net proceeds after an underwriting discount of $22.4 million and other expenses. As permanent equity capital, the proceeds carry neither a repayment date nor scheduled debt service and are available without lender draw conditions, subject to the Defense agreement&rsquo;s restrictions on specified uses unless Defense consents (§6.01(g)). Its cost is ownership: existing holders&rsquo; share fell by 7.68% on an isolated basis, because the offering raised the share count by 8.31% (Stratellar calculation, holding all other share movements fixed).
                </p>
                <Exhibit
                  title="The offering exceeded the $350 million financing threshold"
                  units="US dollars in millions, on a common scale from zero"
                  note={<>The $350 million was the minimum incremental net financing MP was required to seek. The allocation of offering proceeds to 10X remains undisclosed. See the {sourceLink("transaction", "transaction agreement §6.01(a)–(b)")} and {sourceLink("annualFiling", "2025 Form 10-K, Note 18")}.</>}
                >
                  <ComparisonBars rows={[
                    { label: "Minimum additional financing sought, net of costs", amount: 350 },
                    { label: "Net proceeds from the common stock offering", amount: 724.2, emphasized: true },
                  ]} />
                </Exhibit>
                <p className={body}>
                  At the time of pricing, MP had a construction cost estimate and the terms of its Defense support and financing requirement, with operating payments under the offtake due only after commercial operation. On 15 July 2025, the day before pricing, it announced a supply agreement with Apple for magnets from its Fort Worth plant and recycling at Mountain Pass, a project separate from 10X. The respective contributions of Apple, Defense, and other factors to the offering&rsquo;s demand and pricing remain uncertain. Without the debt terms, Stratellar&rsquo;s assessment is that the larger equity raise was a reasonable decision on the July 2025 record for a company that could sell shares at an acceptable price.
                </p>
              </section>

              <section id="commitment" className={styles.finding}>
                <p className={styles.findingNumber}>Finding 2</p>
                <h2 className="article-h2 mt-2">The share offering and credit facility replaced the original construction commitment</h2>
                <p className="mt-5 font-display text-base leading-8">
                  Having helped MP close its agreement with Defense, the joint bank commitment of at least $1 billion was subsequently reduced dollar for dollar by the share offering and revolving credit facility, as the agreement permitted. MP reported that the commitment expired undrawn on 26 August 2025. The $7.4 million in nonrefundable commitment and structuring fees, which MP incurred and expensed, was the cost of arranging that financing option for closing.
                </p>
                <Exhibit
                  title="MP priced its share offering and signed a credit facility before the construction commitment expired undrawn"
                  units="July–August 2025"
                  note={<>Dates are from the {sourceLink("transaction", "Defense transaction agreement")}, the {sourceLink("apple8k", "Apple Form 8-K")}, the {sourceLink("prospectus", "prospectus supplement")}, the {sourceLink("revolver8k", "revolver Form 8-K")} and {sourceLink("annualFiling", "2025 Form 10-K, Note 3")}.</>}
                >
                  <FinancingChronology />
                </Exhibit>
                <p className={body}>
                  For a sponsor with access to the equity market, the documented sequence is consistent with securing a commitment for closing and subsequently replacing that capacity through the offering and revolver. MP&rsquo;s attribution of the expiry to those reductions lends little support to the suggestion that the banks declined to fund. JPMorgan and Goldman Sachs were joint providers of the commitment and joint lead bookrunners of the offering, with Morgan Stanley as bookrunner, and JPMorgan is administrative agent of the revolver. Bank-specific fees remain undisclosed. MP&rsquo;s own {sourceLink("announcement", "announcement of the Defense transaction")}, furnished to the SEC with its July 2025 Form 8-K, names J.P. Morgan Securities as its exclusive financial adviser; J.P. Morgan&rsquo;s further account of leading the construction commitment&rsquo;s arrangement is the bank&rsquo;s own.
                </p>
                <Exhibit
                  n="01"
                  kicker="Key figures by status"
                  title="Cash, credit capacity and conditional funding"
                  units="US dollars as reported or derived; each row is a separate instrument, balance, or legal position at the date shown"
                  note={<>No row should be added to another. The $203 million of borrowing capacity and the $128 million of unused letter-of-credit capacity sat inside the same $275 million facility, and the $110.9 million of receipts was already reflected in the consolidated balance at 30 September 2026, which served the whole company. Letters of credit outstanding are implied by the commitment less remaining capacity. The 10-K dates the preferred-stock purchase to 10 July 2025, as part of the closing, which the agreement scheduled for 11 July 2025. Sources: transaction agreement §§2.05, 2.07(a)(iv); offtake agreement §§1.2, 6.2; credit agreement §1.01; MP Materials 2025 Form 10-K, Notes 3 and 18; Form 10-Q for the quarter ended 30 September 2026, balance sheet, MD&amp;A, and Notes 8, 13, 15, and 21; Texas Governor&rsquo;s announcement.</>}
                >
                  <KeyFiguresTable />
                </Exhibit>
                <p className={body}>
                  Common equity gives MP permanent capital without a repayment date, while the preferred stock issued to Defense carries a dividend that compounds into its liquidation preference, the amount accorded priority under the preferred shares’ liquidation terms. The samarium loan finances a separate project; the revolving credit facility offers additional borrowing capacity for the business, subject to its lending conditions. Under the transaction agreement, up to $600 million of existing cash and up to $350 million of additional proceeds are directed toward specified uses. The allocation among those uses, including any cash set aside specifically for 10X, remains undisclosed.
                </p>
              </section>

              <section id="revolver" className={styles.finding}>
                <p className={styles.findingNumber}>Finding 3</p>
                <h2 className="article-h2 mt-2">MP&apos;s access to bank credit depends on its lending conditions</h2>
                <p className="mt-5 font-display text-base leading-8">
                  On 25 August 2025, MP signed a $275 million revolving credit facility for general corporate purposes, of which up to $200 million could be used for letters of credit. These are bank undertakings to pay a beneficiary under specified conditions. MP reported that the facility matures on 25 August 2030, five years after it took effect. Through 2026, a growing share of the facility was used for letters of credit: the $235 million of capacity remaining at 31 December 2025 implies about $40 million in outstanding letters of credit. By 30 September 2026, the corresponding figures were $203 million and about $72 million. MP had no loans outstanding at the latter date and reported compliance with the applicable financial covenant.
                </p>
                <Exhibit
                  title="Letters of credit accounted for all outstanding revolver use"
                  units="US dollars in millions, at 30 September 2026"
                  note={<>There were no loans outstanding. Letters of credit are implied by the $275 million commitment less remaining borrowing capacity and outstanding loans. The $200 million letter-of-credit sublimit sits within the facility. New credit is subject to the agreement’s draw conditions. See the {sourceLink("quarterlyFiling", "September 2026 Form 10-Q, Note 8")} and {sourceLink("creditAgreement", "credit agreement §§1.01 and 4.02")}.</>}
                >
                  <RevolverComposition />
                </Exhibit>
                <p className={body}>
                  To obtain a new loan or a new, renewed, or increased letter of credit, MP must meet the conditions in §4.02 of the agreement, including the absence of a Default and the continued accuracy of its representations, among them the representation that no material adverse effect has occurred. On Stratellar&rsquo;s reading, an actual suspension or release of a Defense payment obligation would be a Default under the credit agreement&rsquo;s Defense cross-default (§8.01(m)). Events that increase MP&rsquo;s need to borrow could therefore also restrict its access to new loans. A commissioning overrun could also reach the facility through the material-adverse-effect representation or, if it became an uncured material breach of MP&rsquo;s material construction obligations to Defense, through the same cross-default.
                </p>
                <p className={body}>
                  The distinction between a Default and an Event of Default determines when credit becomes unavailable and when lender remedies arise. A Default prevents new credit under the draw conditions. An Event of Default is required for lender remedies. Under clause (i) of the Defense cross-default, that follows if the suspension or release continues for 60 days, or for 90 days if MP certifies unrestricted cash and Cash Equivalents of at least 125% of the commitments, which at $275 million is $343.75 million; clauses (ii) and (iii), which cover a default that permits termination once the Defense agreement&rsquo;s own grace or cure period has run, and a Defense agreement ceasing to be in full force and effect or being disaffirmed in writing, add no further grace period. The Administrative Agent may then act, and at the request of the Required Lenders it must (§8.02).
                </p>
                <p className={body}>
                  These readings are Stratellar&rsquo;s interpretation of the filed text and are subject to legal review. Whether an unexercised right to suspend, or a late payment, is itself a Default that would leave those conditions unmet is a question for counsel. Outside a Default, the facility remains useful for letters of credit and ordinary liquidity, and §6.11 also permits capital expenditures, but at its size the construction would be funded mainly from cash MP already holds or from new capital.
                </p>
              </section>

              <section id="debt" className={styles.finding}>
                <p className={styles.findingNumber}>Finding 4</p>
                <h2 className="article-h2 mt-2">Construction debt could have been preferable on different terms</h2>
                <p className="mt-5 font-display text-base leading-8">
                  For existing shareholders, the attraction of construction debt lay in preserving ownership while securing dedicated funding for the build. Under a facility tied to a credible expenditure schedule, MP could have drawn as bills fell due, with principal deferred until the plant generated sufficient receipts and recourse confined to the project company, as the transaction agreement permitted. Equity would also have lost its advantage had the offering required materially more dilution for the same cash. The commitment&rsquo;s rate, fees, maturity, repayment schedule, draw and completion conditions, security, and guarantees were never filed.
                </p>
                <Exhibit
                  title="Financing alternatives on the July 2025 record"
                  units="Qualitative comparison of equity and construction debt"
                  note={<>Stratellar assessment. The commitment’s pricing, repayment schedule, recourse and draw conditions remained undisclosed. The availability of a combined route on acceptable terms is also unknown. The general corporate revolver is assessed separately. See the {sourceLink("transaction", "transaction agreement §2.05")}, the {sourceLink("prospectus", "prospectus supplement")}, the {sourceLink("underwriting", "underwriting agreement, Schedules A and B")} and {sourceLink("annualFiling", "2025 Form 10-K, Notes 3 and 18")}.</>}
                >
                  <FinancingMatrix />
                </Exhibit>
                <p className={body}>
                  Much would depend on when MP had to begin repaying principal. Under the 10X offtake agreement, the first facilitation payment falls in the quarter after commercial operation begins. Had principal repayments started a year before commercial operation, a construction delay would have turned into a refinancing problem. By deferring repayments until the first full year of offtake receipts and allowing borrowing despite a delay in commissioning, a construction loan could have financed the build without a new share offering. The terms MP was offered remain undisclosed, as does the availability on acceptable terms of a smaller offering alongside part of the bank commitment.
                </p>
                <p className={body}>
                  For a chief financial officer negotiating construction finance, the timing of principal repayments relative to reliable offtake receipts in a delayed case would be decisive. The proposed draw conditions would warrant equally close scrutiny for their treatment of commissioning delays and disputes with the government counterparty. With the scope of lender recourse established, the chief financial officer could then compare the ownership cost of equity with the savings offered by debt. A sponsor without MP&rsquo;s Defense support, access to the equity market, and operating balance sheet may find that debt is the only practicable route, and would need those same terms from its lenders.
                </p>
              </section>

              <section id="tests" className={styles.finding}>
                <p className={styles.findingNumber}>Finding 5</p>
                <h2 className="article-h2 mt-2">MP’s lenders will shift from a cash requirement to earnings-based tests</h2>
                <p className="mt-5 font-display text-base leading-8">
                  As MP invested across its operations, consolidated cash and short-term investments fell from $1,830.3 million at 31 December 2025 to $1.338 billion at 30 September 2026, a decline of $492.4 million (Stratellar calculation). Over those nine months, MP spent $420.3 million on property, plant, and equipment across all its operations and received $110.9 million of price-protection payments from Defense. As consolidated figures covering MP&rsquo;s entire business, they inform an assessment of corporate liquidity; 10X expenditure and any 10X funding gap remain unquantified by these figures. In its 6 November 2026 filing, MP said it expected to invest more than $1.25 billion in 10X and to begin commissioning in 2028, and it guided to 2026 capital expenditure of $500 million to $600 million, net of awards.
                </p>
                <Exhibit
                  title="Consolidated liquid assets fell by $492.4 million"
                  units="Cash, cash equivalents and short-term investments, US dollars in millions, on a common scale from zero"
                  note={<>Both balances cover the entire company. Stratellar calculated the decline from the {sourceLink("quarterlyFiling", "consolidated balance sheets in the September 2026 Form 10-Q")}.</>}
                >
                  <ComparisonBars rows={[
                    { label: "31 December 2025", amount: 1830.3 },
                    { label: "30 September 2026", amount: 1337.9, emphasized: true },
                  ]} />
                </Exhibit>
                <p className={body}>
                  Until the financial covenant changes, MP must hold at least $500 million in unrestricted cash and Cash Equivalents, as defined in the credit agreement, at each quarter-end. A shortfall constitutes an immediate Event of Default, with no grace period or equity cure in the filed text. Earnings-based tests replace the cash requirement when MP first delivers either a compliance certificate showing at least $400 million in Consolidated EBITDA or its financial statements for the quarter ending 30 June 2027. On the ordinary filing timetable, the change occurs by 14 August 2027 or, because that date falls on a Saturday, the next Business Day (§1.07). On that timetable, the first leverage and coverage tests, at 4.00 times and 3.00 times respectively, apply at the 30 September 2027 quarter-end.
                </p>
                <p className={body}>
                  The credit agreement lets MP deduct cash from debt up to a cap and states that cap in two provisions, as 50% of Consolidated EBITDA in one and 100% in the other. As a proxy for covenant debt, Stratellar uses $1,043.1 million at 30 September 2026, its sum of $1,012.8 million of reported long-term debt principal and $30.340 million of equipment-note balances. On that proxy, and if eligible cash reaches the cap, the leverage test would be met at covenant EBITDA of about $232 million under the 50% provision or about $209 million under the 100% provision. Both figures estimate the minimum EBITDA, as defined in the credit agreement, needed to meet the leverage test under the stated assumptions. The company&apos;s actual margin of compliance, known as covenant headroom, remains unquantified. Pending legal clarification of which provision governs, Stratellar uses the higher threshold for its more cautious assessment.
                </p>
                <Exhibit
                  n="02"
                  kicker="Forward calendar"
                  title="A quarter-end cash floor applies first; on ordinary filing timing, leverage and coverage tests begin at 30 September 2027"
                  units="Dates as stated in each source; each entry is labeled by the kind of evidence behind it"
                  note={<>&ldquo;Stratellar reading&rdquo; entries are Stratellar&rsquo;s plain reading of the filed text, subject to legal review, and are not legal advice. &ldquo;Stratellar screen&rdquo; entries are break-even arithmetic on reported figures; they measure neither headroom nor compliance and forecast no results. &ldquo;Issuer expectation&rdquo; entries are MP&rsquo;s plans and may move. Sources: credit agreement §§1.01, 6.01(b), 7.11; offtake agreement §6.2; Form 10-Q for the quarter ended 30 September 2026, MD&amp;A and Note 8.</>}
                >
                  <ol role="list" className={styles.calendar}>
                    {calendar.map((c) => (
                      <li key={c.date} data-milestone={c.milestone ? "" : undefined}>
                        <span className={styles.calendarDate}>{c.date}</span>
                        <div>
                          {c.milestone && <strong className={styles.milestone}>{c.milestone}</strong>}
                          <p>{c.event}</p>
                          <span className={styles.evidenceType}>{c.kind}</span>
                        </div>
                      </li>
                    ))}
                  </ol>
                </Exhibit>
                <p className={body}>
                  Assessing whether MP can fund 10X through completion would require a dated schedule of remaining construction costs, alongside the cash available to meet them. Although the transaction agreement requires MP to provide Defense with quarterly progress and cost-to-complete reports, that schedule remains outside the public record. For now, the relevant indicators are MP&apos;s capital expenditure guidance, quarterly cash and short-term investments, reported compliance with its financial covenants, and expected commissioning date. A published project cost above the July 2025 estimate of $1.25 billion or a commissioning date beyond 2028 would point to a later or deeper low in cash balances.
                </p>
              </section>

              <section className="py-10" aria-labelledby="scope-heading">
                <h2 id="scope-heading" className="article-h2">Scope and sources</h2>
                <p className="mt-4 font-display text-base leading-8">
                  The substantive evidence cutoff is 6 November 2026, when MP filed its Form 10-Q for the quarter ended 30 September 2026. Balances are stated at 30 September 2026 or at an earlier reported date. The July 2025 decision analysis uses only what was known when MP priced. After the cutoff, Stratellar reviewed MP&rsquo;s SEC filings through 30 November 2026. The filings from 7 to 30 November 2026 include Form 4 reports of open-market share purchases by MP officers and a director and a Schedule 13G filed by D. E. Shaw, but no new financing agreement, contract disclosure, or periodic report. The review covered MP&rsquo;s third-quarter earnings release; the accompanying presentation and conference call were outside its scope. MP executives were scheduled to speak at investor conferences on 3, 9 and 11 November 2026; those remarks were not reviewed. MP&rsquo;s investor news and events pages, checked on 1 December 2026, list no other November investor presentation.
                </p>
                <p className="mt-4 font-display text-base leading-8">
                  Figures marked as Stratellar calculations, sums, derivations, or screens express arithmetic on reported figures. Forecasting falls outside their scope. Readings of the credit agreement, transaction agreement, and offtake are Stratellar&rsquo;s plain readings of filed text, parts of which are redacted. They are subject to legal review, and the open points are questions for counsel.
                </p>
                <p className="mt-4 font-display text-base leading-8">
                  Independent Stratellar research. None of MP Materials, the Department of Defense, JPMorgan, Goldman Sachs, or Morgan Stanley commissioned, sponsored, or endorsed it. The chief financial officer and credit committee perspective is an illustrative framing. Stratellar is not a registered investment adviser, and this publication is not investment, legal, or financial advice.
                </p>
                <p className="mt-4 font-display text-base leading-8">
                  This web edition is written for a general business reader. The report (PDF) governs and carries the section-level citations, the full contract analysis, and the questions for counsel. Version 1.1 of the report revises the wording of version 1.0 and adds MP&rsquo;s announcement as corroboration of J.P. Morgan&rsquo;s advisory role; its figures, exhibits, evidence cutoff, and conclusions are unchanged, and the original edition remains available.
                </p>
                <h3 className="mt-8 font-display text-base font-semibold">Selected original sources</h3>
                <ul className="mt-3 space-y-2 font-display text-sm leading-7">
                  {Object.values(sourceLinks).map((src) => (
                    <li key={src.href}>
                      <a href={src.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-paper-accent underline decoration-2 underline-offset-4 hover:text-paper-foreground">
                        {src.label}
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="mt-8 font-display text-sm leading-7 text-paper-muted">
                  Stratellar research FI003, version 1.1. Published by Stratellar LLC on 1 December 2026. Evidence cutoff 6 November 2026; SEC filings reviewed through 30 November 2026. Suggested web edition citation: Stratellar. &ldquo;{TITLE}.&rdquo; Stratellar Research FI003, 1 December 2026.
                </p>
              </section>
            </article>

            <aside className={styles.rail} aria-label="Article navigation and downloads">
              <PageContents
                items={findings.map(({ id, label }) => ({ href: `#${id}`, label }))}
                className={styles.railContents}
              />
              <h2 className="font-display text-sm font-semibold">Downloads</h2>
              <ul className="mt-3 space-y-3 font-display text-sm">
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
