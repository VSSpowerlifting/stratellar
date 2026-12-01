// Marker Bed construction, ported verbatim from lib/brand-mark.ts (`markerBed`), and the
// strata band exactly as scripts/brand/build-brand-assets.mjs draws it (`strataBand`):
// beds 16/8/16 with 5-unit gaps, a 13-unit throw, a 4.5-unit fault leaning 7 units, fault at 0.68.
// Kept as a port (not an import) because this build runs under plain Node without tsx.

const round = (n) => Math.round(n * 100) / 100;

export function markerBed(spec) {
  const section = spec.beds.reduce((a, b) => a + b, 0) + spec.gap * (spec.beds.length - 1);
  const height = section + spec.throw;
  const centre = spec.width * (spec.faultAt ?? 0.5);
  const faultAt = (y) => centre + spec.slant * (0.5 - y / height);
  const shapes = [];
  for (const side of ["left", "right"]) {
    let y = side === "left" ? spec.throw : 0;
    spec.beds.forEach((thickness, index) => {
      const top = y;
      const bottom = y + thickness;
      const role = index === spec.marker ? "marker" : "bed";
      const d =
        side === "left"
          ? `M0 ${round(top)}H${round(faultAt(top) - spec.fault / 2)}L${round(faultAt(bottom) - spec.fault / 2)} ${round(bottom)}H0Z`
          : `M${round(faultAt(top) + spec.fault / 2)} ${round(top)}H${spec.width}V${round(bottom)}H${round(faultAt(bottom) + spec.fault / 2)}Z`;
      shapes.push({ d, role });
      y = bottom + spec.gap;
    });
  }
  return { width: spec.width, height: round(height), shapes };
}

/** A strata band `width` × `height` px, drawn in the band's own units (height / 63). */
export function strataBandSvg({ width, height, bed, marker, faultAt = 0.68 }) {
  const unit = height / 63;
  const g = markerBed({ width: width / unit, beds: [16, 8, 16], marker: 1, gap: 5, throw: 13, fault: 4.5, slant: 7, faultAt });
  const paths = g.shapes.map((s) => `<path fill="${s.role === "marker" ? marker : bed}" d="${s.d}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${round(g.width)} ${g.height}" preserveAspectRatio="none" aria-hidden="true">${paths}</svg>`;
}
