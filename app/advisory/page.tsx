import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { CallBand } from "@/components/firm/call-band";
import { FirmCover } from "@/components/firm/firm-cover";
import { SeamSlot } from "@/components/firm/material";
import { FirmPlate } from "@/components/firm/firm-plate";
import { ArrowUpRight } from "@/components/home/arrow";
import { InquiryLink } from "@/components/inquiry-link";
import { AntimonyCard, HemerdonCard, SuspensionCard, TungstenCard } from "@/components/editorial/evidence-card";

export const metadata: Metadata = {
  title: "Advisory",
  description:
    "Selectively commissioned research and advisory engagements on strategic-materials regulation, public financing, competing projects, and supply disruption. Each one is scoped to a single decision and built from primary sources.",
  alternates: { canonical: "/advisory" },
};

/**
 * The four kinds of engagement. The questions show scope and the deliverables name formats; the page says so
 * once, above the list. The ids are stable anchors that other pages link to.
 */
const engagements = [
  {
    id: "regulatory",
    title: "Regulatory exposure",
    audience: "For manufacturers, procurement teams, and trade-compliance leads.",
    situation:
      "A licensing rule, export control, or suspension has changed, and you need to know which of your materials, suppliers, and shipments it reaches before the next purchase order or contract renewal.",
    questions: [
      {
        context: "We buy magnets containing dysprosium and terbium from two suppliers in China.",
        ask: "Which April 2025 rare-earth licensing requirements apply to our grades while the six October 2025 announcements are suspended through January 10, 2027?",
      },
      {
        context: "Our tungsten carbide powder ships from China to a plant in Germany.",
        ask: "Which control clauses name it, what does each require of the exporter, and what status does each carry today?",
      },
    ],
    approach: [
      "Read the operative text in the original language, clause by clause.",
      "Map each clause to the materials, items, and destinations it names.",
      "Date every status.",
      "List the points your counsel needs to confirm.",
    ],
    deliverable: {
      name: "Regulatory exposure brief",
      contents: "A clause-level table, a dated status timeline, and a list of open legal questions for counsel.",
    },
  },
  {
    id: "capital",
    title: "Public capital",
    audience: "For mining, processing, and industrial companies and their strategy and finance teams.",
    situation:
      "A project needs government money, or a competitor has just received it. An announced figure can include amounts that are not yet committed, drawable, or repayable on the terms the headline suggests.",
    questions: [
      {
        context: "We are developing a tungsten processing plant in the United Kingdom.",
        ask: "Which public instruments have financed tungsten or comparable critical-mineral projects, on what disclosed terms, and what conditions did each funder state?",
      },
      {
        context: "A competitor announced a government-backed financing for a processing project.",
        ask: "How much of the headline is committed, what conditions attach, and when does repayment begin?",
      },
    ],
    approach: [
      "Separate announcement, commitment, disbursement, and repayment from filings and agency records.",
      "Keep each instrument and currency apart.",
      "Attribute every term to the party that stated it.",
    ],
    deliverable: {
      name: "Financing map and memorandum",
      contents: "The capital stack by instrument and status, key conditions and dates, and an editable model where the terms support one.",
    },
  },
  {
    id: "competitive",
    title: "Projects and competitors",
    audience: "For corporate strategy functions, business development teams, and specialist consultancies.",
    situation:
      "You are weighing an investment, a partnership, or a market entry, and the answer depends on which announced projects will be producing material, at what stage, and with whose backing.",
    questions: [
      {
        ask: "Which rare-earth separation projects have recorded financing, permits, and construction milestones, and which rest on operator statements alone?",
      },
      {
        ask: "How does government support for tungsten mining and processing compare across the EU, the United Kingdom, and Japan, by instrument and by what has been spent?",
      },
    ],
    approach: [
      "Build the landscape project by project from filings, permits, and agency awards.",
      "Mark what an operator reports apart from what a government or a filing confirms.",
      "Compare by supply-chain stage.",
    ],
    deliverable: {
      name: "Competitive landscape",
      contents: "Project profiles, a stage-by-stage comparison, and a watch list of dated milestones that would change the picture.",
    },
  },
  {
    id: "disruption",
    title: "Supply disruption",
    audience: "For procurement, operations, and risk teams with a single-source material.",
    situation:
      "You depend on one supplier country for a material, and the board wants to know what an interruption would cost and what to do now.",
    questions: [
      {
        context: "Suppose our antimony trioxide supply stops for eight months.",
        ask: "How much inventory covers the gap, what does holding it cost, and which alternative sources could qualify in time?",
      },
      {
        context: "Our gallium comes through one trader.",
        ask: "Which restrictions sit upstream of that trader, and what is the earliest date a second origin could be under contract?",
      },
    ],
    approach: [
      "Start from the recorded controls and the sourced supply picture.",
      "Build scenarios with every assumption listed and kept apart from evidence.",
      "Test each option against cost, lead time, and qualification.",
    ],
    deliverable: {
      name: "Scenario model and decision memorandum",
      contents: "An editable spreadsheet, the options with what each depends on, and a short briefing for executives.",
    },
  },
] as const;

