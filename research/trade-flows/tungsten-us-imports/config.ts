/**
 * Pinned sources, series definitions and windows for the U.S. tungsten
 * imports pilot. Every raw file is identified by URL, byte size and SHA-256;
 * changing any of them is a deliberate, reviewed edit.
 */
import type { Window } from "../lib/metrics";

export const PILOT_ID = "tungsten-us-imports";
export const RETRIEVED_ON = "2026-11-14";
export const RAW_DIR = ".trade-raw";
/** SHA-256 of extract/manifest.json; the build refuses any other manifest. */
export const EXTRACT_MANIFEST_SHA256 = "0fc756e5deb5ca7426447855df1cf66d39864679212bea4b4d32c1f142abc3cc";

export interface RawSource {
  kind: "census-imdb" | "usitc-hts" | "usgs-mis";
  file: string;
  url: string;
  bytes: number;
  sha256: string;
  /** HTTP Last-Modified when retrieved. */
  lastModified: string;
}

const CENSUS = (y: string, f: string, bytes: number, sha256: string, lastModified: string): RawSource => ({
  kind: "census-imdb", file: `census-imdb/${f}.ZIP`, url: `https://www.census.gov/trade/downloads/${y}/Merch/im_m/${f}.ZIP`, bytes, sha256, lastModified,
});
const HTS = (f: string, bytes: number, sha256: string, lastModified: string): RawSource => ({
  kind: "usitc-hts", file: `usitc-hts/${f}.json`, url: `https://www.usitc.gov/sites/default/files/tata/hts/${f}.json`, bytes, sha256, lastModified,
});
const MIS = (m: string, bytes: number, sha256: string, lastModified: string): RawSource => ({
  kind: "usgs-mis", file: `usgs-mis/mis-${m}-tungs.xlsx`,
  url: `https://d9-wret.s3.us-west-2.amazonaws.com/assets/palladium/production/s3fs-public/media/files/mis-${m}-tungs.xlsx`, bytes, sha256, lastModified,
});

