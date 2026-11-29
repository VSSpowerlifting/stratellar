import Image from "next/image";
import { cn } from "@/lib/utils";
import { formatDateLong } from "@/lib/format";
import { photographs, type Photograph, type PhotographId } from "@/lib/photography";

/**
 * A registered photograph with its caption. The caption is part of the plate, not an option: it names what is
 * in frame, the place, the date, the catalogue number and the credit, and (in the `full` form) states what
 * the image does not show. The `compact` form shows one short line (site, place, year, byline) and keeps the
 * whole `full` caption, with its catalogue link, credit and rights link, in a disclosure under that line; it
 * needs `shortSite` and `byline` in the registry and falls back to `full` without them. `frame` sets the
 * frame's aspect ratio with utility classes so it can change by breakpoint; the image is cropped to it around
 * the photograph's registered `focus`.
 */
export function PhotoPlate({
  photo,
  frame = "aspect-[16/9]",
  sizes = "100vw",
  priority = false,
  caption = "full",
  className,
}: {
  photo: PhotographId;
  frame?: string;
  sizes?: string;
  priority?: boolean;
  caption?: "full" | "credit" | "compact";
  className?: string;
}) {
  const p: Photograph = photographs[photo];
  const compact = caption === "compact" && p.shortSite && p.byline;
  const description = (
    <span>
      {p.shows}, {p.place}, <time dateTime={p.acquired}>{p.dateLabel ?? formatDateLong(p.acquired)}</time>.
      {caption !== "credit" && p.limits ? ` ${p.limits}` : null}
    </span>
  );
  const credit = (
    <span>
      <a href={p.sourceUrl} className="link-quiet">{p.photoId}</a>. {p.credit}.{" "}
      <a href={p.rights.url} className="link-quiet" rel="license">Rights</a>.
    </span>
  );
  return (
    <figure className={cn("m-0", className)}>
      <div className={cn("photo-plate", frame)}>
        <Image
          src={p.src}
          alt={p.alt}
          fill
          sizes={sizes}
          loading={priority ? "eager" : undefined}
          fetchPriority={priority ? "high" : undefined}
          unoptimized={p.src.startsWith("https://")}
          style={{ objectFit: "cover", objectPosition: p.focus }}
        />
      </div>
      {compact ? (
        <figcaption className="plate-caption-compact">
          <details>
            <summary>
              <span>
                {p.shortSite}, {p.place}, <time dateTime={p.acquired}>{p.acquired.slice(0, 4)}</time>.{" "}
                <span className="whitespace-nowrap">· {p.byline}</span>
              </span>
              <span className="plate-more">Photo details</span>
            </summary>
            <div className="plate-caption">
              {description}
              {credit}
            </div>
          </details>
        </figcaption>
      ) : (
        <figcaption className="plate-caption">
          {description}
          {credit}
        </figcaption>
      )}
    </figure>
  );
}
