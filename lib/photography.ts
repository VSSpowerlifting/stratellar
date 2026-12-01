/**
 * Photograph registry. Every image the site shows is listed here with what it depicts, when it was taken, its
 * catalogue identifier, the credit its publisher asks for and the basis on which it may be reused. A plate is
 * always rendered with its caption, so an image is never read as evidence of something it does not show; a
 * compact plate shows a short line and keeps the full caption, credit and rights one disclosure away.
 *
 * Rules: public-domain or openly licensed documentary imagery only; no generated images; `shows` says exactly
 * what is in frame and `limits` says what a reader might wrongly assume is there. A file is added to
 * `public/photography/` only together with its entry here. `homePhotographs`, below, is held apart from the
 * other sets: three photographs of real industrial subjects used as illustration behind the homepage panels
 * and credited together in one line, not captioned as plates.
 */
export interface Photograph {
  /** Local path under `public/`, or an HTTPS URL at the verified publishing source. */
  src: string;
  width: number;
  height: number;
  /** Text alternative: what the picture looks like, not what it means. */
  alt: string;
  /** Named site. */
  site: string;
  /** Where the site is. */
  place: string;
  /** What is in frame, as the publisher's caption identifies it. */
  shows: string;
  /** What the picture does not show, where a reader could assume otherwise. */
  limits?: string;
  /** ISO date the image was acquired. */
  acquired: string;
  /** Human-readable date where only a year/month is verified. */
  dateLabel?: string;
  /** Publisher's catalogue identifier. */
  photoId: string;
  credit: string;
  /** Catalogue page for the image. */
  sourceUrl: string;
  /** Basis for reuse, with the page that states it. */
  rights: { statement: string; url: string };
  /** Short licence label for a compact caption, such as "CC BY 2.0" or "Public domain". */
  license?: string;
  /** Photographer or publisher as named in a compact caption. */
  byline?: string;
  /** Short name of the site for a compact caption, such as "Escondida". */
  shortSite?: string;
  /** A second, upright crop of the same original, used where the frame is taller than it is wide. */
  portrait?: { src: string; width: number; height: number };
  /** CSS `object-position` that keeps the subject in frame when the plate is cropped. */
  focus?: string;
}

