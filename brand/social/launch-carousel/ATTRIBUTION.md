# Image attribution and rights: "Introducing Stratellar" launch carousel

Status: **approved by the founder, 1 December 2026**, including the reduced on-page attribution. Not yet published.

**Final attribution check (1 December 2026).** Commons metadata for the malachite (CC BY 2.0, Steve Jurvetson, attribution required), Atacama (public domain, NASA) and compressor-blade (CC0, Wilfredor) files matches this record. The USGS image page states "Public Domain", and the USGS copyright page suggests a credit to the USGS. NASA's media guidelines say NASA "should be acknowledged as the source" and that use must not imply endorsement. Every credit set on the pages matches the "Credit as set" rows below, and the malachite credit meets CC BY 2.0 section 4.
Licence metadata was rechecked against the Wikimedia Commons API and `lib/photography.ts` on 1 December 2026. The CC BY 2.0 attribution terms were read in the licence's legal code (https://creativecommons.org/licenses/by/2.0/legalcode, section 4) on the same date.

Every photograph in this carousel is an authentic documentary photograph. None is AI-generated, composited from several sources, retouched or toned. The only changes are cropping and Lanczos resizing (`source/prepare_photos.py`). The carousel then places one copy of each crop on either side of a drawn fault, with the right-hand copy shifted upward (`faultPhoto` in `source/page.mjs`). Colour stays as photographed. The numerals, marker-bed band and lockup are original, programmatically drawn graphics.

All photographs are **illustrative**. The pages no longer say so in words; at the founder's direction (1 December 2026) the closing page carries only the required credit. For the record: as of 1 December 2026, none of the photographs shows a site, project or organization coded in `data/seed/` (searched for Atacama, SQM, Albemarle, Codelco and Chile; the registry's Escondida entry is a different site).

## What each licence requires on the page

The on-page credits are short and set in 18 px Switzer in a subdued grey-green (`#86998f`, 5.6:1 contrast on the page ground). This record carries the full detail.

| Photograph | Licence | Required on the page | Set on the page |
| --- | --- | --- | --- |
| Malachite | CC BY 2.0 | Section 4(a): the licence or its URI with every copy. Section 4(b): the author's name, the title of the work, the URI the licensor associates with the work "to the extent reasonably practicable", and for a derivative work a credit identifying the use | Author, title, licence and licence URI, and "cropped", on page 5 for pages 1 and 5. The Flickr URI goes in the post text and here, since a full URL is not reasonably practicable on the page |
| Salar de Atacama | Public domain (NASA) | Nothing. NASA asks that it be acknowledged as the source and that its use imply no endorsement | "NASA, public domain" |
| USGS rock core | Public domain (USGS) | Nothing. The USGS asks for credit | "USGS, public domain" |
| Compressor blades | CC0 1.0 | Nothing | "Wilfredor, CC0" as a courtesy |

The earlier draft's malachite credit omitted the title of the work. The current credit adds it.

## Images in the final carousel

### 1. Malachite specimen: pages 1 and 5

| Field | Value |
| --- | --- |
| Title | Free-form Malachite Growing like Tree Rings |
| Author | Steve Jurvetson |
| Licence | CC BY 2.0, https://creativecommons.org/licenses/by/2.0 |
| Commons page | https://commons.wikimedia.org/wiki/File:Free-form_Malachite_Growing_like_Tree_Rings.png |
| Original source | https://www.flickr.com/photos/jurvetson/51056363621/ (FlickreviewR licence review passed, 21 March 2021) |
| File retrieved | https://upload.wikimedia.org/wikipedia/commons/6/65/Free-form_Malachite_Growing_like_Tree_Rings.png (2616 × 1790) |
| Original SHA-256 | `58ee652433e8862f29be39a8c895ce3bdcbc8d73a8c372ee5a52d28c9c8be579` |
| Taken | 20 March 2021 |
| Retrieved | 1 December 2026 |
| Subject | A museum-grade malachite specimen from the Democratic Republic of the Congo, photographed on a studio background |
| Crops | `malachite-columns.jpg`: box [860, 260, 2100, 1810], resized to 1600 px wide (page 1). `malachite-rings.jpg`: box [380, 1290, 1600, 1590], not resized (page 5) |
| Changes | Cropped and resized. Placed as a faulted pair. Page 1 sets a large numeral partly over the photograph |
| Credit as set | Page 5: "Malachite, pages 1 and 5: “Free-form Malachite Growing like Tree Rings” by Steve Jurvetson, cropped. CC BY 2.0, creativecommons.org/licenses/by/2.0" |
| Limits | A mineral specimen, not a deposit, mine or project. It does not imply a source of supply |
| Registered in `lib/photography.ts` | No. Registration is a founder decision |

