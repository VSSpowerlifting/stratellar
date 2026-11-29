import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { fi002 } from "@/lib/fi002";

export function FeaturedCase() {
  return (
    <section id="featured-analysis" aria-labelledby="featured-analysis-heading" className="border-t border-border-strong">
      <Container width="wide" className="py-10 sm:py-14">
        <Link
          href={fi002.path}
          aria-labelledby="featured-analysis-heading"
          className="group grid items-center gap-6 md:grid-cols-2 md:gap-12 lg:gap-20"
        >
          <div>
            <p className="kicker">Featured analysis · Strategy &amp; Finance</p>
            <h2 id="featured-analysis-heading" className="display-2 mt-4 text-foreground decoration-border-strong underline-offset-4 group-hover:text-accent group-hover:underline">
              {fi002.title}
            </h2>
            <p className="mt-4 max-w-lg font-display text-base leading-7 text-muted">
              {fi002.description}
            </p>
          </div>
          <figure className="m-0 min-w-0">
            <div className="border border-border bg-plate px-3 py-4 sm:p-5">
              <Image
                src={`${fi002.assets}/figures/exhibit-09.svg`}
                width={520}
                height={205}
                alt="The modeled copper-equivalent benefit required falls as the long-term copper price rises, at each of three assumed net cash burdens."
                className="h-auto w-full"
              />
            </div>
            <figcaption className="mt-2 font-display text-xs leading-5 text-muted">
              Exhibit 9 · How copper prices change the benefit needed to recover the investment
            </figcaption>
          </figure>
        </Link>
      </Container>
    </section>
  );
}
