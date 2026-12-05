import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * The material vocabulary: ivory is the travertine ground, the dark band is slate, and malachite is the seam
 * between them. These are the pieces that show the material itself. Every one is a still of Film 002, so
 * nothing here moves and nothing needs a pause control. The film's credit and CGI disclosure are stated once,
 * in the site footer.
 */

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
  priority = false,
  className,
}: {
  bed: "seam" | "fault" | "settle";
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
    </div>
  );
}
