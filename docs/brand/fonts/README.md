# Boska and Switzer

Indian Type Foundry publishes these institutional faces through Fontshare.

| Face | Role | Foundry |
| --- | --- | --- |
| **Boska** (upright variable, 200–900) | Display at 500, editorial titles and major headings at 600 | <https://www.fontshare.com/fonts/boska> |
| **Switzer** (upright variable, 100–900) | Reading and interface at 400–500, analytical type at 500–600 | <https://www.fontshare.com/fonts/switzer> |

See the [brand system](../STRATELLAR_BRAND_SYSTEM.md#4-typography) for role and format boundaries.

## Licence

Both faces are released under the **ITF Free Font License v2.0**. The text retrieved from Fontshare is kept beside this file as [`ITF-FFL-2.0.txt`](ITF-FFL-2.0.txt); read it before changing how the fonts are handled. In summary, as it applies here:

- Commercial use is permitted, including on a website.
- Self-hosting through `@font-face` is permitted. The site serves the files from its own origin through `next/font/local`.
- The font software may not be modified, subset or converted to another format. The build uses the foundry's own variable WOFF2 files byte for byte.
- The font software may not be redistributed through a repository or a publicly accessible server as a download. This repository is public, so **the font files are not committed**.

- Get official desktop files directly from Fontshare for local authoring. External collaborators get their own copies from Fontshare. Use outlined lettering or flattened artwork for shared masters and social exports. The licence permits embedded documents only where the font software cannot be extracted or reused independently.

The licence text governs.

## How the files reach the build

`scripts/fetch-brand-fonts.mjs` downloads the two files from Fontshare's CDN into `app/fonts/fontshare/`, which `.gitignore` excludes. It runs before `npm run dev`, `npm run build`, `npm run brand:templates` and `npm run brand:build`, and when the cover tool renders a social image. To run it directly:

```bash
npm run fonts
```

A file already present with the pinned hash is left alone, so the network is used once per checkout. A failed download or a hash that does not match stops the build: the site is never built with a substituted face.

| File | SHA-256 | Bytes |
| --- | --- | --- |
| `Boska-Variable.woff2` | `a196ec634df15b51b3e27a918c3fb8436533a93a53f4b505b5ec78d679a3937d` | 47276 |
| `Switzer-Variable.woff2` | `d1bf801ffb1a6096def70a7c532255722ad87d948b13a8a586e342f7091f8ee4` | 43220 |

The layout preloads both upright variable faces. Body italics may use browser synthesis for emphasis. Boska headings use upright cuts. `tests/brand-fonts.test.ts` checks the pins, ignore rule, local font declarations and global web roles.

## Manual download

If the CDN address changes or the build machine has no network:

1. Download each family from its Fontshare page above.
2. From each kit, copy the upright variable WOFF2 file (`Fonts/WEB/fonts/…-Variable.woff2`) into `app/fonts/fontshare/` under the name in the table. Do not convert or subset it.
3. Run `npm run fonts`. It passes without touching the network when both hashes match.

If the foundry has published a new release, the hashes will differ. Review the new files and the current licence text, then update the pins in `scripts/fetch-brand-fonts.mjs` and in the table above in the same change.

## Where the files are used

- The root layout exposes `--font-boska` and `--font-switzer`. The global CSS maps these to `--type-editorial` and `--type-text` and their Tailwind utilities. The bundled webfonts load from the site’s own origin.
- `npm run brand:templates` uses the same cache to outline text in social and commercial masters. The social PNG from `scripts/publication/cover.py` reads those files directly with Pillow and uses the requested variable-font weights. Neither path copies font files into exported artwork.
- Formal report covers, research PDFs and analytical decks use the independent [formal publication type policy](../../design/PUBLICATION_DESIGN_SYSTEM.md#type). The logo assets keep their own font sources.
