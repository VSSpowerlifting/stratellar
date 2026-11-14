/**
 * Parsers for the Census Bureau "Merchandise Trade Imports" (IMDB) monthly files.
 *
 * Layout: https://www.census.gov/foreign-trade/reference/products/layouts/imdb.html
 * Positions below are the published 1-based inclusive positions. Every numeric
 * field must be all digits; anything else throws rather than being coerced.
 */

type Span = readonly [number, number];

function field(line: string, [from, to]: Span): string {
  return line.slice(from - 1, to);
}

function int(line: string, span: Span, name: string): number {
  const raw = field(line, span);
  // Numeric fields are right-justified, padded with zeros or (card counts) spaces.
  if (!/^ *\d+$/.test(raw)) throw new Error(`IMDB: ${name} is not an unsigned integer: "${raw}"`);
  const n = Number(raw.trimStart());
  if (!Number.isSafeInteger(n)) throw new Error(`IMDB: ${name} exceeds safe integer range: ${raw}`);
  return n;
}

function stripEol(line: string): string {
  return line.replace(/\r?\n$/, "").replace(/\r$/, "");
}

/** IMP_DETL.TXT, record length 688. */
export const DETL = {
  length: 688,
  commodity: [1, 10],
  ctyCode: [11, 14],
  ctySubcode: [15, 16],
  distEntry: [17, 18],
  distUnlad: [19, 20],
  rateProv: [21, 22],
  year: [23, 26],
  month: [27, 28],
  cardsMo: [29, 43],
  conQy1Mo: [44, 58],
  conQy2Mo: [59, 73],
  conValMo: [74, 88],
  genQy1Mo: [149, 163],
  genQy2Mo: [164, 178],
  genValMo: [179, 193],
  cardsYr: [359, 373],
  conQy1Yr: [374, 388],
  conQy2Yr: [389, 403],
  conValYr: [404, 418],
  genQy1Yr: [479, 493],
  genQy2Yr: [494, 508],
  genValYr: [509, 523],
} as const;

export interface DetlRecord {
  commodity: string;
  ctyCode: string;
  ctySubcode: string;
  distEntry: string;
  distUnlad: string;
  rateProv: string;
  year: number;
  month: number;
  /** Statistical month only. */
  mo: Flows;
  /** Year to date through `month`. */
  yr: Flows;
}

export interface Flows {
  /** Number of entries ("card count"). */
  cards: number;
  /** Imports for consumption, quantity 1 (for tungsten lines: kilograms, gross). */
  conQy1: number;
  /** Imports for consumption, quantity 2 (for tungsten lines: content kilograms, W). */
  conQy2: number;
  /** Imports for consumption, customs value, US dollars. */
  conVal: number;
  genQy1: number;
  genQy2: number;
  genVal: number;
}

export function parseDetl(rawLine: string): DetlRecord {
  const line = stripEol(rawLine);
  if (line.length !== DETL.length) throw new Error(`IMP_DETL: record length ${line.length}, expected ${DETL.length}`);
  const commodity = field(line, DETL.commodity);
  if (!/^\d{10}$/.test(commodity)) throw new Error(`IMP_DETL: bad commodity "${commodity}"`);
  const ctyCode = field(line, DETL.ctyCode);
  if (!/^\d{4}$/.test(ctyCode)) throw new Error(`IMP_DETL: bad country code "${ctyCode}"`);
  const flows = (p: "Mo" | "Yr"): Flows => ({
    cards: int(line, DETL[`cards${p}`], `cards${p}`),
    conQy1: int(line, DETL[`conQy1${p}`], `conQy1${p}`),
    conQy2: int(line, DETL[`conQy2${p}`], `conQy2${p}`),
    conVal: int(line, DETL[`conVal${p}`], `conVal${p}`),
    genQy1: int(line, DETL[`genQy1${p}`], `genQy1${p}`),
    genQy2: int(line, DETL[`genQy2${p}`], `genQy2${p}`),
    genVal: int(line, DETL[`genVal${p}`], `genVal${p}`),
  });
  return {
    commodity,
    ctyCode,
    ctySubcode: field(line, DETL.ctySubcode),
    distEntry: field(line, DETL.distEntry),
    distUnlad: field(line, DETL.distUnlad),
    rateProv: field(line, DETL.rateProv),
    year: int(line, DETL.year, "year"),
    month: int(line, DETL.month, "month"),
    mo: flows("Mo"),
    yr: flows("Yr"),
  };
}

/** IMP_COMM.TXT (official commodity totals), record length 732. */
export const COMM = {
  length: 732,
  commodity: [1, 10],
  unitQy1: [61, 63],
  unitQy2: [64, 66],
  year: [67, 70],
  month: [71, 72],
  cardsMo: [73, 87],
  conQy1Mo: [88, 102],
  conQy2Mo: [103, 117],
  conValMo: [118, 132],
  cardsYr: [403, 417],
  conQy1Yr: [418, 432],
  conQy2Yr: [433, 447],
  conValYr: [448, 462],
} as const;

export interface CommRecord {
  commodity: string;
  unitQy1: string;
  unitQy2: string;
  year: number;
  month: number;
  mo: { cards: number; conQy1: number; conQy2: number; conVal: number };
  yr: { cards: number; conQy1: number; conQy2: number; conVal: number };
}

export function parseComm(rawLine: string): CommRecord {
  const line = stripEol(rawLine);
  if (line.length !== COMM.length) throw new Error(`IMP_COMM: record length ${line.length}, expected ${COMM.length}`);
  const part = (p: "Mo" | "Yr") => ({
    cards: int(line, COMM[`cards${p}`], `cards${p}`),
    conQy1: int(line, COMM[`conQy1${p}`], `conQy1${p}`),
    conQy2: int(line, COMM[`conQy2${p}`], `conQy2${p}`),
    conVal: int(line, COMM[`conVal${p}`], `conVal${p}`),
  });
  return {
    commodity: field(line, COMM.commodity),
    unitQy1: field(line, COMM.unitQy1).trim(),
    unitQy2: field(line, COMM.unitQy2).trim(),
    year: int(line, COMM.year, "year"),
    month: int(line, COMM.month, "month"),
    mo: part("Mo"),
    yr: part("Yr"),
  };
}

/** CONCORD.TXT, record length 235. */
export interface ConcordRecord {
  commodity: string;
  description: string;
  abbreviation: string;
  unitQy1: string;
  unitQy2: string;
}

export function parseConcord(rawLine: string): ConcordRecord {
  const line = stripEol(rawLine);
  if (line.length !== 235) throw new Error(`CONCORD: record length ${line.length}, expected 235`);
  return {
    commodity: field(line, [1, 10]),
    description: field(line, [11, 160]).trim(),
    abbreviation: field(line, [161, 210]).trim(),
    unitQy1: field(line, [211, 213]).trim(),
    unitQy2: field(line, [214, 216]).trim(),
  };
}

/** COUNTRY.TXT, record length 61. */
export function parseCountry(rawLine: string): { code: string; name: string } {
  const line = stripEol(rawLine);
  if (line.length !== 61) throw new Error(`COUNTRY: record length ${line.length}, expected 61`);
  const code = field(line, [1, 4]);
  if (!/^\d{4}$/.test(code)) throw new Error(`COUNTRY: bad code "${code}"`);
  return { code, name: field(line, [12, 61]).trim() };
}

export function splitLines(text: string): string[] {
  return text.split("\n").filter((l) => l.replace(/\r$/, "") !== "");
}