/** One published finding per engagement, in the evidence-card form the homepage uses. */
function WorkExample({ id }: { id: (typeof engagements)[number]["id"] }) {
  if (id === "regulatory") return <SuspensionCard label="Example · regulatory status" />;
  if (id === "capital") return <HemerdonCard label="Example · financing terms" />;
  if (id === "competitive") return <TungstenCard label="Example · project stages" />;
  return <AntimonyCard label="Example · inventory decision" />;
}

/** Published studies, one figure each, taken from the standfirsts on the research index. */
type Study = {
  href: string;
  title: string;
  figure: string;
  line: string;
  demonstrates?: (typeof engagements)[number];
};

const studies: readonly Study[] = [
  {
    href: "/research/mp-materials-10x-financing",
    title: "MP Materials chose equity to build its 10X magnet plant",
    figure: "$724.2m",
    line: "of net proceeds from MP Materials’ July 2025 share offering, tested against an expired bank construction commitment and a $275 million revolver.",
    demonstrates: engagements[1],
  },
  {
    href: "/research/second-source-traction-magnets",
    title: "Preparing a second source of EV magnets: Narva and Sumter",
    figure: "2",
    line: "magnet plants, Narva in Estonia and Sumter in South Carolina, assessed as second sources for a hypothetical Tier 1 electric-drive supplier.",
    demonstrates: engagements[3],
  },
  {
    href: "/research/china-export-control-suspension-extension",
    title: "China Extends the Suspension of Six Export-Control Announcements Through January 10, 2027",
    figure: "6",
    line: "export-control announcements suspended through January 10, 2027, while the April 2025 rare-earth licensing rules remain in force.",
    demonstrates: engagements[0],
  },
  {
    href: "/research/hemerdon-financing",
    title: "Inside Tungsten West’s £71 Million Restart Financing",
    figure: "£71m",
    line: "financing headline, of which £10 million is uncommitted borrowing.",
    demonstrates: engagements[1],
  },
  {
    href: "/research/escondida-copper",
    title: "Goldman Sachs’ Copper Outlook and BHP’s $6 Billion Escondida Decision",
    figure: "$5.4–6.3bn",
    line: "planned replacement concentrator, tested against the yearly benefit it must deliver.",
  },
  {
    href: "/research/tungsten-supply-security",
    title: "Tungsten Supply Security",
    figure: "4",
    line: "markets compared on tungsten export controls, financing, and industrial projects: China, the European Union, the United Kingdom, and Japan.",
    demonstrates: engagements[2],
  },
  {
    href: "/research/antimony-supply-resilience",
    title: "U.S. Antimony Supply Resilience, 2027–2031",
    figure: "8 months",
    line: "of interrupted antimony supply, modeled for a hypothetical defense manufacturer.",
    demonstrates: engagements[3],
  },
];

const steps = [
  ["Brief", "Email a few lines: the decision, the materials and jurisdictions, and your timing."],
  [
    "Scope",
    "You receive a proposed scope: the question, the sources, the deliverable, and the timetable. Briefs outside what Stratellar takes on are declined.",
  ],
  ["Agreement", "Terms are set in writing before work begins."],
  [
    "Delivery",
    "The analysis arrives with a source appendix, ready to hand to your counsel and advisers. Evidence, issuer statements, assumptions, and scenarios are labeled separately.",
  ],
] as const;