export const RAW_SOURCES: readonly RawSource[] = [
  CENSUS("2022", "IMDB2212", 170935295, "f3725a5cf34572abf7db9bfc6001cd23a88da58331977847c7db336d91b69e63", "Tue, 30 Jun 2026 19:21:18 GMT"),
  CENSUS("2023", "IMDB2312", 167953446, "6b29da2c27288487d8cbf1613f4910eac762fcdec0ed88b984ead54a0c2a5eef", "Tue, 30 Jun 2026 19:17:56 GMT"),
  CENSUS("2024", "IMDB2412", 174664430, "92646690747882900a3747b9548d5d72d55e6f002c758aad134002740ab404df", "Tue, 30 Jun 2026 19:14:15 GMT"),
  CENSUS("2025", "IMDB2509", 273226744, "8d84ce467c4613d1c1d40a64b9c206cd126a65a1f93907cbe0efa585f5352df9", "Tue, 30 Jun 2026 18:55:25 GMT"),
  CENSUS("2025", "IMDB2512", 292255561, "c6f1c92d5c6fc35ac1957db788276b6112a169545415338b3a0d045ed9125480", "Tue, 30 Jun 2026 18:55:29 GMT"),
  CENSUS("2026", "IMDB2609", 236676720, "f0430277e7f797967564cb5c0c74d4053b49362ba49b2221fcdbfc28783e68b6", "Wed, 04 Nov 2026 13:34:06 GMT"),
  HTS("hts_2022_basic_json", 8887145, "1ae135f8375a89bfad721c06d585ed47e298baf200dd4255f4a71990859c06b3", "Thu, 27 Jan 2022 16:43:44 GMT"),
  HTS("hts_2022_revision_12_json", 9111748, "e88cff9e5bc3c80f0e9dd3a3fde5f4e61d8a8ae325c70bb369cdeb5aae442fe5", "Thu, 01 Dec 2022 16:32:23 GMT"),
  HTS("hts_2023_basic_edition_json", 9081257, "be0e238d15db3332d664b74ab7d3fdd179b94677c1f371a2520de872947d30d1", "Wed, 04 Jan 2023 16:59:52 GMT"),
  HTS("hts_2024_basic_edition_json", 13873145, "fbaaacf435e5bd0e1a4b3e38aa12d40a7e0043df5c7d8d117a5157cacd1da94c", "Tue, 02 Jan 2024 13:43:28 GMT"),
  HTS("hts_2025_basic_edition_json", 13637579, "fe9de40662e7ab4d263f3dfb2d9090f8f78892bf881ce521628bbb5440829d01", "Thu, 02 Jan 2025 16:36:57 GMT"),
  HTS("hts_2025_revision_32_json", 13887062, "aa2056b68dc18a815fb8f467453dbdf457d73f2b495d3cb2499b3028527743d3", "Mon, 08 Dec 2025 15:00:03 GMT"),
  HTS("hts_2026_basic_edition_json", 13642171, "a718007c8455c93a88ddc68f15f036cee10e9a820065a4c356da1481f4131858", "Wed, 31 Dec 2025 19:23:07 GMT"),
  HTS("hts_2026_revision_23_json", 12642109, "532e0c00ff4300e1e0844b7e4e46d38769f5e66575ad552964d73a12ceabd709", "Tue, 10 Nov 2026 17:03:45 GMT"),
  MIS("202212", 147471, "56eb48c5586849f19c2f7737fcc8e7e5041f3b732ebd96dcac17e3d8efc89229", "Fri, 24 Feb 2023 17:04:42 GMT"),
  MIS("202312", 156126, "3a241823f5af945a01854edf906789954ae044b29a7ae20fcf84bc06abc561f4", "Tue, 12 Mar 2024 17:28:54 GMT"),
  MIS("202412", 187067, "32ae8ce704204877a48735ebed71e1e2a1d6b5cdbc79544a8d7dfefc98c82037", "Mon, 24 Feb 2025 21:30:54 GMT"),
  MIS("202501", 189140, "15afe9a734e606e876c1738edaeabacdca1d7a9e9f87a6ce413dc286947a4851", "Wed, 02 Apr 2025 14:57:54 GMT"),
  MIS("202502", 189357, "649e38be6aa8577184b521bd502b33a28cab58206445c28c4cb5402677f2c846", "Thu, 01 May 2025 13:42:12 GMT"),
  MIS("202503", 189931, "fcfb2f36344ffaeb8b234dc4bb29d17b0839b5947e174af7221712f832cec9b3", "Thu, 29 May 2025 14:55:26 GMT"),
  MIS("202504", 190713, "83fe0400d5cca019116076344eb326b641e34276e3a57766c7fa1f7d2aad4781", "Mon, 07 Jul 2025 13:51:03 GMT"),
  MIS("202505", 191065, "51258c413ae05e1a1790a36b9e3d8191ac5c809229c9af55ce52b6c505ecf4d0", "Thu, 31 Jul 2025 14:27:17 GMT"),
  MIS("202506", 187884, "4cd434b7c6ced97fd5549d2cfc66226478f9a2c22a3b7aa68ab8de89ea4c13c4", "Tue, 23 Sep 2025 17:33:32 GMT"),
  MIS("202507", 202525, "3d46484fc9c93699a51677798e5afaa145eb427d3abbf549bbc8e039d5e124e3", "Wed, 17 Dec 2025 15:09:06 GMT"),
  MIS("202508", 198754, "91d2c4990a856b60ffbca02962fcd0fe2c534fc97fcc893458e9b9ba2e1cda50", "Sat, 20 Dec 2025 15:05:37 GMT"),
  MIS("202512", 189165, "06a2deabedd4dd0d7e0a2d445853915c830707b593a27c8fd755ae5c7c199bc8", "Fri, 06 Mar 2026 17:10:03 GMT"),
  MIS("202601", 28205, "d4525e28068324a52541364067c5dfcd222c5360be06325e717dde00c36008aa", "Thu, 01 Oct 2026 18:20:52 GMT"),
  MIS("202602", 29448, "e513cf9ccfca763f9820e8cf728a6397985740360d2549237242f4f4e9ad420c", "Thu, 01 Oct 2026 18:28:18 GMT"),
  MIS("202603", 31806, "b919a2fea6984b47a1f7eb4c9635eb3174d11f2b2d72b7e2d00258406c679221", "Tue, 13 Oct 2026 17:49:09 GMT"),
  MIS("202604", 31947, "2933d8bbd757f25e01615ee7e9e8c45f55b94e8a815132e0b4f23665106444cd", "Tue, 13 Oct 2026 17:53:49 GMT"),
  MIS("202605", 32251, "2176cdecbb9e99ec529bb5c83783df4240aab6567b95b56d7d36c5dbb184e9e2", "Tue, 13 Oct 2026 17:56:59 GMT"),
  MIS("202606", 32404, "c94a42e6301d659fd7922147d2ad8236f5acf3f9cc6f666936408cabb2759a83", "Tue, 13 Oct 2026 18:00:39 GMT"),
  MIS("202607", 30646, "ec44a261257e1006db019a546b905a57296e6d7d5632d20b6450a98b903192c7", "Tue, 13 Oct 2026 18:03:36 GMT"),
  MIS("202608", 40542, "8aff4133de53df2ad87a69d7fa75b3d76b99ffb9a77868d88e24be3978f739e6", "Thu, 29 Oct 2026 17:02:26 GMT"),
];

