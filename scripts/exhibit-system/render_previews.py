#!/usr/bin/env python3
"""Render gallery preview PNGs from exhibit-gallery.pptx.

    npm run exhibits:previews

Converts the gallery deck to PDF with headless LibreOffice, rasterises each
page with pdftoppm at 108 dpi (1440 x 810 px for a 13.333 x 7.5 in slide) and
writes gallery/previews/<pattern-id>.png, using element-manifest.json to map
each slide to its pattern. The cover slide is skipped.

Previews are LibreOffice renders. PowerPoint can differ in font metrics,
label placement and bubble scaling, so a preview is a review aid, not proof of
how the PPTX looks in PowerPoint.

Archivo and Spectral must be visible to LibreOffice for faithful previews. The
fonts are not committed. Either install them, point FONTCONFIG_FILE at a
config that includes their directories, or set EXHIBITS_FONT_DIRS to one or
more directories of licensed .ttf/.otf files (separated like PATH); those
files are copied into the temporary LibreOffice profile for this run only and
are removed with it. Without any of these the script still runs and warns.
"""
from __future__ import annotations

import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from tools import find_tool

REPO = Path(__file__).resolve().parents[2]
SYSTEM = REPO / "docs" / "design" / "presentations" / "exhibit-system"
GALLERY = SYSTEM / "exhibit-gallery.pptx"
MANIFEST = SYSTEM / "element-manifest.json"
PREVIEWS = SYSTEM / "gallery" / "previews"
DPI = "108"
FONT_SUFFIXES = {".ttf", ".otf"}


def slide_patterns() -> list[tuple[int, str]]:
    manifest = json.loads(MANIFEST.read_text())
    rel = str(GALLERY.relative_to(REPO))
    deck = next((d for d in manifest["decks"] if d["file"] == rel), None)
    if deck is None:
        sys.exit(f"render_previews: {rel} not in element-manifest.json; run npm run exhibits:build first")
    if deck.get("sha256") != hashlib.sha256(GALLERY.read_bytes()).hexdigest():
        sys.exit("render_previews: deck hash differs from manifest; run npm run exhibits:build first")
    return [(s["slide"], s["pattern"]) for s in deck["slides"] if s["pattern"] != "cover"]


def stage_fonts(profile: Path) -> int:
    """Copy fonts named by EXHIBITS_FONT_DIRS into the throwaway LibreOffice profile."""
    dirs = [Path(d).expanduser() for d in os.environ.get("EXHIBITS_FONT_DIRS", "").split(os.pathsep) if d]
    staged = 0
    for directory in dirs:
        if not directory.is_dir():
            print(f"render_previews: EXHIBITS_FONT_DIRS entry {directory} is not a directory; skipped", file=sys.stderr)
            continue
        target = profile / "user" / "fonts"
        target.mkdir(parents=True, exist_ok=True)
        for font in sorted(directory.iterdir()):
            if font.suffix.lower() in FONT_SUFFIXES:
                shutil.copyfile(font, target / font.name)
                staged += 1
    return staged


def main() -> int:
    soffice, pdftoppm = find_tool("soffice"), find_tool("pdftoppm")
    if not soffice or not pdftoppm:
        print("render_previews: soffice and pdftoppm are required (see tools.py for install and SOFFICE/PDFTOPPM overrides); previews not rendered", file=sys.stderr)
        return 1
    if not os.environ.get("FONTCONFIG_FILE") and not os.environ.get("EXHIBITS_FONT_DIRS"):
        print("render_previews: neither EXHIBITS_FONT_DIRS nor FONTCONFIG_FILE is set; Archivo and Spectral may fall back to other faces", file=sys.stderr)
    slides = slide_patterns()
    PREVIEWS.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        t = Path(tmp)
        if os.environ.get("EXHIBITS_FONT_DIRS") and not stage_fonts(t / "profile"):
            print("render_previews: EXHIBITS_FONT_DIRS held no .ttf or .otf files", file=sys.stderr)
        prof = f"-env:UserInstallation=file://{t / 'profile'}"
        subprocess.run(
            [soffice, "--headless", prof, "--convert-to", "pdf", "--outdir", str(t), str(GALLERY)],
            check=True, capture_output=True, timeout=600,
        )
        pdf = t / (GALLERY.stem + ".pdf")
        subprocess.run([pdftoppm, "-r", DPI, "-png", str(pdf), str(t / "page")], check=True, timeout=600)
        pages = sorted(t.glob("page-*.png"))
        by_number = {int(p.stem.split("-")[-1]): p for p in pages}
        expected = {f"{pid}.png" for _, pid in slides}
        for stale in PREVIEWS.glob("*.png"):
            if stale.name not in expected:
                stale.unlink()
        missing = []
        for slide, pid in slides:
            src = by_number.get(slide)
            if src is None:
                missing.append(pid)
                continue
            shutil.copyfile(src, PREVIEWS / f"{pid}.png")
    if missing:
        print(f"render_previews: no page rendered for {', '.join(missing)}", file=sys.stderr)
        return 1
    print(f"previews: {len(slides)} PNGs -> {PREVIEWS.relative_to(REPO)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
