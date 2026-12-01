#!/usr/bin/env node
/**
 * Fetches Boska and Switzer (Indian Type Foundry, published on Fontshare) into `app/fonts/fontshare/`, where
 * `next/font/local` picks them up in `app/layout.tsx` and serves them from this site's own origin.
 *
 * Why a fetch step instead of committed files: the ITF Free Font License v2.0 permits self-hosting the fonts
 * on a website through @font-face, and prohibits redistributing the font software through a repository or a
 * publicly accessible server and modifying, subsetting or converting it. This repository is public, so the
 * binaries stay out of git (the directory is ignored) and the build downloads the foundry's own unmodified
 * variable WOFF2 files, pinned by SHA-256. The licence text is at `docs/brand/fonts/ITF-FFL-2.0.txt`.
 *
 * Runs before `npm run dev` and `npm run build`. A file already present with the pinned hash is left alone, so
 * the network is touched once per checkout. A download or hash failure stops the build: the page is never
 * built with a silently substituted typeface.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const CDN = "https://cdn.fontshare.com/wf";

/**
 * The two upright variable files, as served by Fontshare's CDN and identical to the files in the foundry's download
 * kits. Nothing on the site is set in Boska or Switzer italic, so the italic files are neither fetched nor loaded.
 */
export const BRAND_FONTS = [
  {
    file: "Boska-Variable.woff2",
    url: `${CDN}/F6DH4EYJFNRTNWGLTO2BPSKARPMHLGXH/SM2YVNODZS7TYVQMIAVSBXOAJTTMGFKH/4PUMKPO7UMWCY6AUSYUVMCIQCUHPZGR6.woff2`,
    sha256: "a196ec634df15b51b3e27a918c3fb8436533a93a53f4b505b5ec78d679a3937d",
    bytes: 47276,
  },
  {
    file: "Switzer-Variable.woff2",
    url: `${CDN}/HJHZ26OECMTXRH7JXPFC7EVIHDSLT2RA/LJRNLR7WCPF3PY3SZ7B2LHNUTQMFNCHL/4MCJYGQDIOOXHWSIIB2OYNDBEALJSOGN.woff2`,
    sha256: "d1bf801ffb1a6096def70a7c532255722ad87d948b13a8a586e342f7091f8ee4",
    bytes: 43220,
  },
];

export const BRAND_FONT_DIR = "app/fonts/fontshare";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sha256 = (buffer) => createHash("sha256").update(buffer).digest("hex");

async function present(path, expected) {
  try {
    return sha256(await readFile(path)) === expected;
  } catch {
    return false;
  }
}

async function download(font) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(font.url, {
        headers: { "user-agent": "brand-font-fetch/1.0" },
        signal: AbortSignal.timeout(30_000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const buffer = Buffer.from(await response.arrayBuffer());
      const digest = sha256(buffer);
      if (digest !== font.sha256) {
        // A different file at a pinned address is never retried: it is a changed release, not a flaky network.
        throw Object.assign(new Error(`SHA-256 ${digest} does not match the pinned ${font.sha256}`), { fatal: true });
      }
      return buffer;
    } catch (error) {
      lastError = error;
      if (error?.fatal) break;
      await new Promise((done) => setTimeout(done, attempt * 1000));
    }
  }
  throw new Error(`${font.file}: ${lastError?.message ?? lastError}`);
}

async function main() {
  const directory = resolve(root, BRAND_FONT_DIR);
  await mkdir(directory, { recursive: true });
  let fetched = 0;
  for (const font of BRAND_FONTS) {
    const target = resolve(directory, font.file);
    if (await present(target, font.sha256)) continue;
    const buffer = await download(font);
    const partial = `${target}.partial`;
    await writeFile(partial, buffer);
    await rename(partial, target).catch(async (error) => {
      await rm(partial, { force: true });
      throw error;
    });
    fetched += 1;
  }
  if (fetched > 0) console.log(`brand fonts: fetched ${fetched} of ${BRAND_FONTS.length} into ${BRAND_FONT_DIR}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(`brand fonts: ${error.message}`);
    console.error("Boska and Switzer could not be verified, so the build stops rather than substitute another face.");
    console.error("Check the network, or see docs/brand/fonts/README.md for the manual download.");
    process.exit(1);
  });
}