/** Census files: the statistical month of their records and the year they describe. */
export const CENSUS_FILES = [
  { id: "IMDB2212", year: 2022, month: 12 },
  { id: "IMDB2312", year: 2023, month: 12 },
  { id: "IMDB2412", year: 2024, month: 12 },
  { id: "IMDB2509", year: 2025, month: 9 },
  { id: "IMDB2512", year: 2025, month: 12 },
  { id: "IMDB2609", year: 2026, month: 9 },
] as const;

/**
 * Detail rows are extracted for these tariff lines (all lines with a
 * tungsten-content quantity, plus scrap). Official totals (IMP_COMM) and the
 * concordance are extracted for every evaluated line.
 */
export const DETAIL_CODES = [
  "2611003000", "2611006000", "2825903000", "2841800010", "2841800020", "2841800050",
  "2849903000", "7202800000", "8101100000", "8101970000",
] as const;

export interface SeriesDef {
  id: string;
  label: string;
  short: string;
  codes: readonly string[];
  stage: string;
  /** Largest W/gross mass ratio physically possible for the product (see README). */
  wGrossCeiling: number;
  ceilingBasis: string;
  /** USGS Mineral Industry Surveys Table 2 column used for the cross-check. */
  usgsColumn: "ores" | "apt" | "powder" | "carbide";
}

export const SERIES: readonly SeriesDef[] = [
  {
    id: "ores-concentrates", label: "Tungsten ores and concentrates", short: "Ores and concentrates",
    codes: ["2611003000", "2611006000"], stage: "Mine output (ore or mineral concentrate)",
    wGrossCeiling: 0.64, ceilingBasis: "Pure scheelite (CaWO₄) is 63.9% W; pure wolframite about 60.5%",
    usgsColumn: "ores",
  },
  {
    id: "apt", label: "Ammonium tungstates (APT)", short: "Ammonium tungstates",
    codes: ["2841800010"], stage: "First chemical intermediate",
    wGrossCeiling: 0.71, ceilingBasis: "Ammonium paratungstate tetrahydrate is about 70.4% W",
    usgsColumn: "apt",
  },
  {
    id: "powder", label: "Tungsten powders", short: "Tungsten powders",
    codes: ["8101100000"], stage: "Reduced metal powder",
    wGrossCeiling: 1.0, ceilingBasis: "Metallic tungsten powder can approach 100% W",
    usgsColumn: "powder",
  },
  {
    id: "carbide", label: "Tungsten carbides", short: "Tungsten carbides",
    codes: ["2849903000"], stage: "Carbide (feed for cemented carbide)",
    wGrossCeiling: 0.97, ceilingBasis: "WC is 93.9% W and W₂C 96.8%",
    usgsColumn: "carbide",
  },
];

