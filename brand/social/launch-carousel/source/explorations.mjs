// Exploration frames: three cover directions and two capability systems, rendered side by side
// before the final direction was chosen. Kept so the decision can be reviewed.
import { C, LOGO, PHOTO, page, faultPhoto, band, img } from "./page.mjs";

const lockupRev = `${LOGO}/stratellar-lockup-horizontal-descriptor-reversed.svg`;
const lockupCol = `${LOGO}/stratellar-lockup-horizontal-descriptor-colour.svg`;

const coverA = page({
  body: `
  <div class="a num" style="font-size:1720px;right:-170px;bottom:-560px;background:url(${PHOTO}/malachite-columns.jpg) 40% 60%/cover;-webkit-background-clip:text;background-clip:text;color:transparent">3</div>
  <p class="a lede" style="left:80px;top:84px">Introducing</p>
  ${img({ src: lockupRev, x: 80, y: 136, w: 440 })}
  <h1 class="a title" style="left:80px;top:560px;font-size:120px">Materials.<br>Policy.<br>Capital.</h1>
  <p class="a body" style="left:80px;bottom:92px;width:470px">Independent intelligence, research, and advisory.</p>`,
});

const coverB = page({
  body: `
  ${faultPhoto({ x: 0, y: 0, w: 1080, h: 860, src: "malachite-columns.jpg", pos: "50% 45%", fx: 610, thr: 64, gap: 16 })}
  <div class="a num" style="font-size:1180px;left:-70px;top:250px;color:${C.paper}">3</div>
  <h1 class="a title" style="left:520px;top:880px;font-size:104px">Materials.<br>Policy.<br>Capital.</h1>
  <p class="a body" style="left:520px;top:1222px;width:500px;font-size:36px">Independent intelligence, research, and advisory.</p>
  ${img({ src: `${LOGO}/stratellar-mark-reversed.svg`, x: 80, y: 1240, w: 60 })}`,
});

const coverC = page({
  bg: C.paper,
  body: `
  <div class="a num" style="font-size:1500px;left:300px;top:-120px;color:${C.mal}">3</div>
  ${img({ src: lockupCol, x: 80, y: 88, w: 420 })}
  <h1 class="a title" style="left:80px;top:690px;color:${C.graphite};font-size:120px">Materials.<br>Policy.<br>Capital.</h1>
  <p class="a body" style="left:80px;top:1080px;width:560px;color:${C.slate}">Independent intelligence, research, and advisory.</p>
  ${band({ y: 1262, h: 88, bed: C.graphite, marker: C.mal })}`,
});

const capV1 = page({
  body: `
  ${faultPhoto({ x: 0, y: 0, w: 1080, h: 760, src: "atacama-ponds.jpg", pos: "50% 38%", fx: 330, thr: 56 })}
  <div class="a num" style="font-size:900px;right:-40px;top:420px;color:${C.malLight}">1</div>
  <h2 class="a title" style="left:80px;top:830px">Intelligence</h2>
  <p class="a body" style="left:80px;top:982px;width:700px">Structured, source-linked data on regulation, financing, and industrial projects.</p>
  <p class="a credit" style="left:80px;bottom:56px;width:860px">Salt evaporation ponds, Salar de Atacama, Chile, from the International Space Station, 2020. NASA, public domain.</p>`,
});

const capV2 = page({
  body: `
  <div class="a photo" style="inset:0;background-image:url(${PHOTO}/atacama-ponds.jpg);background-position:50% 40%"></div>
  <div class="a" style="left:120px;top:560px;width:880px;height:640px;background:rgba(13,33,29,.86)"></div>
  <div class="a num" style="font-size:760px;left:-30px;top:330px;color:${C.paper};opacity:.92">1</div>
  <h2 class="a title" style="left:300px;top:650px">Intelligence</h2>
  <p class="a body" style="left:300px;top:800px;width:640px">Structured, source-linked data on regulation, financing, and industrial projects.</p>
  <p class="a credit" style="left:300px;top:1110px;width:640px">NASA photograph, Salar de Atacama, 2020. Public domain.</p>`,
});

const capV1b = page({
  body: `
  ${faultPhoto({ x: 0, y: 140, w: 1080, h: 640, src: "kennecott-benches.jpg", pos: "42% 50%", fx: 720, thr: 56 })}
  <div class="a num" style="font-size:900px;left:-60px;top:500px;color:${C.malLight}">2</div>
  <h2 class="a title" style="left:420px;top:860px">Research</h2>
  <p class="a body" style="left:420px;top:1010px;width:580px">Original analysis of markets, project economics, and industrial strategy.</p>
  <p class="a credit" style="left:420px;bottom:56px;width:600px">Bingham Canyon Mine, Utah. Phil Scoville, CC BY 2.0, cropped.</p>`,
});

export const explorations = [
  { id: "x1-cover-malachite-three", label: "Cover A: malachite numeral", html: coverA },
  { id: "x2-cover-faulted-specimen", label: "Cover B: faulted specimen", html: coverB },
  { id: "x3-cover-paper", label: "Cover C: paper and strata band", html: coverC },
  { id: "x4-capability-faulted-bed", label: "System 1: faulted bed (Intelligence)", html: capV1 },
  { id: "x5-capability-faulted-bed-2", label: "System 1: faulted bed (Research)", html: capV1b },
  { id: "x6-capability-panel", label: "System 2: panel over photograph", html: capV2 },
];
