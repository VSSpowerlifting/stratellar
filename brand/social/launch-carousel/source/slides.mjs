// The five pages of "Introducing Stratellar". Each capability page uses the same device, a
// photograph faulted like the mark, with the fault, the bed and the numeral moved page to page.
import { C, LOGO, page, faultPhoto, band, img } from "./page.mjs";

const PUBLIC_PHOTO = "../../../../../public/photography"; // registered in lib/photography.ts
const lockup = `${LOGO}/stratellar-lockup-horizontal-descriptor-reversed.svg`;

// Short on-page credits. ATTRIBUTION.md holds the full record. CC BY 2.0 s.4(a)-(b) needs the author,
// the title, the licence URI and a note of the change on the page; the public-domain and CC0 credits are courtesy.
export const credits = {
  malachite: "Malachite, pages 1 and 5: “Free-form Malachite Growing like Tree Rings” by Steve Jurvetson, cropped. CC BY 2.0, creativecommons.org/licenses/by/2.0",
  atacama: "Salar de Atacama, Chile. NASA, public domain.",
  core: "Rock core. USGS, public domain.",
  blades: "Deutsches Museum, Munich. Wilfredor, CC0.",
};

const cover = page({
  title: "Introducing Stratellar",
  body: `
  <p class="a lede" style="left:80px;top:72px">Introducing</p>
  ${img({ src: lockup, x: 80, y: 122, w: 452 })}
  ${faultPhoto({ x: 0, y: 296, w: 1080, h: 552, src: "malachite-columns.jpg", pos: "50% 42%", fx: 690, thr: 60, gap: 16 })}
  <div class="a num" style="font-size:1260px;left:500px;top:270px;color:${C.paper}">3</div>
  <p class="a lede" style="right:80px;top:182px;text-align:right">Three capabilities</p>
  <h1 class="a title" style="left:80px;top:884px;font-size:104px">Materials.<br>Policy.<br>Capital.</h1>
  <p class="a body" style="left:80px;top:1196px;width:480px;font-size:40px;line-height:1.2">Independent intelligence, research, and advisory.</p>`,
});

const capability = ({ title, line, credit, bed, num, text }) =>
  page({
    title,
    body: `
    ${faultPhoto(bed)}
    <div class="a num" style="font-size:${num.size}px;left:${num.x}px;top:${num.y}px;color:${C.malLight}">${num.n}</div>
    <h2 class="a title" style="left:${text.x}px;top:${text.y}px">${title}</h2>
    <p class="a body" style="left:${text.x}px;top:${text.y + 156}px;width:${text.w}px">${line}</p>
    <p class="a credit" style="left:${text.cx ?? text.x}px;top:${text.cy}px;width:${text.cw ?? text.w}px">${credit}</p>`,
  });

const intelligence = capability({
  title: "Intelligence",
  line: "Structured, source-linked data on regulation, financing, and industrial projects.",
  credit: credits.atacama,
  bed: { x: 0, y: 0, w: 1080, h: 720, src: "atacama-ponds.jpg", pos: "50% 36%", fx: 300, thr: 56 },
  num: { n: "1", size: 980, x: 770, y: 330 },
  text: { x: 80, y: 790, w: 700, cy: 1236, cw: 700 },
});

const research = capability({
  title: "Research",
  line: "Original analysis of markets, project economics, and industrial strategy.",
  credit: credits.core,
  bed: { x: 0, y: 116, w: 1080, h: 640, src: "core-columns.jpg", pos: "30% 40%", fx: 760, thr: 56 },
  num: { n: "2", size: 980, x: -70, y: 440 },
  text: { x: 440, y: 830, w: 580, cy: 1250 },
});

const advisory = capability({
  title: "Advisory",
  line: "Bespoke research and assessments for specific commercial and strategic decisions.",
  credit: credits.blades,
  bed: { x: 0, y: 650, w: 1080, h: 700, src: `${PUBLIC_PHOTO}/axial-compressor-rotor-blades-deutsches-museum-upright.jpg`, pos: "50% 42%", fx: 520, thr: 56 },
  num: { n: "3", size: 980, x: 640, y: 210 },
  text: { x: 80, y: 96, w: 600, cy: 520 },
});

const closing = page({
  title: "stratellar.com",
  body: `
  ${img({ src: lockup, x: 80, y: 96, w: 452 })}
  ${faultPhoto({ x: 0, y: 470, w: 1080, h: 266, src: "malachite-rings.jpg", pos: "50% 50%", fx: 734, thr: 34, gap: 12 })}
  <p class="a display" style="left:70px;top:786px;font-size:176px;line-height:1">stratellar.com</p>
  <p class="a credit" style="left:80px;top:1206px;width:760px">${credits.malachite}</p>
  ${band({ y: 1290, h: 60, bed: C.paper, marker: C.malLight })}`,
});

export const slides = [
  { id: "01-introducing-stratellar", label: "Introducing Stratellar", html: cover },
  { id: "02-intelligence", label: "Intelligence", html: intelligence },
  { id: "03-research", label: "Research", html: research },
  { id: "04-advisory", label: "Advisory", html: advisory },
  { id: "05-stratellar-com", label: "stratellar.com", html: closing },
];
