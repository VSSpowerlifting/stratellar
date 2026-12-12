"""Assemble the rendered PNGs.

  python3 assemble.py --explore   ../export/explorations/*.png -> exploration sheet + phone-width strip
  python3 assemble.py --iterate   ../export/iterations/*.png -> refinement sheet + phone-width strip
  python3 assemble.py --final     .render/png/*.png -> the posting files in ../export/: the
                                  2160 x 2700 master, a 1080 x 1350 copy and a phone-width preview

Every input must be 2160 x 2700 (1080 x 1350 at 2x). No font is embedded anywhere.
"""

import json
import pathlib
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = pathlib.Path(__file__).resolve().parent
EXPORT = HERE.parent / "export"
W, H = 2160, 2700
SHEET_BG = (232, 230, 224)
INK = (27, 30, 33)


def label_font(size):
    for path in ("/System/Library/Fonts/Helvetica.ttc", "/Library/Fonts/Arial.ttf"):
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default()


def load(folder):
    manifest = json.loads((folder / "manifest.json").read_text())
    images = []
    for entry in manifest:
        im = Image.open(folder / f"{entry['id']}.png").convert("RGB")
        if im.size != (W, H):
            raise SystemExit(f"{entry['id']}: {im.size}, expected {W}x{H}")
        images.append((entry, im))
    return images


def sheet(images, cols, thumb_w, out, title):
    thumb_h = round(thumb_w * H / W)
    pad, head, cap = 48, 120, 64
    rows = -(-len(images) // cols)
    sw = pad + cols * (thumb_w + pad)
    sh = head + rows * (thumb_h + cap + pad) + pad
    canvas = Image.new("RGB", (sw, sh), SHEET_BG)
    d = ImageDraw.Draw(canvas)
    d.text((pad, 44), title, fill=INK, font=label_font(40))
    for i, (entry, im) in enumerate(images):
        x = pad + (i % cols) * (thumb_w + pad)
        y = head + (i // cols) * (thumb_h + cap + pad)
        canvas.paste(im.resize((thumb_w, thumb_h), Image.LANCZOS), (x, y))
        d.text((x, y + thumb_h + 16), entry["label"], fill=INK, font=label_font(28))
    canvas.save(out, optimize=True)
    print(f"wrote {out.relative_to(HERE.parent)} ({sw}x{sh})")


def strip(images, out):
    """Each frame at 400 x 500: about the width a phone feed gives a 4:5 image."""
    n = len(images)
    canvas = Image.new("RGB", (n * 400 + (n + 1) * 16, 500 + 32), SHEET_BG)
    for i, (_, im) in enumerate(images):
        canvas.paste(im.resize((400, 500), Image.LANCZOS), (16 + i * 416, 16))
    canvas.save(out, optimize=True)
    print(f"wrote {out.relative_to(HERE.parent)}")


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else "--final"
    if mode == "--explore":
        folder = EXPORT / "explorations"
        images = load(folder)
        sheet(images, 3, 720, folder / "exploration-sheet.png", "Stratellar intelligence coverage: exploratory concepts")
        strip(images, folder / "exploration-mobile-400w.png")
        return
    if mode == "--iterate":
        folder = EXPORT / "iterations"
        images = load(folder)
        sheet(images, min(4, len(images)), 640, folder / "iteration-sheet.png", "Stratellar intelligence coverage: refining concept A")
        strip(images, folder / "iteration-mobile-400w.png")
        return

    # The raw final renders stay in the git-ignored .render/png/; only the posting files are archived.
    images = load(HERE / ".render" / "png")
    for entry, im in images:
        im.save(EXPORT / f"{entry['id']}-2160x2700.png", optimize=True)
        im.resize((1080, 1350), Image.LANCZOS).save(EXPORT / f"{entry['id']}-1080x1350.png", optimize=True)
        im.resize((400, 500), Image.LANCZOS).save(EXPORT / f"{entry['id']}-mobile-400w.png", optimize=True)
        print(f"wrote export/{entry['id']}-{{2160x2700,1080x1350,mobile-400w}}.png")


if __name__ == "__main__":
    main()
