import Link from "next/link";
import { Container } from "@/components/ui/container";
import { fi002, fi002Screens } from "@/lib/fi002";

/** Preview scale in ktpa: fixed and zero-based, so the four modeled requirements share one linear scale. */
const SCALE_MAX = 450;

/** Homepage labels, in `fi002Screens` order. The study keeps its own selector labels and full assumptions. */
const LABELS = ["Base case", "10 years of benefits", "10 years, starting later", "Cost, price and timing setbacks"] as const;

/**
 * The homepage feature: one link to the Escondida study, holding its title and a small preview of its
 * central exhibit. The preview is drawn from `fi002Screens` (the approved publication's precomputed screens)
 * in the same plate as the evidence cards above it. The assumptions behind each bar, the model and the
 * recommendation stay on the study page. The values are modeled requirements, never production forecasts.
 */
export function FeaturedCase() {
  return (
    <section id="featured-analysis" aria-labelledby="featured-analysis-heading" className="border-t border-border-strong">
      <Container width="wide" className="py-12 sm:py-16">
        <Link
          href={fi002.path}
          aria-labelledby="featured-analysis-heading"
          className="featured-link group grid items-center gap-8 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-12 lg:gap-20"
        >
          <div className="min-w-0">
            <p className="kicker">Featured analysis · Strategy &amp; Finance</p>
            <h2
              id="featured-analysis-heading"
              className="display-2 mt-4 text-balance text-foreground decoration-1 underline-offset-[0.18em] group-hover:text-accent group-hover:underline"
            >
              {fi002.title}
            </h2>
            <p className="mt-4 max-w-lg font-display text-base leading-7 text-muted">{fi002.description}</p>
            <p className="mt-5 font-display text-sm text-accent underline underline-offset-4">Read the study</p>
          </div>

          <figure className="m-0 min-w-0 border border-border bg-plate p-5 transition-colors group-hover:border-border-strong sm:p-6">
            <figcaption>
              <p className="font-display text-xs leading-5 text-muted">Modeled requirement · thousand tonnes of copper a year</p>
              <p className="mt-2 font-display text-[1.3125rem] font-semibold tracking-[-0.012em] leading-[1.25] text-pretty text-foreground">
                How much yearly value would justify BHP’s investment?
              </p>
            </figcaption>
            <ol className="m-0 mt-5 list-none p-0">
              {fi002Screens.map((s, i) => (
                <li key={s.name} className="grid grid-cols-[minmax(0,1fr)_3.5rem] items-center gap-x-3 border-t border-border py-2.5 sm:grid-cols-[11.5rem_minmax(0,1fr)_3.5rem]">
                  <span className="font-display text-xs leading-5 text-foreground sm:text-[0.8125rem]">{LABELS[i]}</span>
                  <span aria-hidden className="col-span-2 row-start-2 mt-1.5 block h-3 sm:col-span-1 sm:row-start-auto sm:mt-0">
                    <span
                      className="block h-full"
                      style={{ width: `${(s.exact / SCALE_MAX) * 100}%`, background: i === 0 ? "var(--accent)" : "var(--fg)" }}
                    />
                  </span>
                  <span className="tnum text-right font-display text-lg font-medium leading-none text-foreground sm:row-start-auto">
                    {s.ktpa}
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-3 border-t border-border pt-3 font-display text-xs leading-5 text-faint">
              Each bar is the copper whose modeled after-tax profit would equal the extra yearly benefit needed. The
              tonnes describe financial value, not how much copper the new plant must produce.
            </p>
          </figure>
        </Link>
      </Container>
    </section>
  );
}