Page 5 carries the author, the title, the licence and its URI, and the change. Page 1 carries no credit line; page 5 names it. The post text repeats the credit with the Flickr URI (see `README.md`).

### 2. Salar de Atacama evaporation ponds: page 2 (Intelligence)

| Field | Value |
| --- | --- |
| Title | ISS-64 Salar de Atacama salt works, Chile |
| Author | NASA (International Space Station, Expedition 64 crew photograph) |
| Licence | Public domain (NASA astronaut photograph; Commons tags `NASA-image` and `PD-USGov-NASA-AP`, mission ISS064, roll E, frame 000361). NASA's Flickr stream displays a non-free licence label; Commons records it as `flickr-unfree-but` PD-USGov-NASA-AP |
| Commons page | https://commons.wikimedia.org/wiki/File:ISS-64_Salar_de_Atacama_salt_works,_Chile.jpg |
| Original source | https://www.flickr.com/photos/nasa2explore/50540815007/ |
| NASA frame | ISS064-E-000361 (Commons `NASA-image` template, verified 1 December 2026) |
| File retrieved | https://upload.wikimedia.org/wikipedia/commons/2/2b/ISS-64_Salar_de_Atacama_salt_works,_Chile.jpg (5568 × 3712) |
| Original SHA-256 | `c05bedcc5ec34fe87ed1019bf80e11f05f49ad6feac0a0e2cbd4344972181fd8` |
| Taken | 24 October 2020 |
| Retrieved | 1 December 2026 |
| Crop | `atacama-ponds.jpg`: box [1160, 560, 3560, 3560], resized to 2160 px wide |
| Changes | Cropped and resized. Placed as a faulted pair. A large numeral sits partly over the photograph |
| Credit as set | "Salar de Atacama, Chile. NASA, public domain." The post text gives the fuller description and date |
| Limits | Shows working brine-evaporation operations as context. The carousel does not name an operator, and the image is not evidence about any policy, financing or project. NASA's media guidelines prohibit implying NASA endorsement; nothing on the page does |
| Registered in `lib/photography.ts` | No. Registration is a founder decision |

### 3. USGS rock core: page 3 (Research)

| Field | Value |
| --- | --- |
| Title | Core Research Center rock core |
| Author | U.S. Geological Survey, National Geological and Geophysical Data Preservation Program |
| Licence | Public domain, as stated by the USGS |
| Source page | https://www.usgs.gov/media/images/core-research-center-rock-core |
| File retrieved | https://d9-wret.s3.us-west-2.amazonaws.com/assets/palladium/production/s3fs-public/thumbnails/image/CRC_core.JPG |
| Original SHA-256 | `77252ad2a3bcb9fbf3f8237085a2798c9e74daea156094e804876227be76fa36` |
| Taken | About 2018 (registry date label) |
| Retrieved | 1 December 2026 |
| Crop | `core-columns.jpg`: box [660, 0, 2504, 2304], resized to 1844 px wide |
| Changes | Cropped and resized. Placed as a faulted pair. A large numeral sits partly over the photograph |
| Credit as set | "Rock core. USGS, public domain." |
| Limits | The source does not identify where the core was drilled |
| Registered in `lib/photography.ts` | Yes, as `usgs-rock-core`. That entry uses a smaller site copy; the carousel uses the USGS original |

### 4. Axial compressor rotor blades: page 4 (Advisory)

