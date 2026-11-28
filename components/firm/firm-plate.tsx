import { getImageProps } from "next/image";
import { cn } from "@/lib/utils";
import { formatDateLongUS } from "@/lib/format";
import { firmPhotographs, type FirmPhotographId, type Photograph } from "@/lib/photography";

/**
 * A registered documentary photograph on a firm page, with a short factual caption: the site, the place, the
 * date, the photographer, and the license. `frame` sets the aspect ratio by breakpoint. Where the registry
 * holds an upright crop and `uprightFrom` names the breakpoint at which the frame turns upright, that crop is
 * served from there up, so each layout gets a crop made for it. `limits` adds the registry's sentence
 * on what the picture does not show. Color is left as photographed; nothing is laid over the image.
 */
export function FirmPlate({
  photo,
  frame = "aspect-[3/2]",
  sizes = "100vw",
  uprightFrom,
  uprightSizes,
  priority = false,
  limits = false,
  className,
}: {
  photo: FirmPhotographId;
  frame?: string;
  sizes?: string;
  /** CSS min-width, such as "64rem", from which the upright crop replaces the landscape one. */
  uprightFrom?: string;
  uprightSizes?: string;
  priority?: boolean;
  limits?: boolean;
  className?: string;
}) {
  const p: Photograph = firmPhotographs[photo];
  const loading = priority ? ("eager" as const) : ("lazy" as const);
  const { props: img } = getImageProps({ src: p.src, width: p.width, height: p.height, alt: p.alt, sizes, loading });
  const upright =
    p.portrait && uprightFrom
      ? getImageProps({ ...p.portrait, alt: p.alt, sizes: uprightSizes ?? sizes, loading }).props
      : null;
  return (
    <figure className={cn("m-0", className)}>
      <div className={cn("photo-plate", frame)}>
        <picture>
          {upright ? (
            <source media={`(min-width: ${uprightFrom})`} srcSet={upright.srcSet} sizes={upright.sizes} />
          ) : null}
          <img
            {...img}
            alt={p.alt}
            fetchPriority={priority ? "high" : undefined}
            className="absolute inset-0"
            style={{ ...img.style, objectPosition: p.focus }}
          />
        </picture>
      </div>
      <figcaption className="firm-caption">
        {p.site}, {p.place}, <time dateTime={p.acquired}>{p.dateLabel ?? formatDateLongUS(p.acquired)}</time>.
        {limits && p.limits ? ` ${p.limits}` : null}{" "}
        <span className="whitespace-nowrap">
          Photo: <a href={p.sourceUrl} className="link-quiet">{p.byline}</a>
        </span>
        , {p.credit.includes("cropped") ? "cropped, " : ""}
        <a href={p.rights.url} className="link-quiet whitespace-nowrap">{p.license}</a>.
      </figcaption>
    </figure>
  );
}
