"""Crop the carousel photographs from verified originals.

Usage: python3 prepare_photos.py [--cache DIR]

Originals are cached outside the repository (default ~/.cache/stratellar-launch-carousel)
and are never committed. Each one must match the SHA-256 in photos.json before it is used.
Only the crops in ../photography/ belong to the deliverable.
"""

import argparse
import hashlib
import json
import pathlib
import urllib.request

from PIL import Image

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / "photography"
UA = "stratellar-launch-carousel/1.0 (brand asset build; contact via stratellar.com)"


def sha256(path: pathlib.Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def fetch(spec: dict, cache: pathlib.Path) -> pathlib.Path:
    path = cache / spec["file"]
    if not path.exists():
        req = urllib.request.Request(spec["url"], headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=120) as r:
            path.write_bytes(r.read())
    digest = sha256(path)
    if digest != spec["sha256"]:
        raise SystemExit(f"{path.name}: SHA-256 {digest} does not match the manifest; refusing to use it")
    return path


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache", default=str(pathlib.Path.home() / ".cache" / "stratellar-launch-carousel"))
    args = ap.parse_args()
    cache = pathlib.Path(args.cache)
    cache.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)

    manifest = json.loads((HERE / "photos.json").read_text())
    sources = {key: fetch(spec, cache) for key, spec in manifest["originals"].items()}
    for crop in manifest["crops"]:
        im = Image.open(sources[crop["from"]]).convert("RGB")
        part = im.crop(tuple(crop["box"]))
        w = crop["width"]
        h = round(part.height * w / part.width)
        if (w, h) != part.size:
            part = part.resize((w, h), Image.LANCZOS)
        part.save(OUT / crop["out"], "JPEG", quality=90, optimize=True, progressive=True)
        print(f"{crop['out']}: box {crop['box']} -> {w}x{h}")


if __name__ == "__main__":
    main()