export default function AdvisoryPage() {
  return (
    <div data-flush-footer>
      <FirmCover
        kicker="Advisory"
        title="Research for one strategic-materials decision."
        standfirst="Stratellar takes on a small number of research engagements for companies with a decision that turns on strategic-materials policy, public financing, or a competitor’s project. Each one is scoped to a single question and delivered with every claim tied to the document behind it."
        actions={
          <>
            <InquiryLink kind="advisory" label="Send a brief" primary />
            <a href="#engagements" className="onward">
              See the four engagement types <ArrowUpRight className="home-arrow" />
            </a>
          </>
        }
        bed={<SeamSlot bed="seam" priority />}
        bedBleed
        display
      />

      <section id="engagements" aria-labelledby="engagements-heading" className="scroll-mt-24 bg-background">
        <Container width="wide" className="sec">
          <div className="sec-head">
            <h2 id="engagements-heading">Four kinds of engagement</h2>
            <a href="#scoping" className="onward">From brief to delivery <ArrowUpRight className="home-arrow" /></a>
          </div>
          <div className="sec-split">
            <p className="sec-note">
              The questions below are illustrative, written to show scope. The deliverables are representative formats. The examples come from published studies.
            </p>
            <div id="research-support" className="min-w-0 scroll-mt-24">
              <h3 className="font-display text-base font-medium text-foreground">
                Research support for consultancies
              </h3>
              <p className="sec-note mt-2">
                A consultancy or intelligence platform can commission any of the four as research support for its own
                analysis, delivered under the same sourcing standard and scoped the same way.
              </p>
            </div>
          </div>

          <div className="rows mt-12" data-pin="">
            {engagements.map((e) => (
              <article key={e.id} id={e.id} aria-labelledby={`${e.id}-heading`} className="scroll-mt-24">
                <div className="min-w-0">
                  <h3 id={`${e.id}-heading`} className="row-title">{e.title}</h3>
                  <p className="sec-note mt-3 max-w-[26rem]">{e.audience}</p>
                  <p className="sec-body mt-6 max-w-[30rem]">{e.situation}</p>
                </div>
                <div className="min-w-0">
                  <ul role="list" className="m-0 list-none p-0">
                    {e.questions.map((q) => (
                      <li key={q.ask} className="row-ask">
                        {"context" in q ? <span className="row-context">{q.context}</span> : null}
                        <span className="row-question">{q.ask}</span>
                      </li>
                    ))}
                  </ul>
                  <dl className="ledger mt-8">
                    <div>
                      <dt>Approach</dt>
                      <dd>
                        <ul role="list" className="ledger-lines">
                          {e.approach.map((line) => (
                            <li key={line}>{line}</li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                    <div>
                      <dt>Deliverable</dt>
                      <dd>
                        <strong className="ledger-name">{e.deliverable.name}</strong>
                        <span className="block">{e.deliverable.contents}</span>
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-8 max-w-[30rem]">
                    <WorkExample id={e.id} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section id="studies" aria-labelledby="studies-heading" className="on-seam slate-step scroll-mt-24">
        <Container width="wide" className="pb-14 pt-[calc(var(--throw)+3.5rem)] sm:pb-24 sm:pt-[calc(var(--throw)+6rem)]">
          <div className="sec-split">
            <div className="min-w-0">
              <p className="kicker">Published research</p>
              <h2 id="studies-heading" className="call-title">Seven published studies show the standard</h2>
            </div>
            <p className="standfirst max-w-xl lg:self-end">
              Stratellar’s published studies are independent research, written from public sources and free to read.
              Each shows the standard of sourcing an engagement of that kind would carry.
            </p>
          </div>

          <ul role="list" className="slate-studies">
            {studies.map((s) => (
              <li key={s.href} className="seam-rule">
                <p className="fig-md m-0 whitespace-nowrap">{s.figure}</p>
                <p className="seam-quiet m-0 max-w-[34rem] font-display text-base leading-7">{s.line}</p>
                <h3 className="font-display text-xl font-medium leading-7">
                  <Link href={s.href} className="link-quiet inline-block py-1">{s.title}</Link>
                </h3>
                <p className="seam-quiet m-0 font-display text-[0.9375rem] italic leading-6">
                  {s.demonstrates ? (
                    <>
                      Shows{" "}
                      <a href={`#${s.demonstrates.id}`} className="link-quiet inline-block py-1">
                        {s.demonstrates.title.toLowerCase()}
                      </a>
                    </>
                  ) : (
                    "Shows how one investment case is tested"
                  )}
                </p>
              </li>
            ))}
          </ul>

          <p className="seam-rule m-0 pt-4">
            <Link href="/research" className="onward">All research <ArrowUpRight className="home-arrow" /></Link>
          </p>
        </Container>
      </section>

      <section id="scoping" aria-labelledby="scoping-heading" className="scroll-mt-24 bg-card">
        <Container width="wide" className="sec" >
          <div className="sec-head">
            <h2 id="scoping-heading">From brief to delivery</h2>
          </div>
          <div className="sec-split">
            <div className="min-w-0">
              <p className="sec-body">
                Each engagement is scoped individually against the decision, available evidence, and delivery capacity.
                Stratellar applies its published research methods to the agreed question.
              </p>
              <ol role="list" className="status-rail mt-10">
                {steps.map(([name, text], i) => (
                  <li key={name}>
                    <strong>
                      <span className="sr-only">Step {i + 1}: </span>
                      {name}
                    </strong>
                    <span className="max-w-[34rem]" style={{ color: "var(--fg)" }}>{text}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="min-w-0">
              <FirmPlate photo="bingham-canyon" frame="aspect-[3/2]" sizes="(min-width: 64rem) 34rem, 100vw" limits />
            </div>
          </div>

          <p id="boundaries" className="mt-14 max-w-[40rem] scroll-mt-24 border-t border-border-strong pt-8 font-display text-base leading-7 text-foreground">
            Stratellar provides research and analysis. Legal, investment, engineering, lobbying, and transaction
            advice stays with your licensed advisers. The{" "}
            <Link href="/methodology" className="link-quiet">methodology</Link> sets out how entries are sourced,
            translated, classified, and counted.
          </p>
        </Container>
      </section>

      <CallBand
        id="advisory-call"
        kicker="Advisory"
        title="What decision are you facing?"
        body="A short email is enough to begin."
        kind="advisory"
        label="Send a brief"
        note="Leave out anything confidential in a first message."
        above="card"
        step="left"
      >
        <Link href="/intelligence" className="link-quiet inline-flex min-h-11 items-center">
          Data licensing
        </Link>
      </CallBand>
    </div>
  );
}
