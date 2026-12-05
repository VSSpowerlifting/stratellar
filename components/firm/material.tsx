import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * The material vocabulary: ivory is the travertine ground, the dark band is slate, and malachite is the seam
 * between them. These are the pieces that show the material itself. Every one is a still of Film 002, so
 * nothing here moves and nothing needs a pause control; the credit and CGI disclosure go beside each placement.
 */

/** The studio credit and CGI disclosure for any placement of the film. */
export function FilmCredit({ className }: { className?: string }) {
  return (
    <p className={cn("film-credit", className)}>
      <cite>Throw</cite>, Film 002. Stratellar Studio. Illustrative CGI.
    </p>
  );
}

/**
 * A window onto the film's Inlay shot: travertine, slate, and the malachite seam in one frame. `wideBelow` is
 * the CSS max-width under which the landscape cut is served, for layouts where the window lies flat on a phone.
 */
export function InlayWindow({
  className,
  focus = "30% 50%",
  wideBelow,
  priority = false,
}: {
  className?: string;
  focus?: string;
  wideBelow?: string;
  priority?: boolean;
}) {
  return (
    <div className={cn("window", className)} aria-hidden="true" style={{ "--focus": focus } as CSSProperties}>
      <picture>
        {wideBelow ? <source media={`(max-width: ${wideBelow})`} srcSet="/home/inlay-wide.webp" /> : null}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/home/inlay-portrait.webp"
          alt=""
          width={800}
          height={900}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
        />
      </picture>
    </div>
  );
}

/** A narrow slot cut through the page, edge to edge, showing one bed of the film. */
export function SeamSlot({
  bed,
  credit = true,
  priority = false,
  className,
}: {
  bed: "seam" | "fault" | "settle";
  credit?: boolean;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="slot" aria-hidden="true">
        <picture>
          <source media="(max-width: 760px)" srcSet={`/home/bed-${bed}-sm.jpg`} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/home/bed-${bed}.jpg`}
            alt=""
            width={1920}
            height={600}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
          />
        </picture>
      </div>
      {credit ? (
        <div className="strip-foot mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <FilmCredit className="strip-credit" />
        </div>
      ) : null}
    </div>
  );
}
