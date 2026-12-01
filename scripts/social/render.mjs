/**
 * Headless-Chrome rendering for Stratellar social editions.
 *
 * An edition is a list of 1080 × 1350 HTML pages (4:5). This module prints them to one vector PDF, screenshots each
 * page to a PNG at 2× (2160 × 2700), and lays the PNGs out on a contact sheet. It drives an installed Chrome or
 * Chromium through its command line, so the repository needs no browser dependency. Set CHROME_PATH to choose the
 * binary; otherwise the first of the usual install locations that exists is used.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir, homedir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

export const PAGE = { width: 1080, height: 1350, scale: 2 };

export function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ];
  const playwright = join(homedir(), "Library", "Caches", "ms-playwright");
  if (existsSync(playwright)) {
    for (const dir of readdirSync(playwright).filter((d) => /^chromium-\d+$/.test(d)).sort().reverse()) {
      candidates.push(join(playwright, dir, "chrome-mac", "Chromium.app", "Contents", "MacOS", "Chromium"));
      candidates.push(join(playwright, dir, "chrome-linux", "chrome"));
    }
  }
  const found = candidates.find((c) => c && existsSync(c));
  if (!found) throw new Error("No Chrome or Chromium found. Set CHROME_PATH to a Chrome binary.");
  return found;
}

function chrome(args, profile) {
  return execFileSync(
    findChrome(),
    [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--no-default-browser-check",
      "--hide-scrollbars",
      "--allow-file-access-from-files",
      "--run-all-compositor-stages-before-draw",
      "--virtual-time-budget=4000",
      `--user-data-dir=${profile}`,
      ...args,
    ],
    { stdio: ["ignore", "pipe", "pipe"], timeout: 120_000, maxBuffer: 256 * 1024 * 1024 },
  ).toString();
}

/*
 * Layout check, run in the page before anything is written. For every page it reports:
 *   - text that runs past the page's 48px safe margin (unless the element is marked data-bleed);
 *   - two text blocks that overlap each other (neither containing the other);
 *   - a page whose content is taller than the page, and any element whose text is clipped by overflow.
 * The result is written into the DOM and read back through --dump-dom.
 */
const LAYOUT_CHECK = `<script>
document.fonts.ready.then(() => {
  const issues = [];
  const SAFE = 48;
  const label = (el) => (el.textContent || "").trim().replace(/\\s+/g, " ").slice(0, 60);
  document.querySelectorAll(".page").forEach((page, i) => {
    const n = String(i + 1).padStart(2, "0");
    const box = page.getBoundingClientRect();
    if (page.scrollHeight > page.clientHeight + 1 || page.scrollWidth > page.clientWidth + 1) issues.push(n + ": content overflows the page");
    const leaves = [...page.querySelectorAll("*")].filter((el) =>
      [...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()) && !el.closest("svg"));
    const rects = leaves.map((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return { el, r: range.getBoundingClientRect() };
    });
    for (const { el, r } of rects) {
      if (!r.width) continue;
      if (!el.closest("[data-bleed]") && (r.left < box.left + SAFE - 0.5 || r.right > box.right - SAFE + 0.5 || r.top < box.top + SAFE - 0.5 || r.bottom > box.bottom - SAFE + 0.5)) issues.push(n + ": outside the safe margin: " + label(el));
      if (el.scrollHeight > el.clientHeight + 2 && getComputedStyle(el).overflow !== "visible") issues.push(n + ": clipped: " + label(el));
    }
    for (let a = 0; a < rects.length; a++) for (let b = a + 1; b < rects.length; b++) {
      const A = rects[a], B = rects[b];
      if (A.el.contains(B.el) || B.el.contains(A.el)) continue;
      const w = Math.min(A.r.right, B.r.right) - Math.max(A.r.left, B.r.left);
      const h = Math.min(A.r.bottom, B.r.bottom) - Math.max(A.r.top, B.r.top);
      if (w > 2 && h > 2) issues.push(n + ': overlap: "' + label(A.el) + '" / "' + label(B.el) + '"');
    }
  });
  const out = document.createElement("pre");
  out.id = "layout-check";
  out.textContent = JSON.stringify(issues);
  document.body.appendChild(out);
});
</script>`;

