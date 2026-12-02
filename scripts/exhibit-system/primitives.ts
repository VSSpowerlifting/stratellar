// Shared slide frame, design tokens and the recording helper factory.
//
// Geometry (exhibit system v2): 13.333 x 7.5 in on a plaster ground, sentence-case
// section label, 26pt Archivo assertion title, 14pt measure subtitle, hairline
// rules at y = 2.26 (with a registration tick) and 6.88, 10pt source footer. The
// header block is tightened from the first master so the exhibit holds about 60%
// of the slide height; the interpretation is a ruled reading column (split) or a
// ruled strip (wide). See VISUAL_SYSTEM_V2.md for the reasoning. Colours and type families come from the single publication
// token file (docs/design/publication-tokens.json), the Architectural Research
// Studio identity shared with the website. Spectral appears only on covers and
// dividers (never inside an exhibit) and never below 28 pt.
// No pptxgenjs import: the slide object is passed in.

import { FONT_EDITORIAL, FONT_TEXT, hex, neutralHex, rampHex } from "../publication/tokens";
import type {
  Area,
  ChartSeries,
  ElementRecord,
  ElementRole,
  Fixture,
  Opts,
  PptxSlide,
  RenderHelpers,
  TableCell,
  TextRun,
} from "./types";

export const FONT = FONT_TEXT;
/** Editorial display face: covers, section dividers and one-sentence statements only. */
export const FONT_SERIF = FONT_EDITORIAL;
/** Spectral is never set below this size (Presentation Standard v3, section 4). */
export const SERIF_MIN_PT = 28;

/**
 * Colour tokens (hex without '#'), read from docs/design/publication-tokens.json.
 * Key names are kept from the earlier palette so renderers keep their meaning:
 * `paper` is the plaster slide ground, `ink` graphite, `accent` the single
 * emphasised mark (malachite), `neutral*` the graphite-tinted functional greys.
 * Light text (`plate`) sits only on graphite or malachite fills.
 */
export const C = {
  paper: hex("plaster"),
  chalk: hex("chalk"),
  plate: hex("plate"),
  soft: hex("elevated"), // table heads, selected rows, soft bands
  ink: hex("graphite"),
  muted: hex("slate"),
  faint: hex("faint"),
  border: hex("border"),
  borderStrong: hex("borderStrong"),
  accent: hex("malachite"), // single highlighted result
  negative: hex("hematite"), // decline, control, ended or lapsed
  ochre: hex("ochre"), // designation or caution: rules and markers only
  neutral: neutralHex("mid"), // default data mark
  neutralLight: neutralHex("light"), // secondary / comparison mark
  neutralDark: neutralHex("dark"),
} as const;

/** The five sequential-ramp tokens, light to dark. */
const RAMP_STEPS: readonly string[] = rampHex();

