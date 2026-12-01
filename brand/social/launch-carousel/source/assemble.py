"""Assemble rendered PNGs into the raster PDF and the contact sheet.

  python3 assemble.py --final     ../export/png/*.png -> PDF, contact sheet, mobile previews
  python3 assemble.py --explore   ../export/explorations/*.png -> exploration sheet

The PDF holds only flattened images: no text objects and no embedded fonts (check with pdffonts).
"""

import json
import pathlib
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = pathlib.Path(__file__).resolve().parent
EXPORT = HERE.parent / "export"
W, H = 2160, 2700
SEAM = (13, 33, 29)
PAPER = (246, 245, 241)
MIST = (196, 215, 207)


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
    canvas = Image.new("RGB", (sw, sh), (232, 230, 224))
    d = ImageDraw.Draw(canvas)
    d.text((pad, 44), title, fill=(27, 30, 33), font=label_font(40))
    for i, (entry, im) in enumerate(images):
        x = pad + (i % cols) * (thumb_w + pad)
        y = head + (i // cols) * (thumb_h + cap + pad)
        canvas.paste(im.resize((thumb_w, thumb_h), Image.LANCZOS), (x, y))
        d.text((x, y + thumb_h + 16), f"{i + 1}  {entry['label']}", fill=(27, 30, 33), font=label_font(28))
    canvas.save(out, optimize=True)
    print(f"wrote {out.relative_to(HERE.parent)} ({sw}x{sh})")


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else "--final"
    if mode == "--explore":
        images = load(EXPORT / "explorations")
        sheet(images, 3, 720, EXPORT / "explorations" / "exploration-sheet.png", "Stratellar launch carousel: explorations")
        return

    images = load(EXPORT / "png")
    pages = [im for _, im in images]
    pdf = EXPORT / "stratellar-launch-carousel.pdf"
    # 2160 px at 192 ppi = 810 pt wide: a 4:5 portrait page (810 x 1012.5 pt).
    pages[0].save(pdf, "PDF", save_all=True, append_images=pages[1:], resolution=192.0, quality=92,
                  title="Introducing Stratellar", author="Stratellar LLC")
    print(f"wrote {pdf.relative_to(HERE.parent)}")
    sheet(images, 5, 600, EXPORT / "stratellar-launch-carousel-contact-sheet.png", "Introducing Stratellar: LinkedIn carousel, 5 pages, 1080 x 1350 (exported at 2x)")
    # Phone-width previews used for the mobile legibility read (about 400 px wide, as in a feed).
    mobile = EXPORT / "mobile-preview"
    mobile.mkdir(exist_ok=True)
    for entry, im in images:
        im.resize((400, 500), Image.LANCZOS).save(mobile / f"{entry['id']}-400w.png")
    strip = Image.new("RGB", (5 * 400 + 6 * 16, 500 + 32), (232, 230, 224))
    for i, (_, im) in enumerate(images):
        strip.paste(im.resize((400, 500), Image.LANCZOS), (16 + i * 416, 16))
    strip.save(mobile / "mobile-strip-400w.png")


if __name__ == "__main__":
    main()
