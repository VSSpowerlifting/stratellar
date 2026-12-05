import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { ArrowUpRight } from "@/components/home/arrow";
import { ResearchCover } from "@/components/editorial/research-cover";

export const metadata: Metadata = {
  title: "Research",
  description: "Source-linked original research from Stratellar.",
};

/* Shared presentation: the newest study leads, the rest follow as a dated list with their covers. */
const meta = "study-meta";
const category = "text-accent";
const card = "";
const cardTitle = "";
const cardStandfirst = "study-standfirst";
const titleLink = "";

export default function ResearchIndex() {
  return (
    <div data-flush-footer>
      <article className="study-cover settle">
        <div className="study-cover-text">
          <h1>Research</h1>
          <div className={meta}><p className={category}>Strategy &amp; Finance</p><p className="date">1 December 2026</p><p>Stratellar</p></div>
          <h2><Link href="/research/mp-materials-10x-financing" className={titleLink}>How MP Materials is financing America’s rare-earth magnet ambitions</Link></h2>
          <p className="study-standfirst">MP Materials expects to invest more than $1.25 billion in 10X, its second U.S. rare-earth magnet plant. After replacing its original construction financing commitment with a share offering and revolving credit facility in 2025, MP faces changing lending conditions as it works toward production.</p>
        </div>
        <ResearchCover data-cover="mp-materials-10x-financing" data-frame="lead" sizes="(min-width: 1024px) 57vw, 100vw" priority />
      </article>

      <Container width="wide" className="pb-14 sm:pb-20">
        <div>
          <div className="study-list">
            <article className={card}>
              <ResearchCover data-cover="second-source-traction-magnets" />
              <div>
                <div className={meta}><p className={category}>Strategy &amp; Finance</p><p>30 November 2026</p><p>Stratellar</p></div>
                <h2 className={cardTitle}><Link href="/research/second-source-traction-magnets" className={titleLink}>Preparing a second source of EV magnets: Narva and Sumter</Link></h2>
                <p className={cardStandfirst}>New plants in Estonia and South Carolina could provide a second source of traction-motor magnets for 2028. A hypothetical Tier 1 supplier should retain its existing supplier for the 2027 launch and decide by 31 March 2027 whether to fund qualification of either new plant.</p>
              </div>
            </article>

            <article className={card}>
              <ResearchCover data-cover="china-export-control-suspension-extension" />
              <div>
                <div className={meta}><p className={category}>Policy Research</p><p>November 9, 2026</p><p>Stratellar</p></div>
                <h2 className={cardTitle}><Link href="/research/china-export-control-suspension-extension" className={titleLink}>China Extends the Suspension of Six Export-Control Announcements Through January 10, 2027</Link></h2>
                <p className={cardStandfirst}>On November 9, China continued the suspension of six October 2025 export-control announcements through January 10, 2027. The April rare-earth controls and a separate U.S.-directed measure follow different schedules.</p>
              </div>
            </article>

            <article className={card}>
              <ResearchCover data-cover="escondida-copper" />
              <div>
                <div className={meta}><p className={category}>Strategy &amp; Finance</p><p>5 November 2026 cutoff</p><p>Stratellar</p></div>
                <h2 className={cardTitle}><Link href="/research/escondida-copper" className={titleLink}>Goldman Sachs’ Copper Outlook and BHP’s $6 Billion Escondida Decision</Link></h2>
                <p className={cardStandfirst}>How Goldman Sachs&apos; 2027 copper outlook could affect BHP&apos;s earnings, and how much value the company&apos;s planned $5.4–6.3 billion replacement processing plant at Escondida would need to deliver.</p>
              </div>
            </article>

            <article className={card}>
              <ResearchCover data-cover="hemerdon-financing" />
              <div>
                <div className={meta}>
                  <p className={category}>Strategy &amp; Finance</p>
                  <p>5 November 2026</p>
                  <p>Stratellar</p>
                </div>
                <h2 className={cardTitle}>
                  <Link href="/research/hemerdon-financing" className={titleLink}>
                    Inside Tungsten West&apos;s £71 Million Restart Financing
                  </Link>
                </h2>
                <p className={cardStandfirst}>
                  Of Tungsten West&apos;s £71 million financing package, £10 million represents potential borrowing that remains uncommitted. As Hemerdon returns to production, the core loan brings a deadline for repayment or refinancing.
                </p>
              </div>
            </article>

            <article className={card}>
              <ResearchCover data-cover="antimony-supply-resilience" />
              <div>
                <div className={meta}>
                  <p className={category}>Strategy &amp; Finance</p>
                  <p>4 November 2026</p>
                  <p>Stratellar</p>
                </div>
                <h2 className={cardTitle}>
                  <Link href="/research/antimony-supply-resilience" className={titleLink}>
                    U.S. Antimony Supply Resilience, 2027–2031
                  </Link>
                </h2>
                <p className={cardStandfirst}>
                  An inventory and sourcing model for a hypothetical defense manufacturer facing an eight-month antimony supply interruption.
                </p>
              </div>
            </article>

            <article className={card}>
              <ResearchCover data-cover="tungsten-supply-security" />
              <div>
                <div className={meta}>
                  <p className={category}>Policy Research</p>
                  <p>3 November 2026</p>
                  <p>Stratellar</p>
                </div>
                <h2 className={cardTitle}><Link href="/research/tungsten-supply-security" className={titleLink}>Tungsten Supply Security</Link></h2>
                <p className={cardStandfirst}>From UK mine financing to Japanese processing grants, a look at how four markets are trying to secure tungsten supply.</p>
              </div>
            </article>
          </div>
        </div>
      </Container>

      <section aria-labelledby="commission-heading" className="on-seam slate-step">
        <Container width="wide">
          <div className="grid gap-8 pb-14 pt-[calc(var(--throw)+3.5rem)] sm:pb-20 sm:pt-[calc(var(--throw)+5rem)] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-x-[clamp(2rem,6vw,6rem)]">
            <div className="min-w-0">
              <p className="kicker">Advisory</p>
              <h2 id="commission-heading" className="call-title">Research for one strategic-materials decision.</h2>
            </div>
            <div className="min-w-0">
              <p className="standfirst max-w-xl">Selectively commissioned research and advisory engagements, scoped to one decision.</p>
              <Link href="/advisory" className="onward mt-3">Scoped work <ArrowUpRight className="home-arrow" /></Link>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
