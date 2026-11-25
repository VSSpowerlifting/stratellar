// usage: node sheet.mjs out.png cols cellWidth file...
import sharp from "sharp";
const [out, cols, cw, ...files] = process.argv.slice(2);
const C = Number(cols), W = Number(cw);
const imgs = await Promise.all(files.map(async (f) => { const b = await sharp(f).resize({ width: W }).png().toBuffer(); const m = await sharp(b).metadata(); return { b, h: m.height }; }));
const rows = Math.ceil(imgs.length / C);
const rowH = Array.from({ length: rows }, (_, r) => Math.max(...imgs.slice(r * C, r * C + C).map((i) => i.h)));
let y = 10; const comp = [];
for (let r = 0; r < rows; r++) { imgs.slice(r * C, r * C + C).forEach((im, c) => comp.push({ input: im.b, left: 10 + c * (W + 10), top: y })); y += rowH[r] + 10; }
await sharp({ create: { width: C * (W + 10) + 10, height: y, channels: 3, background: "#8a8a8a" } }).composite(comp).png().toFile(out);
