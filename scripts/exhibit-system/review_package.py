#!/usr/bin/env python3
"""Build the founder review artifacts for the exhibit system.

    uv run --with pillow python scripts/exhibit-system/review_package.py
    uv run --with pillow python scripts/exhibit-system/review_package.py --before-dir <dir>

Writes, under docs/design/presentations/exhibit-system/review/:

- portfolio-contact-sheet.png: every pattern preview in registry order, one
  image, for judging the portfolio as a set.
- before-after.html: each pattern's earlier render beside its current preview.

The comparison is deliberately bounded. The earlier renders are kept as ONE
sprite image (before-v1-sheet.jpg), not as a second preview library, and the
"after" side reuses gallery/previews. `--before-dir` rebuilds that sprite from
a directory of earlier slide renders named s-02.png ... (gallery slide n + 1 =
registry position n); without it the committed sprite is left as it is.

Review aids only: internal, noindex, never linked from the site.
"""
from __future__ import annotations

import argparse
import html
import json
import sys
from pathlib import Path

from PIL import Image

REPO = Path(__file__).resolve().parents[2]
SYSTEM = REPO / "docs" / "design" / "presentations" / "exhibit-system"
PREVIEWS = SYSTEM / "gallery" / "previews"
REVIEW = SYSTEM / "review"
BEFORE_SPRITE = REVIEW / "before-v1-sheet.jpg"
COLS = 6
PLASTER = (246, 245, 241)


def patterns() -> list[dict]:
    return json.loads((SYSTEM / "exhibit-registry.json").read_text())["patterns"]


def rows_for(n: int) -> int:
    return -(-n // COLS)


def sheet(images: list[Path], cell_w: int, gap: int, ground: tuple[int, int, int]) -> Image.Image:
    cell_h = cell_w * 9 // 16
    rows = rows_for(len(images))
    out = Image.new("RGB", (COLS * cell_w + (COLS + 1) * gap, rows * cell_h + (rows + 1) * gap), ground)
    for i, f in enumerate(images):
        im = Image.open(f).convert("RGB").resize((cell_w, cell_h), Image.LANCZOS)
        out.paste(im, (gap + (i % COLS) * (cell_w + gap), gap + (i // COLS) * (cell_h + gap)))
    return out


def before_after_html(pats: list[dict]) -> str:
    rows = rows_for(len(pats))
    items = []
    for i, p in enumerate(pats):
        col, row = i % COLS, i // COLS
        x = 0 if COLS == 1 else col / (COLS - 1) * 100
        y = 0 if rows == 1 else row / (rows - 1) * 100
        name, pid = html.escape(p["name"]), html.escape(p["id"])
        items.append(
            f'<article id="{pid}"><h2><span>{html.escape(p["family_code"])}{p["order"]}</span> {name}</h2>'
            f'<div class="pair"><figure><div class="before" role="img" aria-label="{name}, earlier render" '
            f'style="background-position:{x:.4f}% {y:.4f}%"></div><figcaption>Before</figcaption></figure>'
            f'<figure><img src="../gallery/previews/{pid}.png" alt="{name}, current render" loading="lazy" width="1440" height="810">'
            f"<figcaption>After</figcaption></figure></div></article>"
        )
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Stratellar exhibit system: before and after (development reference)</title>
<style>
:root {{ --ink:#1b1e21; --muted:#555b61; --rule:#dbd8cf; --paper:#f6f5f1; --plate:#fdfdfb; --accent:#1f5c4d; }}
* {{ box-sizing:border-box; }}
body {{ margin:0; font:15px/1.5 Archivo,"Helvetica Neue",Arial,sans-serif; color:var(--ink); background:var(--paper); }}
main {{ max-width:1720px; margin:auto; padding:0 clamp(16px,3.4vw,56px) 96px; }}
header {{ padding:clamp(32px,5vw,72px) 0 24px; border-bottom:1px solid var(--ink); }}
h1 {{ font:400 clamp(30px,4.4vw,52px)/1.08 Spectral,"Iowan Old Style",Georgia,serif; margin:0 0 14px; }}
header p {{ color:var(--muted); max-width:72ch; margin:0 0 8px; }}
a {{ color:var(--accent); text-underline-offset:3px; }}
article {{ padding:32px 0 8px; border-bottom:1px solid var(--rule); }}
h2 {{ font-size:18px; margin:0 0 14px; }}
h2 span {{ color:var(--accent); font-size:13px; margin-right:8px; }}
.pair {{ display:grid; grid-template-columns:1fr 1fr; gap:24px; }}
figure {{ margin:0; min-width:0; }}
figure img, .before {{ display:block; width:100%; height:auto; aspect-ratio:16/9; border:1px solid var(--rule); background-color:var(--plate); }}
.before {{ background-image:url(before-v1-sheet.jpg); background-size:{COLS * 100}% {rows * 100}%; background-repeat:no-repeat; }}
figcaption {{ font-size:13px; color:var(--muted); padding:8px 0 16px; }}
@media(max-width:820px) {{ .pair {{ grid-template-columns:1fr; gap:0; }} }}
</style>
</head>
<body>
<main>
<header>
<h1>Exhibit system, before and after</h1>
<p><strong>Development reference — not for publication.</strong> All figures and entities are synthetic demonstration data. Both sides are LibreOffice renders of the native PowerPoint slide built from the gallery fixture. For most patterns only the renderer and the frame changed; the v2 pass also edited the fixture text of range-interval, two-lane-timeline, sensitivity-grid and duration-bars, so those pairs differ in wording as well.</p>
<p>{len(pats)} patterns in registry order. <a href="../gallery/index.html">Pattern gallery</a> · <a href="portfolio-contact-sheet.png">Portfolio contact sheet</a> · <a href="../IMPROVEMENT_RECORD.md">Per-pattern improvement record</a></p>
</header>
{chr(10).join(items)}
</main>
</body>
</html>
"""


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--before-dir", type=Path, help="earlier gallery slide renders named s-NN.png (slide 2 is the first pattern)")
    args = ap.parse_args()
    pats = patterns()
    missing = [p["id"] for p in pats if not (PREVIEWS / f"{p['id']}.png").exists()]
    if missing:
        print(f"review_package: no preview for {', '.join(missing)}; run npm run exhibits:previews", file=sys.stderr)
        return 1
    REVIEW.mkdir(parents=True, exist_ok=True)
    if args.before_dir:
        before = [args.before_dir / f"s-{i + 2:02d}.png" for i in range(len(pats))]
        absent = [f.name for f in before if not f.exists()]
        if absent:
            print(f"review_package: --before-dir lacks {', '.join(absent)}", file=sys.stderr)
            return 1
        sheet(before, 640, 0, PLASTER).save(BEFORE_SPRITE, quality=84, optimize=True)
    if not BEFORE_SPRITE.exists():
        print("review_package: before-v1-sheet.jpg is missing; pass --before-dir once to create it", file=sys.stderr)
        return 1
    sheet([PREVIEWS / f"{p['id']}.png" for p in pats], 560, 14, (219, 216, 207)).save(REVIEW / "portfolio-contact-sheet.png", optimize=True)
    (REVIEW / "before-after.html").write_text(before_after_html(pats))
    print(f"review package: {len(pats)} patterns -> {REVIEW.relative_to(REPO)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
