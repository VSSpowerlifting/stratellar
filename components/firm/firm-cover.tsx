import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { StrataBand } from "@/components/ui/brand";
import { cn } from "@/lib/utils";

/**
 * The Seam cover that opens a firm page: kicker, headline, standfirst, actions, and either a photograph
 * (`plate`) or a short aside. With a plate the type and the photograph share the cover on desktop; below
 * that the plate follows the actions. The strata band closes the panel along its lower edge and never sits
 * behind text. Use it on Intelligence and Advisory; workspaces and research pages keep their own heads.
 */
export function FirmCover({
  kicker,
  title,
  standfirst,
  actions,
  aside,
  plate,
  children,
  headingId = "cover-heading",
}: {
  kicker: string;
  title: ReactNode;
  standfirst: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  /** A captioned photograph (`FirmPlate`) set beside the type. Takes the place of `aside`. */
  plate?: ReactNode;
  /** Full-width content under the headline block, such as the framework strip. */
  children?: ReactNode;
  headingId?: string;
}) {
  return (
    <section aria-labelledby={headingId} className="on-seam overflow-hidden">
      <Container width="wide" className={cn("pb-12 pt-14 sm:pb-16 sm:pt-20", plate ? "lg:pt-20" : "lg:pt-24")}>
        <div
          className={cn(
            "grid gap-10",
            plate
              ? "sm:gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start lg:gap-16 xl:gap-20"
              : aside && "lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-end lg:gap-16",
          )}
        >
          <div className="settle min-w-0 max-w-4xl">
            <p className="kicker">{kicker}</p>
            <h1 id={headingId} className={cn("cover-title mt-5 max-w-[16em]", plate && "cover-title-paired")}>{title}</h1>
            <p className="standfirst mt-7 max-w-2xl">{standfirst}</p>
            {actions ? <div className="mt-9 flex flex-wrap items-center gap-x-3 gap-y-3">{actions}</div> : null}
          </div>
          {plate ? <div className="min-w-0">{plate}</div> : aside ? <div className="min-w-0">{aside}</div> : null}
        </div>
        {children}
      </Container>
      <StrataBand ground="seam" className="h-12 sm:h-16 lg:h-24" />
    </section>
  );
}