/** Mix a token colour toward another (default: the plaster ground). t = 0 keeps `color`, 1 returns `toward`. Deterministic. */
export function tint(color: string, t: number, toward: string = C.paper): string {
  const ch = (hx: string, i: number) => parseInt(hx.slice(i, i + 2), 16);
  return [0, 2, 4]
    .map((i) => Math.round(ch(color, i) + (ch(toward, i) - ch(color, i)) * t).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

/**
 * Semantic mark colours (visual system v2). Every value is an exact publication token
 * (palette, neutral or sequential-ramp step), so scripts/publication/check_deck.py passes the
 * decks unchanged and the palette has one source. Meaning is fixed across the portfolio:
 * - focus: the one result the title is about (malachite). Never decoration.
 * - base: the ordinary measured mark, a quiet graphite-grey that lets the focus carry.
 * - context: comparison, prior period, reference or "other" marks.
 * - positive / negative: signed movements (malachite-tint rise, hematite fall).
 * - caution: thresholds, designations and conditional states (ochre), rules and markers first.
 * - pending: not-yet-reached or unknown states; drawn hollow or in the soft neutral, never as zero.
 * - grid: gridlines and guide rules that must sit behind the data.
 */
export const MARK = {
  focus: C.accent,
  focusSoft: RAMP_STEPS[0], // #e6ede9, bands and tracks only
  focusMid: RAMP_STEPS[2], // #8fb3a6, secondary step of an ordered pair
  base: C.neutral, // #83888d, 3.3:1 on plaster
  context: C.neutralLight, // #c8cbcc, 1.5:1: only on labelled, outlined or bounded marks
  contextSoft: C.border,
  positive: RAMP_STEPS[3], // #4f8272, 4.0:1
  negative: C.negative,
  negativeSoft: C.chalk, // a hollow fill: pair with a hematite outline
  caution: C.ochre,
  cautionSoft: C.chalk, // a hollow fill: pair with an ochre outline
  pending: C.border,
  grid: C.border,
  band: C.soft,
} as const;

/**
 * Categorical series order for the few exhibits that need more than focus + context
 * (multi-series lines, grouped bars). Use in order; stop at four series and switch to
 * small multiples beyond that.
 */
export const SERIES: readonly string[] = [C.accent, C.neutralDark, C.ochre, C.neutral];

/** Single-hue malachite ramp for ordered magnitude, light to dark (step 5 is the series malachite). */
export const RAMP: readonly string[] = RAMP_STEPS;

/**
 * A colour on the sequential ramp at position p (0 = step 1, 4 = step 5), interpolated in RGB
 * between the two adjacent steps. check_deck.py accepts these as on-ramp colours.
 */
export function rampAt(p: number): string {
  const q = Math.max(0, Math.min(RAMP_STEPS.length - 1, p));
  const i = Math.min(RAMP_STEPS.length - 2, Math.floor(q));
  const f = q - i;
  const ch = (hx: string, k: number) => parseInt(hx.slice(k, k + 2), 16);
  const a = RAMP_STEPS[i];
  const b = RAMP_STEPS[i + 1];
  return [0, 2, 4]
    .map((k) => Math.round(ch(a, k) + (ch(b, k) - ch(a, k)) * f).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

export const SLIDE_W = 13.333;
export const SLIDE_H = 7.5;

const LEFT = 0.62;
const RIGHT_EDGE = 12.67;
const CONTENT_TOP = 2.46;
const CONTENT_BOTTOM = 6.72;
const RULE_TOP = 2.26;
const RULE_BOTTOM = 6.88;
/** Reading column (split layout): a ruled column to the right of the exhibit. */
const COLUMN_RULE_X = 9.74;
const COLUMN_X = 9.96;
const COLUMN_W = RIGHT_EDGE - COLUMN_X;
/** Interpretation strip (wide layout). */
const STRIP_H = 0.6;
const STRIP_GAP = 0.14;

export const SPLIT_AREA: Area = { x: LEFT, y: CONTENT_TOP, w: 8.8, h: CONTENT_BOTTOM - CONTENT_TOP };
export const WIDE_AREA: Area = { x: LEFT, y: CONTENT_TOP, w: RIGHT_EDGE - LEFT, h: CONTENT_BOTTOM - CONTENT_TOP - STRIP_H - STRIP_GAP };

/**
 * Type scale in points, from Presentation Standard v2 (type ranges) and the accepted master.
 * The assertion title stays at the master's 26 pt; the standard's 28-34 pt range is a known
 * deviation recorded in the exhibit-system README.
 */
export const TYPE = {
  title: 26,
  subtitle: 14,
  body: 15, // interpretation column (split layout)
  strip: 15, // interpretation strip (wide layout)
  figure: 20, // the one emphasised figure an exhibit may carry (focus value, total, closing level)
  value: 13, // emphasised data label
  label: 12, // preferred data label
  axis: 11,
  dense: 11, // smallest exhibit text: axis ticks, legends, dense node labels
  footnote: 10, // source line, badges, kicker-style headings
} as const;

/**
 * Smallest permitted size by element role. makeHelpers refuses anything smaller, so a
 * renderer (or a research spec) cannot ship type below the standard's floors.
 */
export const MIN_PT: Readonly<Record<ElementRole, number>> = {
  frame: TYPE.footnote,
  annot: TYPE.footnote,
  data: TYPE.dense,
  label: TYPE.dense,
  axis: TYPE.dense,
  legend: TYPE.dense,
};

function num(v: unknown): number | undefined {
  return typeof v === "number" && Number.isFinite(v) ? v : undefined;
}

/** Every explicit font size on an element: the base option, per-run or per-cell overrides, chart *FontSize keys. */
export function fontSizesOf(kind: "text" | "chart" | "table", options: Opts, content?: unknown): number[] {
  const out: number[] = [];
  const push = (v: unknown) => {
    const n = num(v);
    if (n !== undefined) out.push(n);
  };
  if (kind === "chart") {
    for (const [k, v] of Object.entries(options)) if (k.endsWith("FontSize")) push(v);
    return out;
  }
  push(options.fontSize);
  if (kind === "text" && Array.isArray(content)) {
    for (const r of content as TextRun[]) push(r.options?.fontSize);
  }
  if (kind === "table" && Array.isArray(content)) {
    for (const row of content as TableCell[][]) for (const c of row) push(c.options?.fontSize);
  }
  return out;
}

export const SYNTHETIC_NOTICE = "Synthetic demonstration data — not a Stratellar finding";

/** Research output is always draft; technical QC cannot authorize publication. */
export const DRAFT_BADGE = "DRAFT · REVIEW GATES PENDING";

export interface FrameSpec {
  /** Section label above the title; an empty string draws none. */
  label: string;
  slideNumber: number;
  fixture: Fixture;
  /** Draw the "Interpretation" heading beside the annotation (default true). */
  annotationHeading?: boolean;
}

/** Element-recording helper factory. Every object gets a role-prefixed `objectName`. */
export function makeHelpers(
  slide: PptxSlide,
  area: Area,
  records: ElementRecord[],
  shapeTypes: Readonly<Record<string, string>>,
  chartTypes: Readonly<Record<string, string>>,
): RenderHelpers {
  const used = new Set<string>();
  const nm = (role: ElementRole, name: string) => {
    const full = `${role}:${name}`;
    if (used.has(full)) throw new Error(`duplicate element name ${full}`);
    used.add(full);
    return full;
  };
  const sized = (objectName: string, role: ElementRole, sizes: number[]): number | undefined => {
    if (!sizes.length) return undefined;
    const min = Math.min(...sizes);
    if (min < MIN_PT[role]) {
      throw new Error(`type below the ${MIN_PT[role]} pt floor for role "${role}": ${objectName} uses ${min} pt`);
    }
    return min;
  };
  return {
    area,
    shapes: shapeTypes,
    charts: chartTypes,
    chart(name, type, data: ChartSeries[], options: Opts, helper = false) {
      const objectName = nm("data", name);
      const minPt = sized(objectName, "data", fontSizesOf("chart", options));
      slide.addChart(type, data, { ...options, objectName, altText: options.altText ?? name });
      records.push({
        name: objectName,
        role: "data",
        tier: helper ? "native-chart-with-helper-series" : "native-chart",
        kind: "chart",
        ...(minPt === undefined ? {} : { minPt }),
      });
    },
    shape(name, role, shape, options) {
      const objectName = nm(role, name);
      slide.addShape(shape, { ...options, objectName });
      records.push({ name: objectName, role, tier: "native-shapes", kind: "shape" });
    },
    line(name, role, options) {
      const objectName = nm(role, name);
      slide.addShape(shapeTypes.line, { ...options, objectName });
      records.push({ name: objectName, role, tier: "native-shapes", kind: "line" });
    },
    text(name, role, text: string | TextRun[], options) {
      const objectName = nm(role, name);
      const sizes = fontSizesOf("text", options, text);
      const minPt = sized(objectName, role, sizes);
      const faces = [options.fontFace, ...(Array.isArray(text) ? (text as TextRun[]).map((r) => r.options?.fontFace) : [])];
      if (faces.includes(FONT_SERIF)) {
        if (role !== "frame") throw new Error(`${FONT_SERIF} is for covers and dividers only: ${objectName} has role "${role}"`);
        if (!sizes.length || Math.min(...sizes) < SERIF_MIN_PT) {
          throw new Error(`${FONT_SERIF} must be set at ${SERIF_MIN_PT} pt or larger: ${objectName}`);
        }
      }
      slide.addText(text, { fontFace: FONT, color: C.ink, margin: 0, ...options, objectName });
      records.push({ name: objectName, role, tier: "text", kind: "text", ...(minPt === undefined ? {} : { minPt }) });
    },
    table(name, rows: TableCell[][], options) {
      const objectName = nm("data", name);
      const minPt = sized(objectName, "data", fontSizesOf("table", options, rows));
      slide.addTable(rows, { fontFace: FONT, color: C.ink, ...options, objectName });
      records.push({ name: objectName, role: "data", tier: "table", kind: "table", ...(minPt === undefined ? {} : { minPt }) });
    },
    image(name, role, options) {
      if (role !== "frame") throw new Error(`raster image ${name} must use role "frame"; data elements stay native`);
      if (typeof options.altText !== "string" || !options.altText.trim()) throw new Error(`raster image ${name} needs alt text`);
      const objectName = nm(role, name);
      slide.addImage({ ...options, objectName });
      records.push({ name: objectName, role, tier: "raster", kind: "image" });
    },
  };
}

/**
 * Draws the standard exhibit frame and returns the content area.
 * The frame itself is recorded with role `frame` / `annot`.
 */
export function drawFrame(h: RenderHelpers, spec: FrameSpec): void {
  const f = spec.fixture;
  const wide = f.layout === "wide";
  const W = RIGHT_EDGE - LEFT;
  if (spec.label.trim()) {
    h.text("section-label", "frame", spec.label, {
      x: LEFT, y: 0.4, w: 8.2, h: 0.28, fontSize: 11, bold: true, color: C.accent, valign: "middle",
    });
  }
  const heading = spec.annotationHeading !== false;
  const synthetic = f.classification === "synthetic-demonstration";
  // Status stamps stay all-caps because tests and review checks pin the exact strings; no tracking.
  // The synthetic stamp is quiet (the footer repeats it in full); the research draft stamp stays prominent.
  if (synthetic) {
    h.text("synthetic-badge", "frame", "SYNTHETIC DEMONSTRATION DATA", {
      x: 8.9, y: 0.4, w: 3.05, h: 0.28, fontSize: TYPE.footnote, color: C.faint, align: "right", valign: "middle",
    });
  } else {
    h.text("draft-badge", "frame", DRAFT_BADGE, {
      x: 8.9, y: 0.4, w: 3.05, h: 0.28, fontSize: TYPE.footnote, bold: true, color: C.accent, align: "right", valign: "middle",
    });
  }
  h.text("slide-number", "frame", String(spec.slideNumber), {
    x: 12.07, y: 0.4, w: 0.6, h: 0.28, fontSize: 11, color: C.muted, align: "right", valign: "middle",
  });
  h.text("title", "frame", f.title, {
    x: LEFT, y: 0.78, w: W, h: 0.98, fontSize: TYPE.title, bold: true, color: C.ink, valign: "top", fit: "none",
    lineSpacingMultiple: 0.94,
  });
  h.text("subtitle", "frame", f.subtitle, {
    x: LEFT, y: 1.8, w: W, h: 0.34, fontSize: TYPE.subtitle, color: C.muted, valign: "top",
  });
  for (const [n, y] of [["rule-top", RULE_TOP], ["rule-bottom", RULE_BOTTOM]] as const) {
    h.shape(n, "frame", h.shapes.rect, {
      x: LEFT, y, w: W, h: 0.012, fill: { color: C.border }, line: { color: C.border, width: 0 },
    });
  }
  // Registration tick: the site's sheet rule carries one at its centre.
  h.shape("rule-tick", "frame", h.shapes.rect, {
    x: LEFT + W / 2 - 0.006, y: RULE_TOP - 0.05, w: 0.012, h: 0.112,
    fill: { color: C.borderStrong }, line: { color: C.borderStrong, width: 0 },
  });
  const footer = f.sourceLinks?.length
    ? [{ text: "Sources: " }, ...f.sourceLinks.flatMap(({ label, url }, i) => [
        ...(i ? [{ text: "  ·  " }] : []),
        { text: label, options: { hyperlink: { url }, color: C.accent } },
      ])]
    : synthetic ? `Source: ${f.source} · ${SYNTHETIC_NOTICE}` : `Source: ${f.source}`;
  h.text("source-footer", "frame", footer, {
    x: LEFT, y: RULE_BOTTOM + 0.08, w: W, h: 0.36, fontSize: TYPE.footnote, color: C.faint, valign: "top",
  });

  if (wide) {
    const y = WIDE_AREA.y + WIDE_AREA.h + STRIP_GAP;
    h.shape("interpretation-bar", "annot", h.shapes.rect, {
      x: LEFT, y: y + 0.04, w: 0.035, h: STRIP_H - 0.08, fill: { color: C.accent }, line: { color: C.accent, width: 0 },
    });
    h.text("interpretation", "annot", [
      ...(heading ? [{ text: "Interpretation  ", options: { bold: true, color: C.accent, fontSize: TYPE.strip } }] : []),
      { text: f.annotation, options: { color: C.ink, fontSize: TYPE.strip } },
    ], { x: LEFT + 0.2, y, w: W - 0.2, h: STRIP_H, valign: "middle", lineSpacingMultiple: 1.04 });
  } else {
    // Reading column: a full-height hairline defines the column; a short malachite cap marks its head.
    h.shape("interpretation-rule", "annot", h.shapes.rect, {
      x: COLUMN_RULE_X, y: CONTENT_TOP, w: 0.012, h: CONTENT_BOTTOM - CONTENT_TOP,
      fill: { color: C.border }, line: { color: C.border, width: 0 },
    });
    h.shape("interpretation-bar", "annot", h.shapes.rect, {
      x: COLUMN_RULE_X - 0.012, y: CONTENT_TOP, w: 0.035, h: 0.46, fill: { color: C.accent }, line: { color: C.accent, width: 0 },
    });
    if (heading) {
      h.text("interpretation-heading", "annot", "Interpretation", {
        x: COLUMN_X, y: CONTENT_TOP, w: COLUMN_W, h: 0.26, fontSize: 11, bold: true, color: C.accent, valign: "top",
      });
    }
    h.text("interpretation", "annot", f.annotation, {
      x: COLUMN_X, y: heading ? CONTENT_TOP + 0.36 : CONTENT_TOP, w: COLUMN_W, h: 3.7, fontSize: TYPE.body, color: C.ink, valign: "top",
      lineSpacingMultiple: 1.08, paraSpaceAfter: 4,
    });
  }
}

export function contentArea(f: Fixture): Area {
  return f.layout === "wide" ? WIDE_AREA : SPLIT_AREA;
}

/** Light value gridline for charts whose reader needs to read level against a scale. */
export const GRID_LINE = { style: "solid", size: 0.5, color: MARK.grid } as const;

/** Standard native-chart options: Archivo, ink/muted, no gridlines, no tick marks, no legend, no chart border. */
export function chartDefaults(area: Area, extra: Opts = {}): Opts {
  return {
    x: area.x,
    y: area.y,
    w: area.w,
    h: area.h,
    plotArea: { fill: { color: C.paper } },
    chartArea: { fill: { color: C.paper }, roundedCorners: false },
    catAxisLabelFontFace: FONT,
    catAxisLabelFontSize: TYPE.axis,
    catAxisLabelColor: C.ink,
    valAxisLabelFontFace: FONT,
    valAxisLabelFontSize: TYPE.axis,
    valAxisLabelColor: C.faint,
    catAxisLineShow: true,
    catAxisLineColor: C.borderStrong,
    catAxisLineSize: 0.75,
    catAxisMajorTickMark: "none",
    catAxisMinorTickMark: "none",
    valAxisMajorTickMark: "none",
    valAxisMinorTickMark: "none",
    valAxisLineShow: false,
    valGridLine: { style: "none" },
    catGridLine: { style: "none" },
    showLegend: false,
    legendFontFace: FONT,
    legendFontSize: TYPE.dense,
    legendColor: C.ink,
    dataLabelFontFace: FONT,
    dataLabelFontSize: TYPE.label,
    dataLabelColor: C.ink,
    titleFontFace: FONT,
    ...extra,
  };
}

/**
 * Table-head cell options: no fill, muted semibold label, one graphite rule beneath. The rule,
 * not a tinted band, separates head from body (v2: tinted head bands read as spreadsheet chrome).
 */
export const HEAD_CELL = {
  bold: true,
  fontSize: 11,
  color: C.muted,
  fill: { color: C.paper },
  valign: "bottom",
  border: [{ type: "none" }, { type: "none" }, { type: "solid", pt: 1, color: C.neutralDark }, { type: "none" }],
} as const;

/** Table-body row rule: a hairline under each row; no vertical rules, no zebra. */
export const ROW_RULE = [{ type: "none" }, { type: "none" }, { type: "solid", pt: 0.5, color: C.border }, { type: "none" }] as const;

/** Horizontal hairline across a span (a zero-height rect renders more reliably than a connector). */
export function hairline(h: RenderHelpers, name: string, role: ElementRole, x: number, y: number, w: number, color: string = C.border): void {
  h.shape(name, role, h.shapes.rect, { x, y, w, h: 0.012, fill: { color }, line: { color, width: 0 } });
}

/** Vertical hairline. */
export function vline(h: RenderHelpers, name: string, role: ElementRole, x: number, y: number, hh: number, color: string = C.border): void {
  h.shape(name, role, h.shapes.rect, { x, y, w: 0.012, h: hh, fill: { color }, line: { color, width: 0 } });
}

/** Linear scale helper. */
export function scale(d0: number, d1: number, r0: number, r1: number): (v: number) => number {
  const k = d1 === d0 ? 0 : (r1 - r0) / (d1 - d0);
  return (v: number) => r0 + (v - d0) * k;
}

/** Deterministic number formatting: one numeric grammar (decimal point, comma thousands, U+2212 minus). */
export function fmt(v: number, dp = 0, opts: { sign?: boolean; suffix?: string; prefix?: string } = {}): string {
  const abs = Math.abs(v);
  const fixed = abs.toFixed(dp);
  const [int, dec] = fixed.split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const body = dec ? `${grouped}.${dec}` : grouped;
  const neg = v < 0 && Number(fixed) !== 0;
  const sign = neg ? "−" : opts.sign && Number(fixed) !== 0 ? "+" : "";
  return `${sign}${opts.prefix ?? ""}${body}${opts.suffix ?? ""}`;
}

/** Number format code for native chart labels with the given decimals. */
export function formatCode(dp: number, suffix = ""): string {
  const base = dp > 0 ? `#,##0.${"0".repeat(dp)}` : "#,##0";
  return suffix ? `${base}"${suffix}"` : base;
}

/**
 * Estimated rendered width (inches) of a string in Archivo at `pt`. A deterministic
 * approximation (average advance 0.5 em, 0.56 em bold) for placing direct labels and
 * sizing legend items; allow about 10% slack where a clip would lose meaning.
 */
export function textWidth(text: string, pt: number, bold = false): number {
  return (text.length * pt * (bold ? 0.56 : 0.5)) / 72;
}

export interface LegendStyle {
  fill?: string;
  line?: string;
  dash?: string;
  /** Key glyph: "swatch" (default, a small square), "dot", "ring" (hollow dot), "line" or "box" (outlined rectangle for hollow or dashed states). */
  kind?: "swatch" | "dot" | "ring" | "line" | "box";
}

/**
 * Colour-keyed legend item, laid out left to right. Returns the next x.
 * Keys are small and unboxed so the legend reads as a caption, not as chrome; prefer
 * direct labels on the marks and use a legend only when direct labelling would collide.
 * With no explicit `width` the item is sized to its label.
 */
export function legendItem(
  h: RenderHelpers,
  name: string,
  x: number,
  y: number,
  label: string,
  style: LegendStyle,
  width?: number,
): number {
  const kind = style.kind ?? "swatch";
  const cy = y + 0.13;
  const stroke = style.line ?? style.fill ?? C.ink;
  if (kind === "line") {
    h.shape(`${name}-key`, "legend", h.shapes.line, {
      x, y: cy, w: 0.26, h: 0, line: { color: stroke, width: 1.75, dashType: style.dash ?? "solid" },
    });
  } else if (kind === "dot" || kind === "ring") {
    h.shape(`${name}-key`, "legend", h.shapes.ellipse, {
      x: x + 0.05, y: cy - 0.065, w: 0.13, h: 0.13,
      fill: kind === "ring" || !style.fill ? { color: C.paper } : { color: style.fill },
      line: { color: stroke, width: kind === "ring" ? 1.25 : 0.5 },
    });
  } else if (kind === "box") {
    h.shape(`${name}-key`, "legend", h.shapes.rect, {
      x, y: cy - 0.065, w: 0.22, h: 0.13,
      fill: style.fill ? { color: style.fill } : { color: C.paper },
      line: { color: stroke, width: 0.75, dashType: style.dash ?? "solid" },
    });
  } else {
    h.shape(`${name}-key`, "legend", h.shapes.rect, {
      x: x + 0.02, y: cy - 0.065, w: 0.13, h: 0.13,
      fill: { color: style.fill ?? C.ink }, line: { color: style.fill ?? C.ink, width: 0 },
    });
  }
  const keyW = kind === "line" || kind === "box" ? 0.34 : 0.26;
  const w = width ?? keyW + textWidth(label, TYPE.dense) * 1.12 + 0.34;
  h.text(`${name}-label`, "legend", label, {
    x: x + keyW, y, w: w - keyW, h: 0.26, fontSize: TYPE.dense, color: C.muted, valign: "middle",
  });
  return x + w;
}

/** Unit or scale note, right-aligned on the top edge of an area: muted, upright, 11 pt. */
export function unitNote(h: RenderHelpers, name: string, text: string, area: Area, y: number = area.y): void {
  h.text(name, "axis", text, {
    x: area.x + area.w - 4.2, y, w: 4.2, h: 0.26, fontSize: TYPE.axis, color: C.faint, align: "right", valign: "middle",
  });
}

/** Smallest "nice" axis maximum (1, 2, 2.5, 5 × 10^k) at or above v. */
export function niceMax(v: number): number {
  if (!(v > 0)) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) {
    if (m * p >= v - 1e-9) return m * p;
  }
  return 10 * p;
}
