// Shared frame for the intelligence-coverage visual. It reuses the launch carousel's page shell,
// font check, lockup files, strata band and type styles (docs/institution/templates.md: an
// institutional brand piece reuses the carousel's typographic and attribution system). The
// carousel's .render folder sits at the same depth as this one, so its relative font and logo
// paths resolve unchanged.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { C as CAROUSEL, LOGO, page, band, img } from "../../launch-carousel/source/page.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
export const evidence = JSON.parse(readFileSync(join(HERE, "evidence.json"), "utf8"));
export const data = JSON.parse(readFileSync(join(HERE, ".render", "data.json"), "utf8"));

// Brand System v1.0 and publication tokens v3.0. Nothing here is a new colour.
export const C = {
  ...CAROUSEL,
  plate: "#fdfdfb",
  elevated: "#eeece5",
  faint: "#61666c",
  rule: "#dbd8cf",
  ruleStrong: "#b5b1a5",
  hematite: "#9a3324",
  ochre: "#a27017",
  lapis: "#4a7fd0",
  seriesMal: "#1e6353",
  neutralDark: "#3d4247",
  neutralMid: "#83888d",
  neutralLight: "#c8cbcc",
};

export const fmt = (n) => n.toLocaleString("en-GB");
export const E = evidence;

export const LOCKUP = {
  seam: `${LOGO}/stratellar-lockup-horizontal-descriptor-reversed.svg`,
  paper: `${LOGO}/stratellar-lockup-horizontal-descriptor-colour.svg`,
};

export const SOURCE_LINE = `Source: Stratellar intelligence graph, schema 0.2, built from corpus ${E.graph.corpusVersion} released ${longDate(E.graph.corpusReleasedOn)}. Counts are of records and recorded relationships, not of policies, projects worldwide, or money.`;

export function longDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${d} ${months[m - 1]} ${y}`;
}

export const CSS = `
.paper .title,.paper .sub,.paper .lab,.paper .num{color:${C.graphite}}
.title{font-size:84px;line-height:1;letter-spacing:-.02em}
.sub{font-family:Switzer;font-weight:400;font-size:28px;line-height:1.32;color:${C.mist}}
.paper .sub{color:${C.slate}}
.lab{font-family:Switzer;font-weight:500;font-size:28px;line-height:1.1;color:${C.mist};white-space:nowrap;font-feature-settings:"tnum" 1,"lnum" 1}
.lab b{font-weight:600;color:${C.paper}}
.paper .lab{color:${C.slate}}
.paper .lab b{color:${C.graphite}}
.note{font-family:Switzer;font-weight:400;font-size:26px;line-height:1.3;color:${C.onMal}}
.paper .note{color:${C.mal}}
.foot{font-family:Switzer;font-weight:400;font-size:19px;line-height:1.38;color:${C.credit}}
.paper .foot{color:${C.faint}}
.tnum{font-feature-settings:"tnum" 1,"lnum" 1}
svg.x{position:absolute;left:0;top:0;overflow:visible}
`;

/**
 * ground: "seam" | "paper". title/sub are HTML strings. body holds the exhibit.
 * Layout constants keep the lockup, title block, source line and band in the same place on
 * every concept so the contact sheet compares the exhibits, not the furniture.
 */
export function frame({ ground = "seam", title, sub, body, titleTop = 206, subTop, foot = SOURCE_LINE, footTop = 1196, lockupW = 400, css = "" }) {
  const bg = ground === "seam" ? C.seam : C.paper;
  const bandSpec = ground === "seam" ? { bed: C.paper, marker: C.malLight } : { bed: C.graphite, marker: C.mal };
  return page({
    bg,
    css: CSS + css + (ground === "paper" ? `.slide{color:${C.graphite}}` : ""),
    body: `<div class="${ground}" style="position:absolute;inset:0">
    ${img({ src: LOCKUP[ground], x: 80, y: 72, w: lockupW })}
    ${title ? `<h1 class="a display title" style="left:80px;top:${titleTop}px;width:920px">${title}</h1>` : ""}
    ${sub ? `<p class="a sub" style="left:80px;top:${subTop}px;width:900px">${sub}</p>` : ""}
    ${body}
    <p class="a foot" style="left:80px;top:${footTop}px;width:920px">${foot}</p>
    ${band({ y: 1290, h: 60, ...bandSpec })}
    </div>`,
  });
}