export const photographs = {
  "escondida-tailings": {
    src: "/photography/escondida-tailings-iss022-e-8282.jpg",
    width: 1800,
    height: 2250,
    alt: "A pale tailings pond with a blue-green pool, held by a long straight dam in brown desert terrain, seen from orbit.",
    site: "Escondida copper mine",
    place: "Atacama Desert, Chile",
    shows: "Tailings impoundment of the Escondida mine complex",
    limits: "The open pits lie to the north, outside the frame; the proposed concentrator is not shown.",
    acquired: "2009-12-09",
    photoId: "ISS022-E-8282",
    credit: "Image courtesy of the Earth Science and Remote Sensing Unit, NASA Johnson Space Center",
    shortSite: "Escondida",
    byline: "NASA / ISS Expedition 22",
    sourceUrl: "https://eol.jsc.nasa.gov/SearchPhotos/photo.pl?mission=ISS022&roll=E&frame=8282",
    rights: {
      statement: "NASA astronaut photography is not protected by copyright unless noted.",
      url: "https://eol.jsc.nasa.gov/FAQ/default.htm",
    },
    focus: "50% 38%",
  },
  "china-rare-earths": {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/REE_deposits.jpg/1280px-REE_deposits.jpg",
    width: 1280,
    height: 960,
    alt: "An excavated rare-earth deposit with bare pale slopes and a lined water basin, surrounded by wooded hills.",
    site: "Rare-earth element deposit",
    place: "China",
    shows: "Rare-earth deposit photographed in China",
    limits: "Photographed in 2016; the image illustrates extraction, not a current export-control decision, licensed product, or operating status.",
    acquired: "2016-05-22",
    photoId: "REE_deposits.jpg",
    credit: "Kevnmh, via Wikimedia Commons; cropped for display",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:REE_deposits.jpg",
    rights: {
      statement: "Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)",
      url: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
    focus: "50% 54%",
  },
  "drakelands-aster": {
    src: "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia19/pia19757/PIA19757.jpg?crop=faces%2Cfocalpoint&fit=clip&h=1134&w=1260",
    width: 1260,
    height: 1134,
    alt: "Satellite view of the Drakelands tungsten-tin mine in the upper right of a wide patchwork of fields and the Plymouth coastline.",
    site: "Drakelands (Hemerdon) tungsten-tin mine",
    place: "Devon, England, United Kingdom",
    shows: "Drakelands mine and its surrounding landscape, imaged from NASA's Terra spacecraft",
    limits: "ASTER image acquired in 2013; it does not depict later restart work or current operating conditions.",
    acquired: "2013-06-05",
    photoId: "PIA19757",
    credit: "NASA/GSFC/METI/ERSDAC/JAROS and U.S./Japan ASTER Science Team",
    sourceUrl: "https://science.nasa.gov/photojournal/drakelands-mine-england/",
    rights: {
      statement: "NASA Photojournal imagery, distributed for informational and educational reuse with source credit",
      url: "https://www.nasa.gov/nasa-brand-center/images-and-media/",
    },
    focus: "79% 26%",
  },
  "antimony-ingot": {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Antimon_Barren%2C_Deutsches_Museum.JPG/1280px-Antimon_Barren%2C_Deutsches_Museum.JPG",
    width: 1280,
    height: 1131,
    alt: "A flat silver-gray antimony ingot with prominent interlocking crystalline patterns.",
    site: "Deutsches Museum antimony ingot",
    place: "Munich, Germany",
    shows: "A museum specimen of metallic antimony",
    limits: "Museum specimen photographed in 2010; it does not depict a buyer's stockpile, supplier inventory, or modeled holdings.",
    acquired: "2010",
    dateLabel: "2010",
    photoId: "Antimon_Barren, Deutsches_Museum.JPG",
    credit: "High Contrast, via Wikimedia Commons; cropped for display",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Antimon_Barren,_Deutsches_Museum.JPG",
    rights: {
      statement: "Creative Commons Attribution 3.0 Germany (CC BY 3.0 DE)",
      url: "https://creativecommons.org/licenses/by/3.0/de/deed.en",
    },
    focus: "50% 47%",
  },
  "tungsten-usgs": {
    src: "https://d9-wret.s3.us-west-2.amazonaws.com/assets/palladium/production/s3fs-public/thumbnails/image/hm1-mar2020_0.JPG",
    width: 1000,
    height: 749,
    alt: "A lustrous dark tungsten-bearing mineral crystal with fine parallel ridges against a black background.",
    site: "USGS tungsten mineral photograph",
    place: "United States Geological Survey collection",
    shows: "A tungsten-bearing mineral specimen photographed for the USGS",
    limits: "This mineral specimen is illustrative and does not document production at any project discussed in the research.",
    acquired: "2020-03",
    dateLabel: "March 2020 (approx.)",
    photoId: "USGS tungsten photo-contest image",
    credit: "Carlin Green, U.S. Geological Survey",
    sourceUrl: "https://www.usgs.gov/media/images/tungsten",
    rights: {
      statement: "Public domain, as stated by the U.S. Geological Survey",
      url: "https://www.usgs.gov/media/images/tungsten",
    },
    focus: "50% 46%",
  },
  "ornl-magnet-rotor": {
    src: "/photography/ornl-rotor-recovered-magnets-49773573881.jpg",
    width: 1800,
    height: 1012,
    alt: "A round motor rotor plate holding four curved silver magnet segments around a central bearing, with opened computer hard drives behind it.",
    site: "Oak Ridge National Laboratory research motor rotor",
    place: "Oak Ridge National Laboratory, United States",
    shows: "An electric-motor rotor fitted with magnets recovered from used computer hard drives, in Oak Ridge National Laboratory's electrical and electronics systems research",
    limits: "A research rotor photographed in 2018. It is not an automotive traction magnet and does not show the Narva or Sumter plants, their products, or any supplier in the study.",
    acquired: "2018-08-09",
    photoId: "Flickr 49773573881",
    credit: "Oak Ridge National Laboratory, via Wikimedia Commons; cropped",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Magnets_recovered_from_used_computer_hard_drives_find_new_life_in_an_electric_motor._(49773573881).jpg",
    rights: {
      statement: "Creative Commons Attribution 2.0 Generic (CC BY 2.0), as published on Oak Ridge National Laboratory's Flickr account and confirmed by Wikimedia Commons licence review on 26 May 2020",
      url: "https://creativecommons.org/licenses/by/2.0/",
    },
    license: "CC BY 2.0",
    byline: "Oak Ridge National Laboratory",
    shortSite: "ORNL",
    focus: "28% 50%",
  },
  "ames-europium-rods": {
    src: "/photography/ames-extruded-europium-9396651716.jpg",
    width: 1800,
    height: 1012,
    alt: "A pile of extruded metal rods with an iridescent blue, violet and gold surface, lying across one another.",
    site: "Materials Preparation Center, Ames Laboratory",
    place: "Ames Laboratory, Iowa, United States",
    shows: "Extruded europium metal from the Materials Preparation Center; the colours come from surface oxidation and the banding from the extrusion process",
    limits: "A laboratory sample of a rare-earth metal photographed in 2011. Europium is not a constituent of NdFeB magnets, and the photograph does not show MP Materials, its products, Mountain Pass, Independence or 10X.",
    acquired: "2011-09-07",
    dateLabel: "September 2011",
    photoId: "DOE 408 058 001; Flickr 9396651716",
    credit: "U.S. Department of Energy, via Wikimedia Commons; cropped",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:U.S._Department_of_Energy_-_Science_-_408_058_001_(9396651716).jpg",
    rights: {
      statement: "Public domain as a work of the U.S. Department of Energy (Wikimedia Commons PD-USGov-DOE, with Flickr licence review passed)",
      url: "https://commons.wikimedia.org/wiki/File:U.S._Department_of_Energy_-_Science_-_408_058_001_(9396651716).jpg",
    },
    license: "Public domain",
    byline: "U.S. Department of Energy",
    shortSite: "Ames Laboratory",
    focus: "50% 40%",
  },
} as const satisfies Record<string, Photograph>;

export type PhotographId = keyof typeof photographs;

/**
 * Photographs on the firm pages (Intelligence, Advisory, About). They are documentary context, not evidence
 * for a record, a study or an engagement, and each `limits` says so. Kept apart from `photographs` so the
 * research-cover pool stays exactly the set the cover policy approves. The local files are crops of the
 * originals at `sourceUrl`, resized and re-encoded with no other change; a crop of a CC BY-SA original is
 * offered under the same licence.
 */
export const firmPhotographs = {
  "bayport-terminal": {
    src: "/photography/bayport-container-terminal-43373625235-wide.jpg",
    width: 1600,
    height: 900,
    portrait: { src: "/photography/bayport-container-terminal-43373625235-upright.jpg", width: 1100, height: 1320 },
    alt: "A container terminal seen from the air: a row of ship-to-shore cranes along a ship channel, with stacked containers in rows behind the wharf.",
    site: "Bayport Container Terminal",
    place: "Harris County, Texas",
    shows: "Bayport Container Terminal and the Bayport Ship Channel, photographed from the air",
    limits: "Shown for context; it does not depict a shipment, exporter, or cargo recorded in the dataset.",
    acquired: "2016-01-08",
    photoId: "Flickr 43373625235",
    credit: "formulanone, via Wikimedia Commons; cropped",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Bayport_Container_Terminal_Aerial_-_Near_Houston_(43373625235).jpg",
    rights: {
      statement: "Creative Commons Attribution-ShareAlike 2.0 Generic (CC BY-SA 2.0); the crop is offered under the same license",
      url: "https://creativecommons.org/licenses/by-sa/2.0/",
    },
    license: "CC BY-SA 2.0",
    byline: "formulanone",
    focus: "50% 50%",
  },
  "bingham-canyon": {
    src: "/photography/bingham-canyon-mine-kennecott-wide.jpg",
    width: 1600,
    height: 900,
    portrait: { src: "/photography/bingham-canyon-mine-kennecott-upright.jpg", width: 1200, height: 1440 },
    alt: "The stepped benches of a very large open-pit copper mine, with haul trucks small on the roads near the pit floor.",
    site: "Bingham Canyon Mine (Kennecott)",
    place: "Salt Lake County, Utah",
    shows: "Benches and haul roads of Rio Tinto Kennecott's Bingham Canyon copper mine",
    limits: "Shown for context; it does not depict a Stratellar engagement.",
    acquired: "2009-06-10",
    photoId: "Kennecott_Mine.jpg",
    credit: "Phil Scoville, via Wikimedia Commons; cropped",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Kennecott_Mine.jpg",
    rights: {
      statement: "Creative Commons Attribution 2.0 Generic (CC BY 2.0)",
      url: "https://creativecommons.org/licenses/by/2.0/",
    },
    license: "CC BY 2.0",
    byline: "Phil Scoville",
    focus: "65% 50%",
  },
  "usgs-rock-core": {
    src: "/photography/usgs-core-research-center-rock-core.jpg",
    width: 1400,
    height: 1077,
    alt: "Lengths of banded rock core in tan, gray, and orange, laid side by side in cardboard core boxes.",
    site: "Rock core samples",
    place: "USGS Core Research Center",
    shows: "Rock core samples held by the USGS Core Research Center",
    limits: "Shown for context; the source does not identify where the core was drilled.",
    acquired: "2018",
    dateLabel: "2018 (approx.)",
    photoId: "CRC_core.JPG",
    credit: "U.S. Geological Survey, National Geological and Geophysical Data Preservation Program; cropped",
    sourceUrl: "https://www.usgs.gov/media/images/core-research-center-rock-core",
    rights: {
      statement: "Public domain, as stated by the U.S. Geological Survey",
      url: "https://www.usgs.gov/media/images/core-research-center-rock-core",
    },
    license: "public domain",
    byline: "U.S. Geological Survey",
    focus: "50% 50%",
  },
} as const satisfies Record<string, Photograph>;

export type FirmPhotographId = keyof typeof firmPhotographs;

/**
 * Photographs behind the three capability panels on the homepage: port cranes, coiled wire on rail wagons and
 * compressor blades, chosen for subject, form and a shared graphite-and-silver tone. They are illustration.
 * None depicts a site, shipment, record, study or engagement, and each `limits` says what a reader should not
 * assume. The homepage prints one credit line under the panels naming every photograph, its photographer and
 * its license. Kept apart from `photographs` and `firmPhotographs` so the research-cover pool and the
 * firm-page placements stay exactly the sets their policies approve. The local files are upright crops of the
 * originals at `sourceUrl`, resized and re-encoded with no other change; a crop of a CC BY-SA original is
 * offered under the same license. License, author and date were read from each file's Wikimedia Commons
 * record on 2026-12-01.
 */
export const homePhotographs = {
  "tacoma-container-cranes": {
    src: "/photography/port-of-tacoma-container-crane-3657-upright.jpg",
    width: 1600,
    height: 2000,
    alt: "Dark steel beams and crossed diagonal braces of container cranes against a pale sky.",
    site: "Container cranes at Sitcum Waterway, Port of Tacoma",
    shortSite: "Container cranes",
    place: "Tacoma, Washington, United States",
    shows: "Detail of container cranes at Sitcum Waterway, Port of Tacoma",
    limits: "An illustrative photograph; it does not depict a site, shipment, record, or source in the dataset.",
    acquired: "2018-07-13",
    photoId: "Container crane detail at Sitcum Waterway, Port of Tacoma 2018 - 3657.jpg",
    credit: "Thorsten Lindner, via Wikimedia Commons; cropped",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Container_crane_detail_at_Sitcum_Waterway,_Port_of_Tacoma_2018_-_3657.jpg",
    rights: {
      statement: "Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0); the crop is offered under the same license",
      url: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
    license: "CC BY-SA 4.0",
    byline: "Thorsten Lindner",
    focus: "50% 50%",
  },
  "bamberg-wire-coils": {
    src: "/photography/bamberg-wire-coils-freight-wagons-0342-upright.jpg",
    width: 1600,
    height: 2000,
    alt: "Two long rows of bright coiled wire loaded on flat rail wagons, seen from above between railway tracks.",
    site: "Freight wagons loaded with wire coils, Bamberg station",
    shortSite: "Wire coils on freight wagons",
    place: "Bamberg, Bavaria, Germany",
    shows: "Freight wagons loaded with coils of wire at Bamberg station; the source's title calls them wire coils (Drahtrollen) and its English caption cable reels",
    limits: "An illustrative photograph; the source names neither the metal, the producer nor the consignment, and it does not depict a subject of any study.",
    acquired: "2017-08-15",
    photoId: "Bamberg Bahnhof Güterwägen mit Drahtrollen 0342.jpg",
    credit: "Ermell, via Wikimedia Commons; cropped",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Bamberg_Bahnhof_G%C3%BCterw%C3%A4gen_mit_Drahtrollen_0342.jpg",
    rights: {
      statement: "Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0); the crop is offered under the same license",
      url: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
    license: "CC BY-SA 4.0",
    byline: "Ermell",
    focus: "50% 50%",
  },
  "compressor-rotor-blades": {
    src: "/photography/axial-compressor-rotor-blades-deutsches-museum-upright.jpg",
    width: 1600,
    height: 2000,
    alt: "Rows of twisted metal compressor blades fanning out from a rotor, pewter and graphite in raking light.",
    site: "Axial compressor rotor, Deutsches Museum",
    shortSite: "Axial compressor rotor blades",
    place: "Munich, Germany",
    shows: "Blades of an axial compressor rotor on display at the Deutsches Museum",
    limits: "An illustrative photograph; the rotor is a museum exhibit, and it does not depict a production line or a Stratellar engagement.",
    acquired: "2024-02-01",
    photoId: "Blades of an axial compressor rotor, Deutsches Museum.jpg",
    credit: "Wilfredor, via Wikimedia Commons; cropped",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Blades_of_an_axial_compressor_rotor,_Deutsches_Museum.jpg",
    rights: {
      statement: "Creative Commons CC0 1.0 Universal Public Domain Dedication; attribution is not required and is given as a courtesy",
      url: "https://creativecommons.org/publicdomain/zero/1.0/",
    },
    license: "CC0 1.0",
    byline: "Wilfredor",
    focus: "50% 50%",
  },
} as const satisfies Record<string, Photograph>;

export type HomePhotographId = keyof typeof homePhotographs;

/**
 * Explicit overrides only: historically published artwork stays fixed.
 * New research publications receive a cover from resolveResearchCover without adding an entry here.
 * Do not add source imagery unless its depiction, licence and attribution are recorded above.
 */
export type ResearchCover =
  | { kind: "photo"; photo: PhotographId }
  | { kind: "mark"; mark: string; line: string };

export const researchCovers: Record<string, ResearchCover> = {
  "escondida-copper": { kind: "photo", photo: "escondida-tailings" },
  "china-export-control-suspension-extension": { kind: "photo", photo: "china-rare-earths" },
  "hemerdon-financing": { kind: "photo", photo: "drakelands-aster" },
  "antimony-supply-resilience": { kind: "photo", photo: "antimony-ingot" },
  "tungsten-supply-security": { kind: "photo", photo: "tungsten-usgs" },
  "second-source-traction-magnets": { kind: "photo", photo: "ornl-magnet-rotor" },
  "mp-materials-10x-financing": { kind: "photo", photo: "ames-europium-rods" },
};

// A small approved pool makes automatic assignment predictable and source-traceable.
// Geographic imagery is assigned only when a slug identifies the depicted site or country.
const photoRules = [
  { matches: /\bescondida\b/, photo: "escondida-tailings" },
  { matches: /\b(?:hemerdon|drakelands)\b/, photo: "drakelands-aster" },
  { matches: /\bantimony\b/, photo: "antimony-ingot" },
  { matches: /\b(?:tungsten|wolfram)\b/, photo: "tungsten-usgs" },
] as const satisfies ReadonlyArray<{ matches: RegExp; photo: PhotographId }>;

// Generic plates are automatically assigned when the image library has no precise match.
// Chemical abbreviations are labels, not an assertion about a particular mine or company.
const materialPlates = [
  { matches: /\brare earths?\b|\bree\b/, mark: "REE", line: "Rare-earth elements" },
  { matches: /\bcopper\b/, mark: "Cu", line: "Copper · element 29" },
  { matches: /\blithium\b/, mark: "Li", line: "Lithium · element 3" },
  { matches: /\bnickel\b/, mark: "Ni", line: "Nickel · element 28" },
  { matches: /\bcobalt\b/, mark: "Co", line: "Cobalt · element 27" },
  { matches: /\bgallium\b/, mark: "Ga", line: "Gallium · element 31" },
  { matches: /\bgermanium\b/, mark: "Ge", line: "Germanium · element 32" },
  { matches: /\bgraphite\b/, mark: "C", line: "Graphite · carbon" },
  { matches: /\bmanganese\b/, mark: "Mn", line: "Manganese · element 25" },
  { matches: /\buranium\b/, mark: "U", line: "Uranium · element 92" },
  { matches: /\bplatinum\b/, mark: "Pt", line: "Platinum · element 78" },
] as const;

/**
 * Always return a cover for a research publication, including unknown future slugs.
 * - Existing cover overrides are preserved exactly.
 * - Named sites and broadly illustrative mineral photographs come from the vetted registry.
 * - A Chinese rare-earth deposit is never used to imply a mine in a different jurisdiction.
 * - Everything else receives an original typographic plate; no external image lookup at build time.
 *
 * For a newly published article or research-index card, render <ResearchCover data-cover={slug} />.
 * Adding/changing an automatic cover is presentation work, not research-content approval.
 */
export function resolveResearchCover(slug: string): ResearchCover {
  const key = slug.trim().toLowerCase();
  const manual = researchCovers[key];
  if (manual) return manual;

  const terms = key.replace(/[^a-z0-9]+/g, " ").trim();

  // Site-specific assets take precedence over mineral-generic ones.
  for (const rule of photoRules) {
    if (rule.matches.test(terms)) return { kind: "photo", photo: rule.photo };
  }
  // The existing Chinese rare-earth deposit is country-specific.
  if (/\bchina\b|\bchinese\b/.test(terms) && /\brare earths?\b|\bree\b/.test(terms)) {
    return { kind: "photo", photo: "china-rare-earths" };
  }
  for (const plate of materialPlates) {
    if (plate.matches.test(terms)) {
      return { kind: "mark", mark: plate.mark, line: plate.line };
    }
  }
  return { kind: "mark", mark: "Stratellar", line: "Research" };
}

export function researchCoverPhoto(slug: string): Photograph | undefined {
  const cover = resolveResearchCover(slug);
  return cover.kind === "photo" ? photographs[cover.photo] : undefined;
}
