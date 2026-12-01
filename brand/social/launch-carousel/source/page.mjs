// Shared page shell, tokens and composition helpers for the launch carousel.
// Paths are relative to source/.render/, where build.mjs writes each page.
import { strataBandSvg } from "./mark.mjs";

export const FONT = "../../../../../app/fonts/fontshare"; // git-ignored; fetched by scripts/fetch-brand-fonts.mjs
export const PHOTO = "../../photography";
export const LOGO = "../../../../logo";

export const C = {
  paper: "#f6f5f1",
  chalk: "#fbfaf7",
  graphite: "#1b1e21",
  slate: "#555b61",
  mal: "#1f5c4d",
  malDeep: "#143f35",
  seam: "#0d211d",
  seamBed: "#143029",
  malLight: "#7fb8a5",
  onMal: "#a3cfc0",
  mist: "#c4d7cf",
  tint: "#e6ede9",
  credit: "#86998f", // subdued credit grey-green: 5.6:1 on seam
};

const CSS = `
@font-face{font-family:Boska;src:url(${FONT}/Boska-Variable.woff2) format("woff2");font-weight:200 900;font-display:block}
@font-face{font-family:Switzer;src:url(${FONT}/Switzer-Variable.woff2) format("woff2");font-weight:100 900;font-display:block}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1350px;overflow:hidden;background:${C.seam}}
.slide{position:relative;width:1080px;height:1350px;overflow:hidden;background:${C.seam};color:${C.paper};font-family:Switzer,sans-serif;-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision}
.a{position:absolute}
.num{font-family:Boska;font-weight:500;line-height:1;letter-spacing:-.05em;font-feature-settings:"lnum" 1}
.display{font-family:Boska;font-weight:500;letter-spacing:-.02em}
.title{font-family:Boska;font-weight:600;font-size:124px;line-height:.96;letter-spacing:-.018em}
.body{font-family:Switzer;font-weight:400;font-size:46px;line-height:1.24;letter-spacing:-.006em;color:${C.mist}}
.lede{font-family:Switzer;font-weight:500;font-size:30px;letter-spacing:.01em;color:${C.malLight}}
.credit{font-family:Switzer;font-weight:400;font-size:18px;line-height:1.4;letter-spacing:.006em;color:${C.credit}}
.photo{background-repeat:no-repeat;background-size:cover}
`;

const FONT_CHECK = `
<script>
(async () => {
  let ok = true;
  try {
    await document.fonts.load('600 100px Boska');
    await document.fonts.load('500 100px Boska');
    await document.fonts.load('400 40px Switzer');
    await document.fonts.ready;
    const faces = [...document.fonts].filter(f => /Boska|Switzer/.test(f.family));
    ok = faces.length === 2 && faces.every(f => f.status === 'loaded');
  } catch (e) { ok = false; }
  document.documentElement.dataset.fonts = ok ? 'ok' : 'fail';
  if (!ok) document.body.insertAdjacentHTML('beforeend', '<div style="position:fixed;inset:0;background:#f00;color:#fff;font:90px sans-serif;padding:80px">FONT LOAD FAILED</div>');
})();
</script>`;

export function page({ body, css = "", bg = C.seam, title = "Stratellar" }) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title><style>${CSS}${css}</style></head><body><main class="slide" style="background:${bg}">${body}</main>${FONT_CHECK}</body></html>`;
}

/**
 * A photograph cut by a fault, built like the mark: two blocks either side of a fault that leans
 * `slant` (as a share of the bed height, 7/63 in the mark), the right block thrown up by `thr` px,
 * with `gap` px of ground showing in the fault. Both blocks show the same, identically placed image,
 * so the picture is displaced across the break rather than cropped twice.
 */
export function faultPhoto({ x, y, w, h, src, pos = "50% 50%", fx, thr = 48, gap = 14, slant = 7 / 63, filter = "" }) {
  const s = h * slant;
  const top = fx + s / 2;
  const bot = fx - s / 2;
  const url = src.includes("/") ? src : `${PHOTO}/${src}`;
  const base = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;background-image:url(${url});background-position:${pos};${filter ? `filter:${filter};` : ""}`;
  const left = `clip-path:polygon(0 0,${top - gap / 2}px 0,${bot - gap / 2}px 100%,0 100%)`;
  const right = `clip-path:polygon(${top + gap / 2}px 0,100% 0,100% 100%,${bot + gap / 2}px 100%);transform:translateY(${-thr}px)`;
  return `<div class="a photo" style="${base}${left}"></div><div class="a photo" style="${base}${right}"></div>`;
}

export function band({ x = 0, y, w = 1080, h, bed, marker, faultAt = 0.68 }) {
  return `<div class="a" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;line-height:0">${strataBandSvg({ width: w, height: h, bed, marker, faultAt })}</div>`;
}

export function img({ src, x, y, w, alt = "" }) {
  return `<img class="a" src="${src}" alt="${alt}" style="left:${x}px;top:${y}px;width:${w}px;height:auto">`;
}
