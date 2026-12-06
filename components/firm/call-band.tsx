import type { CSSProperties, ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { InquiryLink } from "@/components/inquiry-link";
import type { contact } from "@/lib/site";

/**
 * The closing band of a firm page: one invitation, one email pathway, and optional small print. Pair it with `data-flush-footer` on the page wrapper so the band meets the footer.
 */
export function CallBand({
  id,
  kicker,
  title,
  body,
  kind,
  label,
  note,
  above,
  step,
  children,
}: {
  id: string;
  kicker: string;
  title: string;
  body: ReactNode;
  kind: keyof typeof contact.subjects;
  label: string;
  /** The surface of the section above, which shows in the step of the band's top edge. */
  above?: "card";
  /** Which side of the fault stands higher. Left by default. */
  step?: "left";
  /** Small print under the button. */
  note?: ReactNode;
  /** Extra links beside the button. */
  children?: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="on-seam slate-step"
      data-step={step}
      style={above ? ({ "--step-above": "var(--surface)" } as CSSProperties) : undefined}
    >
      <Container width="wide" className="grid gap-8 pb-16 pt-[calc(var(--throw)+4rem)] sm:pb-24 sm:pt-[calc(var(--throw)+6rem)] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-x-[clamp(2rem,6vw,6rem)]">
        <div className="min-w-0">
          <p className="kicker">{kicker}</p>
          <h2 id={id} className="call-title">{title}</h2>
        </div>
        <div className="min-w-0">
          <p className="standfirst max-w-xl">{body}</p>
          <InquiryLink kind={kind} label={label} primary tone="seam" className="mt-6" />
          {children ? <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 font-display text-base">{children}</div> : null}
          {note ? <p className="seam-quiet mt-4 max-w-md font-display text-sm leading-6">{note}</p> : null}
        </div>
      </Container>
    </section>
  );
}
