import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";

/**
 * The head of a firm page, in the homepage's order: the page's name, one light headline, a bed beneath it, then
 * the standfirst and the way in. `bed` is the strip under the headline: a cut of the film (`BedStrip`, which
 * runs edge to edge) or a documentary photograph (`FirmPlate` inside `.strip-photo`, kept to the page measure).
 * `aside` sits beside the standfirst when there are no actions to put there.
 */
export function FirmCover({
  kicker,
  title,
  standfirst,
  actions,
  aside,
  bed,
  bedBleed = false,
  children,
  headingId = "cover-heading",
  display = false,
}: {
  kicker: string;
  title: ReactNode;
  standfirst: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  bed?: ReactNode;
  /** The bed runs edge to edge (film). Photographs stay inside the measure. */
  bedBleed?: boolean;
  children?: ReactNode;
  headingId?: string;
  /** A larger headline with more air around it, for a cover that carries little else. */
  display?: boolean;
}) {
  const long = typeof title === "string" && title.length > 44;
  return (
    <section aria-labelledby={headingId} className="sheet-cover" data-air={display ? "" : undefined}>
      <Container width="wide" className="sheet-cover-head settle">
        <p className="sheet-kicker">{kicker}</p>
        <h1 id={headingId} className="sheet-title" data-length={long && !display ? "long" : undefined} data-scale={display ? "display" : undefined}>{title}</h1>
      </Container>
      {bed ? bedBleed ? bed : <Container width="wide">{bed}</Container> : null}
      <Container width="wide" className="sheet-cover-foot">
        <p className="standfirst">{standfirst}</p>
        {actions ? <div className="sheet-actions">{actions}</div> : aside ? <div className="min-w-0">{aside}</div> : null}
      </Container>
      {children}
    </section>
  );
}
