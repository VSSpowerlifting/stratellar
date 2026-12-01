#!/usr/bin/env python3
"""Stratellar publication cover and social-image generator (Architectural Research Studio, v3).

Two output formats from one spec:
  * report cover: US Letter PDF, vector text with Spectral and Archivo embedded, selectable;
  * social image: 1200 x 630 PNG (Open Graph / social edition), flattened, so it carries an
    explicit alt text in the spec for the page that uses it.

The report uses the formal type policy in docs/design/publication-tokens.json. The social image
uses Boska and Switzer from the verified Fontshare webfont cache. Both keep the existing title block
and registration tick.

Usage:
    uv run --with reportlab --with pillow python scripts/publication/cover.py spec.json out_dir
    Use --format report or --format social to generate only that output.

Spec (JSON):
{
  "slug": "example", "kicker": "Research note", "title": "...", "standfirst": "...",
  "facts": [["Edition", "..."], ["Status", "..."]],
  "notice": "Draft. Unpublished design validation. Not research.",
  "social_alt": "Text alternative for the social image."
}
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from memo import _c, register_fonts  # noqa: E402
from tokens import contrast, hex_, rgb  # noqa: E402

from PIL import Image, ImageDraw, ImageFont  # noqa: E402
from reportlab.lib.pagesizes import letter  # noqa: E402
from reportlab.lib.units import inch  # noqa: E402
from reportlab.pdfbase.pdfmetrics import stringWidth  # noqa: E402
from reportlab.pdfgen import canvas as rl_canvas  # noqa: E402

W, H = letter
MARGIN = 0.9 * inch
ROOT = Path(__file__).resolve().parents[2]
BRAND_FONTS = ROOT / "app/fonts/fontshare"


def _wrap_pdf(text: str, font: str, size: float, width: float) -> list[str]:
    lines, cur = [], ""
    for word in text.split():
        trial = f"{cur} {word}".strip()
        if stringWidth(trial, font, size) <= width or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    return lines


def report_cover(spec: dict, out: Path) -> None:
    f = register_fonts()
    c = rl_canvas.Canvas(str(out), pagesize=letter)
    c.setTitle(spec["title"])
    c.setAuthor("Stratellar")
    c.setSubject(spec.get("kicker", "Research publication"))
    c.setFillColor(_c("plaster"))
    c.rect(0, 0, W, H, stroke=0, fill=1)

    # masthead
    c.setFillColor(_c("graphite"))
    c.setFont(f["text-medium"], 9.5)
    c.drawString(MARGIN, H - MARGIN, "Stratellar")
    c.setStrokeColor(_c("borderStrong"))
    c.setLineWidth(0.75)
    c.line(MARGIN, H - MARGIN - 9, W - MARGIN, H - MARGIN - 9)

    # centred title block
    cx, y = W / 2, H - 3.05 * inch
    c.setFillColor(_c("malachite"))
    c.setFont(f["text-medium"], 11)
    c.drawCentredString(cx, y, spec.get("kicker", "Research"))
    y -= 0.62 * inch
    for size in (40, 36, 32, 30):  # largest Spectral size that sets the title in three lines or fewer
        lines = _wrap_pdf(spec["title"], f["editorial"], size, W - 2 * MARGIN - 0.6 * inch)
        if len(lines) <= 3:
            break
    lead = round(size * 1.15)
    c.setFillColor(_c("graphite"))
    c.setFont(f["editorial"], size)
    for line in lines:
        c.drawCentredString(cx, y, line)
        y -= lead
    y -= 0.12 * inch
    c.setFillColor(_c("slate"))
    c.setFont(f["text"], 12.5)
    for line in _wrap_pdf(spec.get("standfirst", ""), f["text"], 12.5, 4.6 * inch):
        c.drawCentredString(cx, y, line)
        y -= 18
    y -= 0.3 * inch

    # sheet rule with registration tick
    c.setStrokeColor(_c("borderStrong"))
    c.setLineWidth(0.75)
    c.line(MARGIN, y, W - MARGIN, y)
    c.setStrokeColor(_c("graphite"))
    c.line(cx, y, cx, y + 7)

    # definition grid, anchored to the foot of the page
    facts = spec.get("facts", [])
    gy = MARGIN + 0.55 * inch + 22 * len(facts)
    c.setStrokeColor(_c("border"))
    c.setLineWidth(0.5)
    for i, (k, v) in enumerate(facts):
        row_y = gy - 22 * i
        c.line(MARGIN, row_y + 15, W - MARGIN, row_y + 15)
        c.setFillColor(_c("slate"))
        c.setFont(f["text-medium"], 9)
        c.drawString(MARGIN, row_y, k)
        c.setFillColor(_c("graphite"))
        c.setFont(f["text"], 9.5)
        c.drawString(MARGIN + 1.5 * inch, row_y, v)
    if facts:
        c.line(MARGIN, gy - 22 * len(facts) + 15, W - MARGIN, gy - 22 * len(facts) + 15)

    # notice
    c.setFillColor(_c("faint"))
    c.setFont(f["text"], 8.5)
    c.drawString(MARGIN, MARGIN - 4, spec.get("notice", ""))
    c.showPage()
    c.save()


def _social_font(family: str, weight: int, px: int) -> ImageFont.FreeTypeFont:
    try:
        font = ImageFont.truetype(str(BRAND_FONTS / f"{family}-Variable.woff2"), px)
        font.set_variation_by_axes([weight])
    except (OSError, ValueError, NotImplementedError) as error:
        raise SystemExit(f"Cannot render {family} {weight}. Use Pillow with WOFF2 and variable font support: {error}") from error
    return font


def _wrap_px(draw: ImageDraw.ImageDraw, text: str, font, width: int) -> list[str]:
    lines, cur = [], ""
    for word in text.split():
        trial = f"{cur} {word}".strip()
        if draw.textlength(trial, font=font) <= width or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    return lines


def social_image(spec: dict, out: Path) -> None:
    w, h = 1200, 630
    img = Image.new("RGB", (w, h), rgb("plaster"))
    d = ImageDraw.Draw(img)
    border, strong, ink = rgb("border"), rgb("borderStrong"), rgb("graphite")
    d.rectangle([40, 40, w - 41, h - 41], outline=border, width=1)

    mast = _social_font("Switzer", 500, 22)
    d.text((72, 66), "Stratellar", font=mast, fill=ink)
    d.line([(72, 104), (w - 72, 104)], fill=strong, width=1)

    kicker = _social_font("Switzer", 500, 24)
    kw = d.textlength(spec.get("kicker", "Research"), font=kicker)
    d.text(((w - kw) / 2, 150), spec.get("kicker", "Research"), font=kicker, fill=rgb("malachite"))

    # largest Boska size that fits the title in at most three lines
    maxw, title = w - 240, spec["title"]
    for max_lines in (2, 3):  # prefer two lines; accept three at a smaller size
        for px in (64, 58, 54, 50, 46):
            tf = _social_font("Boska", 600, px)
            lines = _wrap_px(d, title, tf, maxw)
            if len(lines) <= max_lines:
                break
        else:
            continue
        break
    lead = int(px * 1.16)
    y = 200 + (3 - len(lines)) * 30
    for line in lines:
        lw = d.textlength(line, font=tf)
        d.text(((w - lw) / 2, y), line, font=tf, fill=ink)
        y += lead
    rule_y = max(y + 36, 470)
    d.line([(72, rule_y), (w - 72, rule_y)], fill=strong, width=1)
    d.line([(w // 2, rule_y - 9), (w // 2, rule_y)], fill=ink, width=1)

    foot = _social_font("Switzer", 400, 20)
    d.text((72, rule_y + 26), spec.get("notice", ""), font=foot, fill=rgb("slate"))
    d.rectangle([40, 40, w - 41, h - 41], outline=border, width=1)
    img.save(out, optimize=True, dpi=(144, 144))


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(description="Render a Stratellar report cover or social image.")
    parser.add_argument("spec", type=Path)
    parser.add_argument("outdir", type=Path)
    parser.add_argument("--format", choices=("report", "social", "both"), default="both")
    args = parser.parse_args(argv[1:])
    spec = json.loads(args.spec.read_text(encoding="utf-8"))
    for name in ("graphite", "slate", "faint", "malachite"):
        assert contrast(hex_(name), hex_("plaster")) >= 4.5, f"{name} fails AA on plaster"
    if args.format in ("social", "both"):
        fetch = subprocess.run(["node", str(ROOT / "scripts/fetch-brand-fonts.mjs")])
        if fetch.returncode:
            return fetch.returncode

    args.outdir.mkdir(parents=True, exist_ok=True)
    slug = spec.get("slug", "publication")
    if args.format in ("report", "both"):
        path = args.outdir / f"{slug}-cover.pdf"
        report_cover(spec, path)
        print(f"wrote {path}")
    if args.format in ("social", "both"):
        path = args.outdir / f"{slug}-social.png"
        social_image(spec, path)
        print(f"wrote {path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