/** Returns the layout problems in an edition's combined document; an empty list means it passed. */
export function checkLayout(document) {
  const work = mkdtempSync(join(tmpdir(), "stratellar-social-check-"));
  try {
    const path = join(work, "check.html");
    writeFileSync(path, document.replace("</body>", `${LAYOUT_CHECK}</body>`));
    const dom = chrome([`--window-size=${PAGE.width},${PAGE.height}`, "--dump-dom", `file://${path}`], join(work, "profile"));
    const match = dom.match(/<pre id="layout-check">([\s\S]*?)<\/pre>/);
    if (!match) throw new Error("The layout check did not run.");
    return JSON.parse(match[1].replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">"));
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

/**
 * Renders `pages` (complete HTML documents, one per page) and the combined `document` (all pages, for the PDF).
 * Writes `<outDir>/<id>.pdf`, `<outDir>/png/<id>-NN.png` and `<outDir>/<id>-contact-sheet.png`.
 */
export async function renderEdition({ id, title, document, pages, outDir }) {
  const work = mkdtempSync(join(tmpdir(), `stratellar-social-${id}-`));
  const profile = join(work, "profile");
  try {
    mkdirSync(join(outDir, "png"), { recursive: true });
    for (const stale of readdirSync(join(outDir, "png"))) rmSync(join(outDir, "png", stale));

    const docPath = join(work, "edition.html");
    writeFileSync(docPath, document);
    const pdfPath = join(outDir, `${id}.pdf`);
    chrome(["--no-pdf-header-footer", "--print-to-pdf-no-header", `--print-to-pdf=${pdfPath}`, `file://${docPath}`], profile);

    const pngs = [];
    for (const [i, html] of pages.entries()) {
      const n = String(i + 1).padStart(2, "0");
      const htmlPath = join(work, `page-${n}.html`);
      writeFileSync(htmlPath, html);
      const raw = join(work, `page-${n}.png`);
      chrome(
        [`--window-size=${PAGE.width},${PAGE.height}`, `--force-device-scale-factor=${PAGE.scale}`, `--screenshot=${raw}`, `file://${htmlPath}`],
        profile,
      );
      const out = join(outDir, "png", `${id}-${n}.png`);
      // Lossless recompression only: the pixels are exactly what Chrome rendered.
      await sharp(raw).png({ compressionLevel: 9, effort: 10, adaptiveFiltering: true }).toFile(out);
      const meta = await sharp(out).metadata();
      if (meta.width !== PAGE.width * PAGE.scale || meta.height !== PAGE.height * PAGE.scale) {
        throw new Error(`${out} is ${meta.width} × ${meta.height}, expected ${PAGE.width * PAGE.scale} × ${PAGE.height * PAGE.scale}`);
      }
      pngs.push(out);
    }

    await contactSheet({ title, pngs, out: join(outDir, `${id}-contact-sheet.png`) });
    return { pdf: pdfPath, pngs };
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

/** Lays the page PNGs out in rows of four on a plain ground, with the edition title above. */
async function contactSheet({ title, pngs, out }) {
  const cols = Math.min(4, pngs.length);
  const thumb = { w: 432, h: 540 };
  const gap = 32;
  const pad = 64;
  const head = 72;
  const rows = Math.ceil(pngs.length / cols);
  const width = pad * 2 + cols * thumb.w + (cols - 1) * gap;
  const height = pad * 2 + head + rows * (thumb.h + gap + 28) - gap;
  const composites = [];
  for (const [i, file] of pngs.entries()) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const left = pad + col * (thumb.w + gap);
    const top = pad + head + row * (thumb.h + gap + 28);
    composites.push({ input: await sharp(file).resize(thumb.w, thumb.h).toBuffer(), left, top });
    composites.push({ input: label(String(i + 1).padStart(2, "0"), thumb.w, 24), left, top: top + thumb.h + 6 });
  }
  composites.push({ input: label(title, width - pad * 2, 40, 26, 600), left: pad, top: pad });
  await sharp({ create: { width, height, channels: 3, background: "#e9e7e0" } })
    .composite(composites)
    .png({ compressionLevel: 9 })
    .toFile(out);
}

function label(text, width, height, size = 18, weight = 500) {
  const safe = text.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><text x="0" y="${Math.round(size * 0.95)}" font-family="Helvetica, Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="#1b1e21">${safe}</text></svg>`,
  );
}