| Field | Value |
| --- | --- |
| Title | Blades of an axial compressor rotor, Deutsches Museum |
| Author | Wilfredor |
| Licence | CC0 1.0, https://creativecommons.org/publicdomain/zero/1.0/ (attribution given as a courtesy) |
| Commons page | https://commons.wikimedia.org/wiki/File:Blades_of_an_axial_compressor_rotor,_Deutsches_Museum.jpg |
| File used | The repository's registered crop, `public/photography/axial-compressor-rotor-blades-deutsches-museum-upright.jpg` (1600 × 2000), SHA-256 `9220b537b6f0d51c6c263c5a40be849bcc527c1e53325e35c355bf0eb24aa75b`. Not copied into this folder |
| Taken | 1 February 2024 (registry) |
| Changes | Placed as a faulted pair. A large numeral sits partly over the photograph |
| Credit as set | "Deutsches Museum, Munich. Wilfredor, CC0." |
| Limits | Registry: "An illustrative photograph; the rotor is a museum exhibit, and it does not depict a production line or a Stratellar engagement." |
| Registered in `lib/photography.ts` | Yes, as `compressor-rotor-blades` |

## Exploration only (not in the final carousel)

### Bingham Canyon (Kennecott) mine

Used in one exploration frame (`export/explorations/x5-capability-faulted-bed-2.png`) and rejected: it was grey, too low in resolution for full bleed, and the composition was conventional.

| Field | Value |
| --- | --- |
| Author | Phil Scoville |
| Licence | CC BY 2.0, https://creativecommons.org/licenses/by/2.0 |
| Commons page | https://commons.wikimedia.org/wiki/File:Kennecott_Mine.jpg (3456 × 2304; taken 10 June 2009) |
| Original SHA-256 | `7412b3ac297361a2a83347b24c94a4ce0a1f2693ab0e1e483d624457a3ce28b0` |
| Crop | `kennecott-benches.jpg`: box [0, 380, 3456, 1330]. Kept only so the exploration frames can be rebuilt |

Do not publish the exploration sheet without this credit.

## Other elements

- **Lockup:** the official reversed horizontal lockup with descriptor, `brand/logo/stratellar-lockup-horizontal-descriptor-reversed.svg`, placed unaltered.
- **Marker-bed band (page 5):** drawn by `strataBandSvg` in `source/mark.mjs`, a direct port of the repository's `markerBed` geometry.
- **Type:** Boska and Switzer (Indian Type Foundry, ITF Free Font License), fetched by `scripts/fetch-brand-fonts.mjs` into the git-ignored `app/fonts/fontshare/` and used in place. No font file sits in this folder. The PDF is assembled from the rendered PNGs, so it embeds no font (`pdffonts` lists none).

## Files and hashes (refinement build of 1 December 2026)

| File | SHA-256 |
| --- | --- |
| `export/stratellar-launch-carousel.pdf` | `91c397c492cee3bb63e2488f057124c61f9e9456c667149bfd23d09ed18980f1` |
| `export/png/01-introducing-stratellar.png` | `f0a520a5865fb4d09687b4716af7dc4cfacb3817b603a6d9ae85100e556ba9c0` |
| `export/png/02-intelligence.png` | `6dede6fb4bcaf4a45e47d2cfc8b5c12e3a2dc296817a84b10f782886679db055` |
| `export/png/03-research.png` | `389e1cc49921602c4ae87d1ef642bcee6d1b59c2f56e3935f4992b134d22794a` |
| `export/png/04-advisory.png` | `ef94b9c00b6a5a25a8d10fa1003fdbe560efd6db4de150bb43aa5ff1bb948267` |
| `export/png/05-stratellar-com.png` | `78bb5c7e242d3045d14edcf0a56586bfe4411d5efa9fe16c26c6449c903e9f0b` |
| `photography/malachite-columns.jpg` | `628770ad0bcf59c3bbc2233ffced17317d2b14b17a0669d6d03d7b03032c508c` |
| `photography/malachite-rings.jpg` | `0c0d13a60ab87a47618591270ee985e353f7d82d09da5594357afd5f8ccb2cc5` |
| `photography/atacama-ponds.jpg` | `56d07cad1dbd845ca56ea86329d841ba814017bd6d919dd87d530b7ab0dd26b8` |
| `photography/core-columns.jpg` | `3e11ad1bda80bcbe89780bd8b2cb7aaf2a559e07ca3e9b9175e0ea954bd442e6` |
| `photography/kennecott-benches.jpg` | `e4c703560b2547e7b5b6491352e28e8eba5d795d4611f4d9d724b33fa04ad34e` |

Headless Chrome output can vary slightly between Chrome versions, so a rebuild may not reproduce the PNG hashes exactly. The crop hashes depend only on the verified originals and Pillow.
