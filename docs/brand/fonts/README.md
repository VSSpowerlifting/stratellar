# Boska and Switzer

The homepage and the site header are set in two typefaces from Indian Type Foundry, published on Fontshare:

| Face | Role | Source |
| --- | --- | --- |
| **Boska** (variable, 200–900, upright) | Homepage display type and headings | <https://www.fontshare.com/fonts/boska> |
| **Switzer** (variable, 100–900, upright) | Header navigation on every page; homepage body, labels and supporting type | <https://www.fontshare.com/fonts/switzer> |

Every other page keeps Spectral, Archivo and JetBrains Mono as the [brand system](../STRATELLAR_BRAND_SYSTEM.md) sets out.

## Licence

Both faces are released under the **ITF Free Font License v2.0**. The text retrieved from Fontshare is kept beside this file as [`ITF-FFL-2.0.txt`](ITF-FFL-2.0.txt); read it before changing how the fonts are handled. In summary, as it applies here:

- Commercial use is permitted, including on a website.
- Self-hosting through `@font-face` is permitted. The site serves the files from its own origin through `next/font/local`.
- The font software may not be modified, subset or converted to another format. The build uses the foundry's own variable WOFF2 files byte for byte.
- The font software may not be redistributed through a repository or a publicly accessible server as a download. This repository is public, so **the font files are not committed**.

This summary is a working note, not legal advice. The licence text governs.

## How the files reach the build

`scripts/fetch-brand-fonts.mjs` downloads the two files from Fontshare's CDN into `app/fonts/fontshare/`, which `.gitignore` excludes. It runs before `npm run dev` and `npm run build` (`predev`, `prebuild`) and on demand:

```bash
npm run fonts
```

A file already present with the pinned hash is left alone, so the network is used once per checkout. A failed download or a hash that does not match stops the build: the site is never built with a substituted face.

| File | SHA-256 | Bytes |
| --- | --- | --- |
| `Boska-Variable.woff2` | `a196ec634df15b51b3e27a918c3fb8436533a93a53f4b505b5ec78d679a3937d` | 47276 |
| `Switzer-Variable.woff2` | `d1bf801ffb1a6096def70a7c532255722ad87d948b13a8a586e342f7091f8ee4` | 43220 |

Only the upright variable files are fetched. Nothing on the homepage, in the header or in the footer is set in italic, so the italic files are not loaded; add one here, in the script and in `app/layout.tsx` together if a design ever needs it.

`tests/brand-fonts.test.ts` checks the pins, the ignore rule, that no Boska or Switzer binary is tracked, that the layout names only pinned files, that Boska is used only inside the homepage, and that Switzer is used only inside the homepage, the header and the homepage's footer.

## Manual download

If the CDN address changes or the build machine has no network:

1. Download each family from its Fontshare page above.
2. From each kit, copy the upright variable WOFF2 file (`Fonts/WEB/fonts/…-Variable.woff2`) into `app/fonts/fontshare/` under the name in the table. Do not convert or subset it.
3. Run `npm run fonts`. It passes without touching the network when both hashes match.

If the foundry has published a new release, the hashes will differ. Review the new files and the current licence text, then update the pins in `scripts/fetch-brand-fonts.mjs` and in the table above in the same change.

## Where the faces apply

`app/layout.tsx` exposes the families as `--font-boska` and `--font-switzer`. `app/globals.css` uses them through `--home-serif` (Boska) and `--home-sans` (Switzer) in three scopes only:

- `.home`, the homepage's root element: Boska and Switzer;
- `.site-header`, for the navigation and the mobile menu: Switzer only (the wordmark stays in Spectral, as the logo specifies);
- the footer that follows the homepage: Switzer only, for its sans text (the footer lockup and the tagline stay in Spectral).

`next/font` preloads a face declared in the root layout on every route, so both files are requested site-wide even though Boska is used on one page. Moving the declaration into the homepage's own module would stop that, but the test runner cannot import a module that calls `next/font/local`, and the homepage is imported by the test suite.

The existing font tokens (`--font-display`, `--font-editorial`, `--font-sans`, `--font-mono`) are not redefined.
