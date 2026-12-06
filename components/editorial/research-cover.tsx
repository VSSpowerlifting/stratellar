import { cn } from "@/lib/utils";
import { resolveResearchCover } from "@/lib/photography";
import { site } from "@/lib/site";
import { Mark } from "@/components/ui/brand";
import { PhotoPlate } from "./photo-plate";

/* Named frames, so a page picks a proportion without passing class strings through a content attribute. */
const FRAMES = {
  card: "aspect-[16/9]",
  feature: "aspect-[16/9]",
  lead: "aspect-[4/3] lg:aspect-[6/5]",
  banner: "aspect-[4/3] sm:aspect-[2/1] lg:aspect-[21/9]",
  // Beside the title block of a research article: wide when stacked, 3:2 in the side column.
  opening: "aspect-[16/9] lg:aspect-[3/2]",
} as const;

/**
 * Cover for a publication in the research gallery. The publication is named by `data-cover` (its route
 * segment): the cover is automatically assigned from a vetted subject photograph or a typographic
 * plate. Historical overrides remain pinned in `lib/photography.ts`. No per-article asset registration
 * or image-search step is needed for new research publications.
 */
export function ResearchCover({
  "data-cover": slug,
  "data-frame": frameName = "card",
  "data-caption": caption = "credit",
  sizes = "(min-width: 1024px) 40vw, 100vw",
  priority = false,
  className,
}: {
  "data-cover": string;
  "data-frame"?: keyof typeof FRAMES;
  "data-caption"?: "full" | "credit";
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  const cover = resolveResearchCover(slug);
  const frame = FRAMES[frameName];
  if (cover.kind === "photo") {
    return <PhotoPlate photo={cover.photo} frame={frame} sizes={sizes} priority={priority} caption={caption} className={className} />;
  }
  const long = cover.mark.length > 3;
  // The general plate (no subject photograph, no material plate) carries the mark above the name.
  const general = cover.mark === site.name;
  return (
    <div
      aria-hidden
      className={cn("flex flex-col items-center justify-center border border-border bg-elevated text-center", frame, className)}
    >
      {general ? <Mark className="mb-5 h-10 sm:h-12" /> : null}
      <span className="font-display text-xs text-faint">{cover.line}</span>
      <span className={cn("mt-2 leading-none text-foreground", general ? "font-lockup font-medium" : "font-editorial font-semibold", long ? "text-[clamp(2rem,5vw,3.5rem)]" : "text-[clamp(4.5rem,11vw,8rem)]")}>
        {cover.mark}
      </span>
    </div>
  );
}