/** Lines evaluated and left out, with the reason. Totals for them come from IMP_COMM. */
export const EXCLUDED_LINES: ReadonlyArray<{ code: string; label: string; reason: string }> = [
  { code: "2825903000", label: "Tungsten oxides", reason: "A tungsten-only line with W content, but USGS reports it inside \"Other\", so no product-level second extract exists; its origin data are reported in the outputs." },
  { code: "2841800020", label: "Calcium tungstates", reason: "Small, and grouped by USGS under \"Other\"." },
  { code: "2841800050", label: "Other tungstates", reason: "Mixed chemistry (any tungstate except ammonium and calcium)." },
  { code: "7202800000", label: "Ferrotungsten and ferrosilicon tungsten", reason: "Two alloys in one line, and volumes of about 20–50 t W a year." },
  { code: "8101970000", label: "Tungsten waste and scrap", reason: "Secondary feed of mixed grade; the largest W flow, reported separately by USGS." },
  { code: "8101940000", label: "Unwrought tungsten", reason: "Gross kilograms only, so it cannot join a tungsten-content denominator." },
  { code: "8101960000", label: "Tungsten wire", reason: "Gross kilograms only; a fabricated product." },
  { code: "8101991000", label: "Tungsten bars, rods, plates and similar", reason: "Gross kilograms only; a fabricated product." },
  { code: "8101998000", label: "Wrought tungsten, other", reason: "Gross kilograms only; a fabricated product." },
  { code: "3824300000", label: "Nonagglomerated metal carbides mixed together or with metallic binders", reason: "Mixed code (not only tungsten carbide), gross kilograms only." },
  { code: "8209000030", label: "Tool plates, tips and similar of sintered metal carbides", reason: "Finished articles of mixed composition (carbide and cobalt binder), gross kilograms only." },
];

export const EVALUATED_CODES: readonly string[] = [...new Set([...SERIES.flatMap((s) => s.codes), ...EXCLUDED_LINES.map((l) => l.code)])].sort();

export const WINDOWS: readonly Window[] = [
  { id: "2022", label: "2022", year: 2022, fromMonth: 1, toMonth: 12, file: "IMDB2212", basis: "ytd" },
  { id: "2023", label: "2023", year: 2023, fromMonth: 1, toMonth: 12, file: "IMDB2312", basis: "ytd" },
  { id: "2024", label: "2024", year: 2024, fromMonth: 1, toMonth: 12, file: "IMDB2412", basis: "ytd" },
  { id: "2025", label: "2025", year: 2025, fromMonth: 1, toMonth: 12, file: "IMDB2512", basis: "ytd" },
  { id: "2025-jan-sep", label: "Jan–Sep 2025", year: 2025, fromMonth: 1, toMonth: 9, file: "IMDB2509", basis: "ytd" },
  { id: "2026-jan-sep", label: "Jan–Sep 2026", year: 2026, fromMonth: 1, toMonth: 9, file: "IMDB2609", basis: "ytd" },
  { id: "2025-jan-aug", label: "Jan–Aug 2025", year: 2025, fromMonth: 1, toMonth: 8, file: "IMDB2509", basis: "ytdMinusMonth" },
  { id: "2026-jan-aug", label: "Jan–Aug 2026", year: 2026, fromMonth: 1, toMonth: 8, file: "IMDB2609", basis: "ytdMinusMonth" },
];

/** The comparisons the exhibit and summary report. */
export const COMPARISONS = [
  { id: "ytd", from: "2025-jan-sep", to: "2026-jan-sep", label: "Jan–Sep 2025 → Jan–Sep 2026", headline: true },
  { id: "annual", from: "2022", to: "2025", label: "2022 → 2025", headline: false },
] as const;

/** Vintage notes, from the member file dates inside each ZIP (see README). */
export const VINTAGE: Record<string, string> = {
  IMDB2212: "Detail file dated 7 March 2025",
  IMDB2312: "Detail file dated 9 March 2026",
  IMDB2412: "Detail file dated 9 March 2026",
  IMDB2509: "Detail file dated 9 March 2026; predates the June 2026 annual revision of 2025 data",
  IMDB2512: "Detail file dated 9 March 2026; predates the June 2026 annual revision of 2025 data",
  IMDB2609: "Detail file dated 21 October 2026; preliminary 2026 data",
};

/** USGS country names that differ from the Census names, mapped to Census codes. */
export const USGS_NAME_TO_CENSUS: Record<string, string> = {
  "Korea, Republic of": "5800",
  Czechia: "4351",
  "Congo (Kinshasa)": "7660",
};

export const USGS_MONTHLY = {
  "2025-jan-aug": ["202501", "202502", "202503", "202504", "202505", "202506", "202507", "202508"],
  "2026-jan-aug": ["202601", "202602", "202603", "202604", "202605", "202606", "202607", "202608"],
} as const;
