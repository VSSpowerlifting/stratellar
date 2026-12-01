import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeading, Section } from "@/components/ui/container";
import { JurisdictionTag } from "@/components/labels";
import { CurrencyTotals } from "@/components/intelligence/totals";
import { ProjectLink } from "@/components/intelligence/org-link";
import {
  LAYER_KEYS,
  actorPortfolio,
  actorsWithCapital,
  actorsWithDesignations,
  designationPortfolio,
  capitalFlows,
  coInvestments,
  rowGeography,
} from "@/lib/capital-intelligence";
import { childLinks } from "@/lib/capital-control";
import { getAllFinancialCommitments, getAllMaterials, getAllProgrammes, getJurisdictionById } from "@/lib/data";
import {
  coInvestmentKindLabels,
  financialInstrumentLabels,
  geographyLabels,
  jurisdictionShort,
  layerLabels,
  supplyChainStageLabels,
} from "@/lib/labels";
import { site } from "@/lib/site";
import { FINANCIAL_INSTRUMENTS, SUPPLY_CHAIN_STAGES } from "@/lib/types";
import type { FinancialInstrument } from "@/lib/types";

export const metadata: Metadata = {
  title: "Portfolios",
  description:
    "Government financial instruments compared by currency, legal standing, material, industrial stage, geography and co-financing relationships.",
};

type Row = { label: string; values: number[]; href?: (i: number) => string };

