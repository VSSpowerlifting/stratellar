import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeading } from "@/components/ui/container";
import {
  confidenceLabels,
  enSourceLabels,
  framingCategoryLabels,
  jurisdictionLabels,
  mechanismLabels,
  policyStatusLabels,
  sectorLabels,
} from "@/lib/labels";
import {
  EN_SOURCES,
  FRAMING_CATEGORIES,
  MECHANISMS,
  POLICY_STATUSES,
  SECTORS,
  SOURCE_CONFIDENCE,
} from "@/lib/types";
import type { JurisdictionCode } from "@/lib/types";
import { site } from "@/lib/site";
import { formatDate } from "@/lib/format";
import { getAllControlMeasures, getAllEvents, getAllFinancialCommitments, getAllFramingClaims, getDatasetSummary } from "@/lib/data";
import {
  capitalSourceLabels,
  controlStatusLabels,
  financialStatusLabels,
  valueRoleLabels,
} from "@/lib/labels";
import { CAPITAL_SOURCES, CONTROL_STATUSES, FINANCIAL_STATUSES, VALUE_ROLES } from "@/lib/types";
import { VALUE_ROLE_DEFS, CAPITAL_SOURCE_DEFS, FINANCIAL_STATUS_DEFS, CONTROL_STATUS_DEFS } from "@/lib/capital-vocabulary";

export const metadata: Metadata = {
  title: "Methodology",
  description:
    "Scope, source hierarchy, translation policy, label definitions, how framing is assigned, limitations, and version history.",
};

const TOC = [
  ["scope", "Scope and research boundaries"],
  ["sources", "Source hierarchy"],
  ["translation", "Translation policy"],
  ["provenance", "Provenance and coverage"],
  ["labels", "Label definitions"],
  ["framing-method", "How framing is assigned"],
  ["capital-counting", "Capital & Control: counting rules"],
  ["limitations", "Limitations & disclaimer"],
  ["versions", "Version history"],
] as const;

const DEFS: Record<string, Record<string, string>> = {
  policyStatus: {
    active: "The measure is in effect now.",
    suspended: "Adopted but paused; it can resume.",
    proposed: "Announced or drafted, not yet in force.",
    superseded: "Replaced by a later measure.",
    in_force: "A standing law or regulation in continuing effect.",
    unclear: "Status not established from the available sources.",
    ended: "Concluded, withdrawn or expired with no continuing effect and nothing replacing it — for example a trade investigation that ended without an order.",
  },
  mechanism: {
    export_control: "Restriction on exporting specified items.",
    dual_use_license: "Licensing for items with civilian and military uses.",
    catalogue_listing: "Addition of items to a control or prohibition catalogue.",
    designation: "Official labelling of a material as critical or strategic.",
    supply_chain_security: "A law or rule that secures supply chains.",
    countermeasure: "A measure framed or used as a response to another state's action.",
    customs_enforcement: "Border and customs enforcement of controls.",
    funding: "Subsidy, grant or financing to build capacity.",
    stockpiling: "Building or releasing strategic stocks.",
    offtake_agreement: "A commitment to purchase output, often with a price floor.",
    investment_screening: "Review or restriction of inbound/outbound investment.",
    trade_action: "A tariff, truce or other trade measure affecting the materials.",
  },
  sector: {
    defense: "Defense and military systems.",
    semiconductor: "Chips and semiconductor manufacturing.",
    energy: "Power generation and the grid, including wind.",
    battery: "Batteries and EV supply chains.",
    industrial: "General industrial and manufacturing use.",
  },
  confidence: {
    primary: "The government document or official announcement in its original language.",
    official_translation:
      "An English rendering of a primary document — official, or a faithful institutional translation.",
    government_media:
      "State or government-affiliated outlets; treated as the actor's own voice, not neutral reporting.",
    secondary: "Legal commentary, analysis and news used to corroborate facts.",
  },
  framing: {
    national_security: "Justified as protecting national security or defense.",
    economic_security:
      "Justified as protecting economic security or industrial competitiveness.",
    supply_chain_resilience:
      "Justified as securing or diversifying supply — de-risking.",
    leverage_retaliation: "Framed as leverage, retaliation or a countermeasure.",
    resource_environmental:
      "Justified by resource conservation or environmental protection.",
    anti_smuggling:
      "Justified as preventing smuggling or preserving enforcement integrity.",
    allied_coordination: "Justified by coordination with allies or friend-shoring.",
    compliance_modernization:
      "Framed as aligning rules with international norms or dual-use compliance.",
  },
  enSource: {
    official: "The issuing government's own English.",
    self: "A non-official translation — this project's, or a cited institutional translation.",
    na: "The source is already in English; no translation is involved.",
  },
};