function CountTable({ actors, groups }: { actors: readonly string[]; groups: { title: string; rows: Row[] }[] }) {
  return (
    <div className="relative overflow-x-auto border">
      <table className="w-full min-w-[40rem] border-collapse text-sm">
        <caption className="sr-only">Counts by government</caption>
        <thead>
          <tr className="border-b bg-elevated">
            <th scope="col" className="sticky left-0 z-10 bg-elevated px-3 py-2 text-left font-display text-xs font-normal text-faint">
              Count
            </th>
            {actors.map((a) => (
              <th key={a} scope="col" className="px-3 py-2 text-right font-display text-xs font-normal text-muted">
                {jurisdictionShort[a as keyof typeof jurisdictionShort]}
              </th>
            ))}
          </tr>
        </thead>
        {groups.map((g) => (
          <tbody key={g.title}>
            <tr className="border-b bg-elevated">
              <th scope="colgroup" colSpan={actors.length + 1} className="sticky left-0 px-3 py-1.5 text-left font-display text-xs font-normal text-faint">
                {g.title}
              </th>
            </tr>
            {g.rows.map((r) => {
              const max = Math.max(1, ...r.values);
              return (
                <tr key={r.label} className="border-b last:border-b-0">
                  <th scope="row" className="sticky left-0 z-10 bg-background px-3 py-2 text-left font-normal text-muted">{r.label}</th>
                  {r.values.map((v, i) => (
                    <td key={i} className="tnum px-3 py-2 text-right">
                      <span className="inline-flex items-center justify-end gap-2">
                        <span aria-hidden className="hidden h-1.5 bg-mark-commitment sm:block" style={{ width: `${v ? Math.max(3, Math.round((v / max) * 40)) : 0}px` }} />
                        <span className={v ? "font-display text-xs text-foreground" : "font-display text-xs text-faint"}>{v || "·"}</span>
                      </span>
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        ))}
      </table>
    </div>
  );
}

export default function PortfoliosPage() {
  const all = getAllFinancialCommitments();
  const actors = actorsWithCapital(all);
  const portfolios = actors.map((a) => actorPortfolio(a, all));
  const materials = getAllMaterials();
  const flows = capitalFlows(all);
  const destinations = [...new Set(flows.map((f) => f.destination))].sort((a, b) => (a === "not_stated" ? 1 : b === "not_stated" ? -1 : a < b ? -1 : 1));
  const co = coInvestments(all);
  const byId = new Map(all.map((c) => [c.id, c]));
  // Packages placed under "not stated" whose parts do state a country: the package's own reach is unknown
  // because not every part states one, but the parts that do are worth inspecting.
  const notStatedWithLocatedParts = flows
    .filter((f) => f.destination === "not_stated")
    .flatMap((f) =>
      f.rowIds.flatMap((id) => {
        const parts = childLinks(id, all).filter((l) => l.relationship === "part_of");
        const located = parts.map((l) => rowGeography(l.commitment, f.actor, all)?.countries ?? []).filter((cs) => cs.length);
        return located.length ? [{ actor: f.actor, row: byId.get(id)!, parts: parts.length, located: located.length, countries: [...new Set(located.flat())].sort() }] : [];
      }),
    );
  const programmes = getAllProgrammes();
  const designators = actorsWithDesignations().map((a) => designationPortfolio(a, all));

  const instruments = FINANCIAL_INSTRUMENTS.filter((i) => portfolios.some((p) => p.counts.byInstrument[i]));
  const stages = SUPPLY_CHAIN_STAGES.filter((s) => portfolios.some((p) => p.counts.byStage[s]));
  const mats = materials.filter((m) => portfolios.some((p) => p.counts.byMaterial[m.id]));

  return (
    <Container className="py-12" width="wide">
      <PageHeading
        title="Portfolios"
        lead={
          <>
            Committed money is grouped by currency and binding status; the remaining
            measures count instruments. Comparing financing scale across currencies
            requires a separate consistent basis.
          </>
        }
      />

      <div className="mt-12 space-y-16">
        <Section
          title="Committed public money, per currency"
          description="Summed under the counting rules: a part is never added to its package, envelopes and unexercised options are listed and left out, figures stated “up to” are added only to each other (a sum of stated upper bounds, not an amount paid), and joint vehicles are kept apart from public money."
        >
          <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {portfolios.map((p) => (
              <div key={p.actor} className="border-t border-border-strong pt-4 min-w-0">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <Link href={`/actors/${getJurisdictionById(p.actor)?.code.toLowerCase() ?? p.actor}`} className="hover:opacity-80">
                    <JurisdictionTag code={p.actor} withName />
                  </Link>
                  <span className="font-display text-xs text-faint">
                    {p.counts.rows} instruments{p.counts.ended ? ` · ${p.counts.ended} ended` : ""}
                  </span>
                </div>
                <CurrencyTotals totals={p.publicTotals} compact />
                <p className="mt-2 font-display text-xs text-faint">
                  <Link href={`/capital?actor=${p.actor}&role=commitment`} className="link-quiet">
                    Every row, with its own figure
                  </Link>
                </p>
                {p.jointVehicleTotals.currencies.length ? (
                  <div className="mt-3 border-t pt-3">
                    <p className="mb-2 font-display text-xs text-faint">Joint vehicles, kept apart</p>
                    <CurrencyTotals totals={p.jointVehicleTotals} compact />
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </Section>

        <Section
          title="What each portfolio is made of"
          description={`Counts of instruments, never money. Withdrawn or lapsed rows are counted only as ended; funding options and non-binding indications are counted only in their own value role. Data as of ${site.lastUpdated}.`}
          note={{ label: "Counting rules", body: "Rows, value role, instrument, legal standing and geography count a package with its parts once; stage and material count per cell, so a part is counted at a stage or material its package does not list and never again where the package lists it. Instrument, stage and material hold every value role except funding options and non-binding indications (commitments, envelopes, appropriations, private financing and the rest); legal standing and geography hold committed rows only. A row that withdrew or lapsed is not capital and is counted only as ended; a funding option is counted in its own value role and nowhere else, since it is a right to call on money and not an exercise, and so is a non-binding indication, which is possible support and not a commitment. At home or abroad is read from each committed row's stated location or its project's, against the provider's home territory (the member states for the EU)." }}
        >
          <CountTable
            actors={actors}
            groups={[
              {
                title: "Value role",
                rows: LAYER_KEYS.filter((k) => portfolios.some((p) => p.counts.byLayer[k])).map((k) => ({
                  label: layerLabels[k],
                  values: portfolios.map((p) => p.counts.byLayer[k]),
                })),
              },
              {
                title: "Committed rows, by legal standing",
                rows: [
                  { label: "Binding (contracted or paid)", values: portfolios.map((p) => p.counts.committedBinding) },
                  { label: "Not yet binding", values: portfolios.map((p) => p.counts.committedNotYetBinding) },
                  { label: "Status not stated", values: portfolios.map((p) => p.counts.committedStatusNotStated) },
                  { label: "Ended (withdrawn or lapsed)", values: portfolios.map((p) => p.counts.committedEnded) },
                ],
              },
              {
                title: "Committed rows, where the money goes",
                rows: (["domestic", "abroad", "domestic_and_abroad", "not_stated"] as const).map((g) => ({
                  label: geographyLabels[g],
                  values: portfolios.map((p) => p.counts.byGeography[g]),
                })),
              },
              {
                title: "Instrument (every value role but funding options; a package counts once)",
                rows: instruments.map((i: FinancialInstrument) => ({ label: financialInstrumentLabels[i], values: portfolios.map((p) => p.counts.byInstrument[i] ?? 0) })),
              },
              {
                title: "Supply-chain stage (every value role but funding options; counted per cell)",
                rows: stages.map((s) => ({ label: supplyChainStageLabels[s], values: portfolios.map((p) => p.counts.byStage[s]) })),
              },
              {
                title: "Material (every value role but funding options; counted per cell)",
                rows: mats.map((m) => ({ label: m.nameEn, values: portfolios.map((p) => p.counts.byMaterial[m.id] ?? 0) })),
              },
              {
                title: "Reach",
                rows: [
                  { label: "Providing organizations", values: portfolios.map((p) => p.counts.providerOrganizations) },
                  { label: "Recipient organizations", values: portfolios.map((p) => p.counts.recipientOrganizations) },
                  { label: "Projects", values: portfolios.map((p) => p.counts.projects) },
                  { label: "Programmes", values: portfolios.map((p) => p.counts.programmes) },
                ],
              },
            ]}
          />
        </Section>

        <Section
          title="Where the money is aimed"
          description="Committed rows from each government to each country the row or its project names. A row aimed at two countries counts under both; a package counts once, with its parts folded into it."
        >
          <div className="relative overflow-x-auto border">
            <table className="w-full min-w-[32rem] border-collapse text-sm">
              <caption className="sr-only">Committed rows by providing government and destination country</caption>
              <thead>
                <tr className="border-b bg-elevated font-display text-xs text-muted">
                  <th scope="col" className="sticky left-0 z-10 bg-elevated px-3 py-2 text-left font-normal text-faint">From \ to</th>
                  {destinations.map((d) => (
                    <th key={d} scope="col" className="px-3 py-2 text-right font-normal">{d === "not_stated" ? "not stated" : d}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {actors.map((a) => (
                  <tr key={a} className="border-b last:border-b-0">
                    <th scope="row" className="sticky left-0 z-10 bg-background px-3 py-2 text-left font-normal">
                      <JurisdictionTag code={a} />
                    </th>
                    {destinations.map((d) => {
                      const cell = flows.find((f) => f.actor === a && f.destination === d);
                      return (
                        <td key={d} className="tnum px-3 py-2 text-right font-display text-xs">
                          {cell ? (
                            <span title={cell.rowIds.join(", ")} className={d === "not_stated" ? "text-muted" : "text-foreground"}>
                              {cell.rowIds.length}
                            </span>
                          ) : (
                            <span className="text-faint">·</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {notStatedWithLocatedParts.length ? (
            <div className="mt-4 border-l-2 border-ochre bg-plate px-4 py-3 text-sm">
              <p className="text-muted">
                &ldquo;Not stated&rdquo; for a package can sit beside known locations on its parts. A package is aimed at no country
                when not every part states one; the parts that do are folded into it and are not counted again at their own country
                here. Open the package to list its parts, and a part to see its own location.
              </p>
              <ul className="mt-3 space-y-2">
                {notStatedWithLocatedParts.map((x) => (
                  <li key={x.row.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <JurisdictionTag code={x.actor} />
                    <Link href={`/capital/${x.row.id}`} className="min-w-0 text-accent hover:text-accent-strong">
                      {financialInstrumentLabels[x.row.instrument]} · {x.row.recipient ?? x.row.provider ?? x.row.id}
                    </Link>
                    <span className="font-display text-xs text-faint">
                      {x.located} of {x.parts} parts state a country ({x.countries.join(", ")})
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </Section>

        <Section
          title="Projects with more than one backer"
          description="By kind: more than one government's capital, public and private capital, several public bodies, or public capital alongside a designation. Programme ceilings and total project costs appear outside the count of capital provided."
        >
          {co.length ? (
            <div className="grid gap-x-8 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
              {co.map((c) => (
                <div key={c.project.id} className="border-t border-border-strong pt-4">
                  <p className="font-display text-xs text-muted">{c.kinds.map((k) => coInvestmentKindLabels[k]).join(" · ")}</p>
                  <p className="mt-2 font-display font-semibold leading-snug"><ProjectLink id={c.project.id} /></p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {c.governments.map((g) => <JurisdictionTag key={g} code={g} />)}
                    {c.designatingGovernments.length ? (
                      <span className="inline-flex items-center gap-1.5 font-display text-xs text-muted">
                        <span aria-hidden className="h-2 w-2 rotate-45 border border-mark-designation" /> designated by {c.designatingGovernments.map((g) => jurisdictionShort[g]).join(", ")}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 font-display text-xs text-faint">
                    {c.rowIds.length} row{c.rowIds.length === 1 ? "" : "s"} · {c.providerOrgIds.length} providing organization{c.providerOrgIds.length === 1 ? "" : "s"}
                    {c.designationIds.length ? ` · ${c.designationIds.length} designation${c.designationIds.length === 1 ? "" : "s"}` : ""}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted">No project has more than one provider in the corpus.</p>
          )}
        </Section>

        {designators.length ? (
          <Section
            title="Project designations"
            description="Projects a government recognizes under a designation scheme. Designation standing is tracked separately from financial commitments."
            note={{ label: "How home and abroad are read", body: "At home or abroad is read from the designated project's stated country against the designating government's home territory." }}
          >
            <div className="space-y-4">
              {designators.map((d) => {
                const countries = Object.entries(d.counts.byCountry).sort(([a, x], [b, y]) => y - x || (a < b ? -1 : 1));
                const mats = materials.filter((m) => d.counts.byMaterial[m.id]);
                const st = SUPPLY_CHAIN_STAGES.filter((s) => d.counts.byStage[s]);
                return (
                  <div key={d.actor} className="border-t border-border-strong pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <JurisdictionTag code={d.actor} withName />
                      <span className="font-display text-xs text-faint">{d.counts.designations} designations · {d.counts.holders} holders</span>
                    </div>
                    <div className="mt-4 grid gap-5 md:grid-cols-3">
                      <div>
                        <p className="mb-2 font-display text-xs text-faint">Where</p>
                        <dl className="space-y-1 text-sm">
                          {(["domestic", "abroad", "domestic_and_abroad", "not_stated"] as const).filter((g) => d.counts.byGeography[g]).map((g) => (
                            <div key={g} className="flex justify-between gap-3"><dt className="text-muted">{geographyLabels[g]}</dt><dd className="tnum font-display">{d.counts.byGeography[g]}</dd></div>
                          ))}
                        </dl>
                        <p className="mt-2 font-display text-xs leading-5 text-faint">{countries.map(([cc, n]) => `${cc} ${n}`).join(" · ")}</p>
                      </div>
                      <div>
                        <p className="mb-2 font-display text-xs text-faint">Materials</p>
                        <dl className="space-y-1 text-sm">
                          {mats.map((m) => (
                            <div key={m.id} className="flex justify-between gap-3"><dt className="text-muted">{m.nameEn}</dt><dd className="tnum font-medium">{d.counts.byMaterial[m.id]}</dd></div>
                          ))}
                        </dl>
                      </div>
                      <div>
                        <p className="mb-2 font-display text-xs text-faint">Stages</p>
                        <dl className="space-y-1 text-sm">
                          {st.map((s) => (
                            <div key={s} className="flex justify-between gap-3"><dt className="text-muted">{supplyChainStageLabels[s]}</dt><dd className="tnum font-display">{d.counts.byStage[s]}</dd></div>
                          ))}
                          {d.counts.noStage ? (
                            <div className="flex justify-between gap-3"><dt className="text-faint">Substitution, no stage</dt><dd className="tnum font-display">{d.counts.noStage}</dd></div>
                          ) : null}
                        </dl>
                      </div>
                    </div>
                    <p className="mt-4 text-sm text-muted">
                      {d.counts.projectsWithCapital
                        ? `${d.counts.projectsWithCapital} designated project${d.counts.projectsWithCapital === 1 ? " also carries" : "s also carry"} a financial row in the corpus. `
                        : "No designated project carries a financial row in the corpus yet. "}
                      {programmes.filter((g) => g.actor === d.actor && g.kind === "designation_scheme").map((g) => (
                        <Link key={g.id} href={`/programmes/${g.id}`} className="link-quiet">{g.name}</Link>
                      ))}
                    </p>
                  </div>
                );
              })}
            </div>
          </Section>
        ) : null}

        <Section title="Programmes">
          <div className="grid gap-x-8 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
            {actors.map((a) => {
              const list = programmes.filter((g) => g.actor === a);
              return (
                <div key={a} className="border-t border-border-strong pt-4">
                  <JurisdictionTag code={a} withName />
                  <ul className="mt-3 space-y-1 text-sm">
                    {list.length ? list.map((g) => (
                      <li key={g.id}><Link href={`/programmes/${g.id}`} className="link-quiet">{g.name}</Link></li>
                    )) : <li className="text-muted">None recorded.</li>}
                  </ul>
                </div>
              );
            })}
          </div>
        </Section>

        <p className="border-t border-border pt-4 font-display text-sm text-muted">
          Machine-readable:{" "}
          <Link href="/api/v1/capital-intelligence/summary" prefetch={false} className="link-quiet">capital-intelligence summary (JSON)</Link>
          {" · "}
          <Link href="/methodology#capital-intelligence" className="link-quiet">how these views are derived</Link>
        </p>
      </div>
    </Container>
  );
}