function DefList({ items }: { items: [string, string][] }) {
  return (
    <dl className="mt-3 divide-y divide-border border-y border-border-strong">
      {items.map(([term, def]) => (
        <div
          key={term}
          className="grid gap-1 py-2.5 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-4"
        >
          <dt className="font-display text-sm font-semibold">{term}</dt>
          <dd className="leading-7 text-muted">{def}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Long reference material stays in the page (and in its text) but opens on request. */
function Disclosure({ label, open, children }: { label: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="section-disclosure group border-y border-border" open={open}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-display text-sm font-medium text-foreground hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
        <span aria-hidden className="inline-block text-faint transition-transform group-open:rotate-90 motion-reduce:transition-none">›</span>
        {label}
      </summary>
      <div className="space-y-3 pb-4 pt-1">{children}</div>
    </details>
  );
}

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="scroll-mt-24 border-t border-border-strong pt-4 font-display text-xl font-semibold leading-snug tracking-tight sm:text-[1.375rem]">
      {children}
    </h2>
  );
}

/**
 * Coverage sentences on this page are derived, never typed in. Hand-written
 * counts here have gone stale twice as the corpus grew, and a stale count on
 * the methodology page is a truth-in-labeling failure, not a cosmetic one.
 */
function coverageShape() {
  const events = getAllEvents();
  const summary = getDatasetSummary();
  const byActor = new Map<JurisdictionCode, number>();
  for (const e of events) byActor.set(e.jurisdiction, (byActor.get(e.jurisdiction) ?? 0) + 1);
  const ranked = [...byActor.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const fewest = ranked[ranked.length - 1][1];
  const thinnest = ranked.filter(([, n]) => n === fewest).map(([j]) => jurisdictionLabels[j]);
  const anchoredIds = new Set(getAllFramingClaims().map((f) => f.eventId));
  const anchored = events.filter((e) => anchoredIds.has(e.id)).length;
  return { summary, ranked, fewest, thinnest, anchored };
}

/** "A", "A and B", "A, B and C" — so a derived sentence still reads as English. */
function listSentence(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export default function MethodologyPage() {
  const { summary, ranked, fewest, thinnest, anchored } = coverageShape();
  return (
    <Container className="py-12">
      <PageHeading
        title="Methodology"
        lead="How entries are sourced, translated, classified and counted, and what the evidence does not establish."
      />

      <section aria-labelledby="reading-evidence" className="mt-8 border-b border-border-strong pb-6">
        <h2 id="reading-evidence" className="font-display text-xl font-semibold tracking-tight">Reading the evidence</h2>
        <div className="mt-5 grid gap-x-8 gap-y-6 text-[0.9375rem] leading-7 text-muted md:grid-cols-3">
          <div><h3 className="font-display text-sm font-semibold text-foreground">Attribution</h3><p className="mt-2">Follow the original document and quoted passage. A government rationale and an issuer&apos;s activity report have different evidentiary roles.</p><a href="#sources" className="research-text-link">Source hierarchy</a></div>
          <div><h3 className="font-display text-sm font-semibold text-foreground">Status</h3><p className="mt-2">An announcement, binding agreement, payment and industrial observation are separate. Programme ceilings and recipient awards have different financial roles.</p><a href="#capital-counting" className="research-text-link">Financial counting rules</a></div>
          <div><h3 className="font-display text-sm font-semibold text-foreground">Uncertainty</h3><p className="mt-2">Unknown dates remain explicit. Coverage varies by jurisdiction, and causal relationships require evidence beyond shared materials or timing.</p><a href="#limitations" className="research-text-link">Limits of the evidence</a></div>
        </div>
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-44 lg:self-start">
          <nav aria-label="Methodology sections" className="border-l border-border font-display text-sm">
            {TOC.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className="-ml-px flex min-h-9 items-center border-l border-transparent px-3 py-1 text-muted transition-colors hover:border-foreground hover:text-foreground"
              >
                {label}
              </a>
            ))}
          </nav>
        </aside>

        <div className="max-w-3xl space-y-12 leading-7 text-foreground">
          <section className="space-y-3">
            <H2 id="scope">Scope of the tracker</H2>
            <p>
              This database tracks <strong>policy instruments and official framing</strong>:
              the export controls, licensing regimes, critical-mineral designations,
              supply-chain-security laws, funding, stockpiling and offtake measures
              governments use around rare earths and adjacent strategic materials —
              and the language each government uses to justify them.
            </p>
            <p>
              The comparative unit is a documented measure, financial instrument
              or reported industrial observation. Research coverage varies by
              jurisdiction, while comparisons of policy effects require
              evidence beyond a shared date or material.
            </p>
            <p>
              The tracker covers policy instruments and reported implementation.
              Independent market-price forecasts, reserve and tonnage estimates,
              supply-risk scores and original commodity-market projections fall
              outside its remit. Where market-share figures appear — for
              example, that China processes roughly 90% of rare earths — they are
              cited context drawn from bodies such as the IEA and USGS, not original
              estimates. Published price series from the World Bank, the IMF and the
              USGS appear separately on the{" "}
              <Link href="/markets" className="link-quiet">
                Markets
              </Link>{" "}
              page, as each publisher releases them. They are not part of the policy data
              and are not linked to individual measures.
            </p>
            <p>
              The one kind of figure it does record is a term of a policy
              instrument: a number that a government states, or that a binding
              filing sets out, as part of the measure itself — a price floor written
              into an agreement, a tax-offset percentage, a capacity covenant, a
              contract term. Such a term is recorded only when it can be cited
              precisely. These values describe the instrument’s stated terms.
            </p>
            <p>
              Scope is deliberately bounded: {summary.jurisdictions} actors, a
              rare-earth-centred material set, and events from {site.scopeStart}{" "}
              forward. The bounded sample supports direct source verification for each entry. Some entries carry
              no material at all: a framework statute names none of its own, and an
              instrument may name minerals that fall outside this material set. Both
              are recorded as an empty scope and said so on the entry, rather than
              being filled in from the measures issued under them.
            </p>

            <div className="space-y-3 pt-2">
              <h3
                id="capital-control"
                className="scroll-mt-20 font-display text-sm font-semibold text-muted"
              >
                Capital &amp; Control
              </h3>
              <p>
                Version 0.5 extends the model so that one announcement can hold the
                separate financial instruments and control measures inside it. The
                event stays the unit of announcement and citation. Beneath it, a{" "}
                <strong>financial commitment</strong> (ids beginning{" "}
                <code className="font-mono text-faint">fin-</code>) records one
                instrument, such as a grant, loan, equity stake, price floor or
                program envelope, and a <strong>control measure</strong> (ids
                beginning <code className="font-mono text-faint">ctl-</code>) records
                one operative clause of an export, import, investment or domestic
                control. Commodity-market forecasts are handled separately from the policy tracker.
              </p>
              <Disclosure label="Data model and field rules">
              <ul className="space-y-2 text-muted">
                <li>
                  · Original currency is authoritative. An amount is kept as the
                  source states it, with its currency and any qualifier such as
                  &ldquo;up to&rdquo;. Amounts retain their original currency and qualifiers; published
                  totals are grouped by currency.
                </li>
                <li>
                  · Financial instruments retain separate value roles. Loans, equity,
                  tax credits and price floors are displayed and counted under
                  their respective instrument categories.
                </li>
                <li>
                  · A commitment records how it relates to larger ones: it can be
                  part of a reserve or package, drawn from a facility or program
                  envelope, or both at once. An amount is never counted both on its
                  own and inside a commitment it is linked to.
                </li>
                <li>
                  · Private financing, a recipient&apos;s own funds and total project
                  cost are recorded so they can be kept apart. None of them is
                  presented as public support.
                </li>
                <li>
                  · Announced, authorized, contracted and disbursed money are
                  different stages, and a project under construction is not an
                  operational one. Each status carries the date and the source that
                  support it.
                </li>
                <li>
                  · Each important field names the source that supports it. Where the
                  sources do not state something, the field is left empty rather
                  than inferred.
                </li>
                <li>
                  · A company&apos;s binding securities filing, or a recipient&apos;s
                  own official disclosure, can support contract, financing, capacity
                  or implementation facts that it states directly. It cannot, on its
                  own, establish a government&apos;s rationale or framing, a status
                  the government has not stated, a speculative valuation, a
                  market-price estimate or an unsupported projection. What it
                  supports stays visibly attributed to the company, not to the
                  government.
                </li>
                <li>
                  · A control clause whose status differs from the rest of its
                  instrument — one limb in force, another suspended — is recorded on
                  its own, so one entry never hides a conflict.
                </li>
                <li>
                  · There is no synthetic economic-security score, index or ranking,
                  and none will be added.
                </li>
              </ul>
              <p>
                The dataset now holds {summary.financialCommitments} financial
                commitments and {summary.controlMeasures} control clauses, across{" "}
                {new Set([...getAllFinancialCommitments(), ...getAllControlMeasures()].map((r) => r.eventId)).size}{" "}
                events, each verified field by field against its sources. They are
                browsable on <Link href="/capital" className="link-quiet">Capital</Link>,{" "}
                <Link href="/controls" className="link-quiet">Controls</Link> and{" "}
                <Link href="/interplay" className="link-quiet">Capital × Control</Link>; how
                figures are added up is set out under{" "}
                <a href="#capital-counting" className="link-quiet">counting rules</a>.
              </p>
              </Disclosure>
            </div>

            <div className="space-y-3 pt-2">
              <h3
                id="capital-intelligence"
                className="scroll-mt-20 font-display text-sm font-semibold text-muted"
              >
                Capital intelligence: who, what and under which scheme
              </h3>
              <p>
                Version 0.6 adds the parties and undertakings the instruments connect, as
                registries the financial rows point to. An <strong>organization</strong>{" "}
                (<code className="font-mono text-faint">org-</code>) is a provider, recipient,
                sponsor or holder: a government body, public financier, joint vehicle,
                company, project company or bank. A <strong>project</strong>{" "}
                (<code className="font-mono text-faint">prj-</code>) is one physical
                undertaking, such as a mine, a refinery or a magnet plant. A{" "}
                <strong>programme</strong> (<code className="font-mono text-faint">prg-</code>)
                is a named scheme that awards, lends, credits, reserves or designates. A{" "}
                <strong>project designation</strong> (<code className="font-mono text-faint">dsg-</code>)
                records a project recognized under a designation scheme, such as an EU
                strategic project under the Critical Raw Materials Act.
              </p>
              <Disclosure label="Registry and derivation rules">
              <ul className="space-y-2 text-muted">
                <li>
                  · Registry entries are factual claims like any other. An
                  organization&apos;s name, kind, country, government and parent bodies
                  each name the source that states them.
                </li>
                <li>
                  · A renamed body keeps one entry and lists its other names, so its
                  portfolio does not split in two.
                </li>
                <li>
                  · A portfolio rolls up from an office to the department it is part of.
                  It does not roll up from a joint vehicle to the bodies that set it up:
                  a joint vehicle&apos;s money is not its founders&apos; money, and the
                  public share of it is not stated.
                </li>
                <li>
                  · A registry entry holds no money. Capital stacks, portfolios,
                  co-investment and flows are derived from the financial rows under the
                  same counting rules, one value role at a time and one currency at a
                  time. There is no grand stack total, no public-share percentage, no
                  leverage ratio and no programme utilisation rate.
                </li>
                <li>
                  · A designation confers standing, not money, and never enters a sum.
                  Where a designation publishes expected investment, that is total
                  project cost and is not recorded as support.
                </li>
                <li>
                  · Each control clause records the kind of item it covers (goods,
                  equipment, technology) and the supply-chain stages those items belong
                  to. Controlling exports of separation technology places the item at the
                  separation stage; it does not mean the clause restricts separation
                  itself. End-use restrictions, customs enforcement, divestiture orders
                  and suspensions define no items of their own and carry neither.
                  China&apos;s licensing controls under its 2024 Dual-Use Items Export
                  Control List record no stage, so stage views show the earlier gallium,
                  germanium, antimony, superhard-materials and graphite controls they
                  replaced, revoked from 1 December 2024. Other clauses record no stage
                  where the covered items fall outside the tracked materials or are listed
                  only in an annex that has not been coded.
                </li>
                <li>
                  · Whether money stays at home or goes abroad is read from the funded
                  row&apos;s stated location, or its project&apos;s, against the
                  provider&apos;s home territory: the member states for the EU, and the
                  United Kingdom as GB. Where no location is stated, the row is counted
                  as location not stated, never guessed.
                </li>
              </ul>
              </Disclosure>
            </div>
          </section>

          <section className="space-y-3">
            <H2 id="sources">Source hierarchy</H2>
            <p>
              Entries are graded by a four-tier confidence hierarchy, shown as a badge
              on every source. Higher tiers are preferred; where an entry currently
              rests on a lower tier, that is visible in the badge, and upgrading it is
              tracked work.
            </p>
            <DefList
              items={SOURCE_CONFIDENCE.map((c) => [
                confidenceLabels[c],
                DEFS.confidence[c],
              ])}
            />
          </section>

          <section className="space-y-3">
            <H2 id="translation">Translation policy</H2>
            <p>
              Official English is preferred wherever the issuing body publishes one.
              Where it does not, every translated field is marked by provenance:
            </p>
            <DefList
              items={EN_SOURCES.map((e) => [enSourceLabels[e], DEFS.enSource[e]])}
            />
            <p>
              Only short passages are quoted, always alongside or linked to the
              original. The original-language text is retained; nothing is paraphrased
              into a quotation.
            </p>
          </section>

          <section className="space-y-3">
            <H2 id="provenance">Provenance and coverage</H2>
            <p>
              Sources are cited in their original language, with an English
              translation where the issuing body does not publish its own. Every
              source is labelled with its provenance and a confidence level — the
              four tiers set out above — so the basis for each entry is visible.
            </p>
            <p>
              Stratellar combines language-model-assisted research with primary-source
              verification and human editorial oversight.
            </p>
            <p>
              Coverage is multi-actor by design: it follows the whole contest across
              the tracked governments — the incumbent producer-processor and the
              states working to diversify away from it — rather than any single
              country&apos;s measures in isolation.
            </p>
          </section>

          <section className="space-y-5">
            <H2 id="labels">Label definitions</H2>
            <p>
              There are no numeric scores anywhere in the model. Every classification
              is one of the categorical labels below.
            </p>
            <Disclosure label="Policy status, mechanism, sector and source labels">
            <div>
              <h3 className="font-display text-sm font-semibold text-muted">
                Policy status
              </h3>
              <DefList
                items={POLICY_STATUSES.map((s) => [
                  policyStatusLabels[s],
                  DEFS.policyStatus[s],
                ])}
              />
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold text-muted">
                Mechanism
              </h3>
              <DefList
                items={MECHANISMS.map((m) => [mechanismLabels[m], DEFS.mechanism[m]])}
              />
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold text-muted">
                Material sensitivity (sectors)
              </h3>
              <DefList
                items={SECTORS.map((s) => [sectorLabels[s], DEFS.sector[s]])}
              />
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold text-muted">
                Framing category
              </h3>
              <DefList
                items={FRAMING_CATEGORIES.map((c) => [
                  framingCategoryLabels[c],
                  DEFS.framing[c],
                ])}
              />
            </div>
            </Disclosure>
          </section>

          <section className="space-y-3">
            <H2 id="framing-method">How framing is assigned</H2>
            <p>
              A framing category is assigned to an event <strong>only</strong> from a
              quoted passage in the source — never inferred from context, headlines or
              analyst interpretation. This is the project&apos;s central commitment.
            </p>
            <ul className="space-y-2 text-muted">
              <li>
                · Every framing claim carries a short quote in the original language,
                its translation, the translation provenance, and a source that
                resolves to the document the quote came from.
              </li>
              <li>
                · If no such anchor exists yet, the event&apos;s framing is left
                &ldquo;Not yet coded&rdquo; rather than guessed — you will see this on
                several events.
              </li>
              <li>
                · Categories are multi-select: one passage can carry more than one
                label when the text supports it.
              </li>
              <li>
                · Readings the source does not state in its own words — for example,
                that a control is &ldquo;retaliation&rdquo; — live in the event&apos;s
                analytical-significance note, not in a framing label attributed to the
                actor.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <H2 id="capital-counting">Capital &amp; Control: counting rules</H2>
            <p>
              Every figure on the Capital and Controls pages, in the summary API and in
              the exports is derived by one module from the seed records, under these
              rules. They exist because the commonest error in public reporting on
              industrial policy is adding up numbers that are not the same kind of
              thing.
            </p>
            <Disclosure label="The counting rules" open>
            <ul className="space-y-2 text-muted">
              <li>
                · <strong className="text-foreground">Per currency, never converted.</strong> Totals are
                shown separately for each currency the sources use. No exchange rate is applied anywhere.
              </li>
              <li>
                · <strong className="text-foreground">One value role at a time.</strong> Only rows whose
                value role is &ldquo;commitment&rdquo; are ever summed. Envelopes, appropriations and
                lending authorities are listed, never totalled: two envelopes can share a drawdown (the
                Australian Reserve&apos;s A$1 billion for transactions is both part of the Reserve and
                drawn from the Critical Minerals Facility), and an envelope is not money committed to
                anyone.
              </li>
              <li>
                · <strong className="text-foreground">One instrument at a time.</strong> Within a currency,
                each instrument has its own sums: grants, loans, equity and loan guarantees are never added
                into one figure, because a
                guaranteed loan, a grant and a shareholding are different promises. Rows whose instrument the
                sources do not name, and packages that combine instruments without a split, are listed with
                their own figures and never summed, since adding them could add a loan to a grant unseen.
                Version 0.5 printed one sum per currency across instruments, contrary to this rule; version
                0.6 corrects it.
              </li>
              <li>
                · <strong className="text-foreground">Ended commitments are not money.</strong> A
                commitment whose current status is withdrawn or lapsed is listed as ended and left out of
                every sum. It is also not capital in any count derived from it: it backs no project, adds no
                government or provider to a stack, is no flow and no co-investment, and is counted only as
                ended. An ended package does not hide its parts: a part that is still standing counts as a
                row of its own.
              </li>
              <li>
                · <strong className="text-foreground">A status the source does not give is not &ldquo;not yet
                binding&rdquo;.</strong> A commitment with an amount whose current status is &ldquo;not
                stated&rdquo; is neither binding nor not yet binding: it is listed with its own figure, counted
                apart, and never summed. Version 0.5 read it as not yet binding; version 0.6 changes this to match the
                one for an instrument the source does not name. Such a row also does not hide its parts.
              </li>
              <li>
                · <strong className="text-foreground">No part is counted with its package.</strong> A row
                that is part of, or drawn from, another row in the same currency is left out of the sums and
                named beside them, whatever either row&apos;s instrument, when that other row is itself
                summed. If it is not (it ended, states no amount or no status), it does not suppress the row. If two counted rows were ever to share a descendant, the total for that
                currency is withheld and the overlap shown instead. The JSON summary says so in a
                machine-readable way: that currency&apos;s entry has <code className="font-mono text-xs">status: &quot;withheld&quot;</code>{" "}
                and its sums are <code className="font-mono text-xs">null</code>, never zero or partial.
              </li>
              <li>
                · <strong className="text-foreground">One project attribution at a time.</strong>{" "}
                A row&apos;s <code className="font-mono text-xs">projectId</code> means its amount can be
                attributed to that one project. When a source states one unsplit amount supports several
                identifiable projects, <code className="font-mono text-xs">associatedProjectIds</code> records
                those links without allocating the money among them. A shared row is shown on each linked
                project for provenance but is excluded from that project&apos;s capital stack, backers,
                co-investment and project-level totals. If a later source gives a real allocation, the
                allocated child rows can be recorded as parts of the package instead.
              </li>
              <li>
                · <strong className="text-foreground">Counts fold a part only where its package covers it.</strong>{" "}
                A part is counted inside its package, so one deal counts once, but only in a count where the
                package is counted too. Stage and material counts in a portfolio, and the stage response
                map and the material matrix, work cell by cell: a part is counted at a stage or material its
                package does not list, and never twice where the package lists it. A package whose parts
                do not all state a country shows &ldquo;not stated&rdquo; in the flow table, and its parts,
                folded into it there, can be listed on the package&apos;s own page.
              </li>
              <li>
                · <strong className="text-foreground">An option is not a commitment.</strong> A funding
                option (a ceiling the recipient may call on under a signed agreement) is listed apart and
                never summed. It counts only once a source records an exercise, which is coded as its own
                commitment drawn from the option; payment is then tracked in that commitment&apos;s status.
                A draw that has since been withdrawn or has lapsed is listed under the option as an ended
                draw, never as an exercise or as money moved. Wherever capital is counted (a project&apos;s
                backers, co-investment, a portfolio, the stage response map) an option is shown as an option
                and never as a commitment or as backing.
                The site shows each option&apos;s three steps (agreement executed, exercise, disbursement)
                and says &ldquo;none recorded&rdquo; where the corpus is silent, never &ldquo;not exercised&rdquo;.
              </li>
              <li>
                · <strong className="text-foreground">Public means public.</strong> &ldquo;Public
                commitments&rdquo; are rows with public or public-enterprise capital. Private financing, a
                recipient&apos;s own funds, expected co-investment and total project cost are shown apart,
                and so are joint public-private vehicles whose public share is not stated. A row is
                credited to a government only when a government provides the money: a bank loan or a
                company&apos;s own cash announced in a government&apos;s event is never that
                government&apos;s.
              </li>
              <li>
                · <strong className="text-foreground">Stated bounds are summed only with their own kind.</strong>{" "}
                A committed figure stated &ldquo;up to&rdquo;, &ldquo;about&rdquo; or &ldquo;at least&rdquo; is
                added only to figures with the same qualifier, within the same currency and instrument, and
                shown apart from exact figures. An &ldquo;up to&rdquo; total is a sum of stated upper
                bounds, not an amount paid and not an exact commitment; an &ldquo;at least&rdquo; total is a
                sum of stated lower bounds. This is separate from programme envelopes, appropriations,
                lending authorities and unexercised funding options, which are listed and never summed.
              </li>
              <li>
                · <strong className="text-foreground">Binding apart from not yet binding.</strong> Within
                each currency, money under an executed agreement or already paid (contracted, partially
                disbursed, disbursed) is summed apart from money announced, authorized, allocated or decided
                — which includes conditional loan commitments. A non-binding letter of intent or interest is
                not a commitment and is in neither: it is an indication, listed apart and never summed. Binding
                describes the agreement, not the money: a contracted row may leave the provider&apos;s
                obligation of funds and their payment to later steps. Every row carries its own status.
              </li>
              <li>
                · <strong className="text-foreground">No figure without a figure.</strong> A price floor,
                an offtake, a tax offset or a procurement right with no stated total is listed with its
                terms, never valued. Nothing is estimated.
              </li>
              <li>
                · <strong className="text-foreground">Dates mean the data&apos;s date.</strong> Control
                statuses and the days left on a suspension are evaluated on the date the data was last
                checked ({formatDate(site.lastUpdated)}), not on the day a page is read. What follows a
                stated end date is recorded only once an official source states it.
              </li>
              <li>
                · <strong className="text-foreground">Time charts show sequence, not causation.</strong> The
                Capital × Control chronology places financial and control status changes side by side; it
                draws no link between them that a source does not state.
              </li>
              <li>
                · Arithmetic on amounts is exact decimal arithmetic; no amount passes through binary
                floating point.
              </li>
            </ul>
            </Disclosure>
            <Disclosure label="Value roles, capital sources and status definitions">
            <h3 className="pt-2 font-display text-sm font-semibold text-muted">Value roles</h3>
            <DefList
              items={VALUE_ROLES.map((r) => [valueRoleLabels[r], VALUE_ROLE_DEFS[r]])}
            />
            <h3 className="pt-2 font-display text-sm font-semibold text-muted">Capital sources</h3>
            <DefList items={CAPITAL_SOURCES.map((c) => [capitalSourceLabels[c], CAPITAL_SOURCE_DEFS[c]])} />
            <h3 className="pt-2 font-display text-sm font-semibold text-muted">Financial statuses</h3>
            <DefList items={FINANCIAL_STATUSES.map((s) => [financialStatusLabels[s], FINANCIAL_STATUS_DEFS[s]])} />
            <h3 className="pt-2 font-display text-sm font-semibold text-muted">Control statuses</h3>
            <DefList items={CONTROL_STATUSES.map((s) => [controlStatusLabels[s], CONTROL_STATUS_DEFS[s]])} />
            </Disclosure>
          </section>

          <section className="space-y-3">
            <H2 id="limitations">Limitations &amp; disclaimer</H2>
            <ul className="space-y-2 text-muted">
              <li>
                · The dataset is a seed. Every tracked actor is event-coded, but framing
                anchors are not universal: {anchored} of the {summary.events}{" "}
                events carry one. The others, including the October 2026 Strategic
                Projects Decision,
                have none yet, because an anchor is added only from a verified quotation
                of the issuing government&apos;s own wording, never written to fill a gap.
                Coverage is also deliberately uneven: {jurisdictionLabels[ranked[0][0]]} accounts for{" "}
                {ranked[0][1]} of the {summary.events} events, while{" "}
                {listSentence(thinnest)} {thinnest.length === 1 ? "is" : "are"}{" "}
                represented by{" "}
                {fewest === 1 ? "a single instrument" : `only ${fewest} each`}. Read it
                as a depth-first sample, not a census.
              </li>
              <li>
                · Some Chinese document numbers and original-language titles are not
                yet transcribed against the primary and are marked{" "}
                <code className="font-mono text-faint">null</code> or &ldquo;Not yet
                coded.&rdquo;
              </li>
              <li>
                · Categorical labels are interpretive judgements anchored to sources,
                not legal determinations. Status reflects the last-updated date;
                measures change.
              </li>
              <li>
                · EU Strategic Project rounds are not coded alike in two respects. Four March 2025 designations
                list battery-grade lithium without coding it as lithium, while the October 2026 list codes it as
                lithium, so lithium counts across rounds are not like for like. The October 2026 Decision is coded
                &ldquo;unclear&rdquo; because the sources read do not establish when it was notified to its
                addressees; the 2025 lists are coded in force. That is a coding difference, not a legal finding.
              </li>
            </ul>
            <p className="border-l-2 border-ochre bg-plate px-4 py-3 text-foreground">
              This is not legal or compliance advice. Do not rely on it for
              export-control classification or licensing decisions; consult the primary
              instruments and qualified counsel.
            </p>
          </section>

          <section className="space-y-3">
            <H2 id="versions">Version history</H2>
            <Disclosure label="All versions">
            <ul className="space-y-2 text-muted">
              <li>
                <span className="font-mono text-foreground">{site.version}</span> —{" "}
                {formatDate(site.lastUpdated)}. Capital intelligence: registries of {summary.organizations}{" "}
                organizations, {summary.projects} projects and {summary.programmes} programmes that the financial
                rows point to, and {summary.projectDesignations} project designations, each evidenced field by field.
                New pages for portfolios, projects, organizations and programmes; capital stacks by value role;
                programme ledgers that list ceilings beside recorded awards; co-investment; flows; and a
                material-by-stage response map of capital, designations and control clauses, with item types and
                supply-chain stages coded on every control clause that defines items. New records from primaries:
                China&apos;s Announcements Nos. 56, 57, 58 and 62 of 2025; the EU&apos;s Critical Raw Materials Act
                Strategic Projects (March and June 2025, and the 26 of the 46 projects recognised in October 2026
                that name a tracked material) and RESourceEU; Japan&apos;s certified critical-mineral
                supply-assurance plans and JOGMEC grants; Canada&apos;s G7 Production Alliance round and PDAC 2026
                awards; Commerce&apos;s CHIPS agreements with USA Rare Earth; and what MP Materials&apos; later filings
                record about the DoD package. Corrections: currency totals are now split by instrument (version
                0.5 added grants, loans and equity together, contrary to its own rule), a withdrawn or lapsed
                commitment is no longer summed or counted as capital, a commitment whose status is not stated is
                listed apart instead of being read as not yet binding, an ended or unsummed package no
                longer hides parts that still stand, and a non-binding letter of intent or interest that names an
                amount is now an indication and no longer a commitment (three from the G7 round and the CHIPS
                letter of intent recorded in version 0.5): it is listed in its own layer and never summed,
                counted as binding or not yet binding, or read as capital, backing or co-investment. New
                vocabulary values: a financial status &ldquo;lapsed&rdquo;, a value role &ldquo;non-binding
                indication&rdquo;, and the registry, designation and item-type vocabularies. In the JSON, the
                released <code className="break-all font-mono text-faint">/api/v1/capital-control/summary</code> (and its
                copy in <code className="break-all font-mono text-faint">dataset.json</code> as{" "}
                <code className="break-all font-mono text-faint">capitalControlSummary</code>) moved{" "}
                <code className="break-all font-mono text-faint">capital.publicCommitmentTotals[].byQualifier</code>,{" "}
                <code className="break-all font-mono text-faint">.binding</code> and{" "}
                <code className="break-all font-mono text-faint">.notYetBinding</code> into{" "}
                <code className="break-all font-mono text-faint">capital.publicCommitmentTotals[].instruments[]</code>;{" "}
                <code className="break-all font-mono text-faint">/api/v1/capital-intelligence/summary</code> is new in this
                release.
              </li>
              <li>
                <span className="font-mono text-foreground">v0.5-capital-control</span> — 23 September 2026. Capital
                &amp; Control: 39 financial commitments and 32 control clauses, verified field by field against
                official primaries and binding filings; the Capital, Controls and Capital × Control pages; the
                counting rules above; new JSON endpoints and CSV exports. Three events added (the US–Australia
                critical minerals Framework, the OSC loans to Vulcan Elements and ReElement, the US active anode
                material AD/CVD investigations) and Proclamation 11001, the outcome of the section 232
                investigation. New vocabulary values: a policy status &ldquo;ended&rdquo;, an instrument
                &ldquo;several instruments, split not stated&rdquo;, a control status &ldquo;investigation
                concluded&rdquo; and a value role &ldquo;funding option&rdquo;. Proclamation 11001 is an
                event, not a control measure: it directs negotiations and imposes no restriction.
              </li>
              <li>
                <span className="font-display text-foreground">Earlier releases</span> — Expanded multi-actor seed: nine events
                added since v0.1.0 so all six actors are event-coded — the US DoD–MP
                Materials partnership, Australia&apos;s Critical Minerals Strategic
                Reserve, Japan&apos;s JOGMEC/JARE investment in Lynas, Canada&apos;s
                Investment Canada Act divestiture order, and China&apos;s 2023–2025
                gallium/germanium, graphite, US-directed ban (Announcement No. 46),
                tungsten and antimony controls. Framing anchors are now coded for every
                event in the dataset. The gallium/germanium anchor was re-cited to
                MOFCOM/GACC Announcement No. 23 (2023) itself after review found it
                pointing at a state-media English report that does not carry the
                quoted Chinese text.
              </li>
              <li>
                <span className="font-mono text-foreground">v0.1.0</span> — June 2026.
                Initial public foundation: schema, typed loaders, a passing data
                validator, and a verified seed — China&apos;s April, October and November
                2025 rare-earth measures, the US 2025 Critical Minerals List, and the EU
                Critical Raw Materials Act — with framing anchors across three actors.
              </li>
            </ul>
            </Disclosure>
          </section>

          <p className="border-t border-border pt-6 text-sm leading-6 text-muted">
            Each classification rests on its linked source. All registered documents are in the{" "}
            <Link href="/sources" className="link-quiet">source register</Link>.
          </p>
        </div>
      </div>
    </Container>
  );
}
