"""Prepare local founder-review artwork from the approved Throw footage."""
import argparse
from pathlib import Path
import re
import subprocess
import xml.etree.ElementTree as ET

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageOps

# Source paths are set by the command-line entry point.


def frame(at):
    from io import BytesIO

    png = subprocess.check_output(
        [STILL_FFMPEG, "-loglevel", "error", "-ss", at, "-i", FILM,
         "-frames:v", "1", "-c:v", "png", "-f", "image2pipe", "pipe:1"]
    )
    return Image.open(BytesIO(png)).convert("RGB")


def beds():
    # Source registration from Film.tsx, inset a few pixels to avoid sampling the adjoining slate.
    by_bed = [(690, 327, 940, 450), (690, 512, 921, 575), (690, 630, 907, 759),
              (1001, 204, 1230, 335), (987, 393, 1230, 455), (976, 512, 1230, 640)]
    paths = list(ET.parse(MARK).iter("{http://www.w3.org/2000/svg}path"))
    assert len(paths) == len(by_bed) == 6
    for path, crop in zip(paths, by_bed):
        polygon = []
        for command, values in re.findall(r"([MHLVZ])([^MHLVZ]*)", path.attrib["d"]):
            coordinates = list(map(float, values.split()))
            if command in "ML":
                x, y = coordinates
            elif command == "H":
                x, = coordinates
            elif command == "V":
                y, = coordinates
            else:
                continue
            polygon.append((x, y))
        assert len(polygon) == 4
        yield polygon, crop, path.attrib["fill"] == "#7fb8a5"


def textured_mark(stone, width):
    # Supersample the six canonical paths. The paths are transformed together by one uniform scale.
    pad = 24
    scale = width * 3 / 60
    size = (int(60 * scale) + pad * 2, int(63 * scale) + pad * 2)
    silhouette = Image.new("L", size)
    surface = Image.new("RGB", size)
    for polygon, crop, is_green in beds():
        shape = [(pad + round(x * scale), pad + round(y * scale)) for x, y in polygon]
        mask = Image.new("L", size)
        ImageDraw.Draw(mask).polygon(shape, fill=255)
        bounds = mask.getbbox()
        texture = ImageOps.fit(stone.crop(crop), (bounds[2] - bounds[0], bounds[3] - bounds[1]))
        texture = ImageEnhance.Color(texture).enhance(.84 if is_green else .60)
        texture = ImageEnhance.Brightness(texture).enhance(.89 if is_green else .63)
        surface.paste(texture, bounds, mask.crop(bounds))
        silhouette = ImageChops.lighter(silhouette, mask)
    # The recess is cast onto the surrounding slate and the highlight is clipped to the beds.
    render = Image.new("RGBA", size)
    shadow = ImageChops.offset(silhouette, -2, 8).filter(ImageFilter.GaussianBlur(5))
    render.paste((4, 12, 10, 235), (0, 0, *size), shadow)
    stone_rgba = surface.convert("RGBA")
    stone_rgba.putalpha(silhouette)
    render = Image.alpha_composite(render, stone_rgba)
    top_lip = ImageChops.subtract(silhouette, ImageChops.offset(silhouette, -2, 4)).point(lambda v: int(v * .19))
    highlight = Image.new("RGBA", size, (211, 198, 155, 0))
    highlight.putalpha(top_lip)
    render = Image.alpha_composite(render, highlight)
    return render.resize(tuple(round(n / 3) for n in size), Image.Resampling.LANCZOS)


def save_pair(key, wide, x):
    wide.save(OUTPUT / f"{key}-wide.webp", quality=84, method=6)
    portrait = wide.crop((x, 0, x + 960, 1080)).resize((800, 900), Image.Resampling.LANCZOS)
    portrait.save(OUTPUT / f"{key}-portrait.webp", quality=83, method=6)


def stills():
    OUTPUT.mkdir(exist_ok=True, parents=True)
    fault, seam, hall = frame("10.08"), frame("01.44"), frame("15.84")
    save_pair("fault", fault, 580)
    inlay = fault.convert("RGBA")
    inlay.alpha_composite(textured_mark(hall, 181), (1277, 519))
    save_pair("inlay", inlay.convert("RGB"), 580)
    save_pair("seam", seam, 302)
    save_pair("hall", hall, 479)


def motion():
    import cv2
    from imageio_ffmpeg import get_ffmpeg_exe
    import numpy as np

    ffmpeg = get_ffmpeg_exe()

    # The clean M2 shot is offset 15 frames from the master. Use its original forward footage.
    # Film 09.60–12.00 = clean plate 00.60–03.00. The film's on-screen captions are added later.
    width, height = 960, 540
    raw = subprocess.check_output(
        [ffmpeg, "-loglevel", "error", "-ss", "0.60", "-i", FAULT_CLIP,
         "-frames:v", "60", "-vf", f"scale={width}:{height}", "-f", "rawvideo",
         "-pix_fmt", "rgb24", "pipe:1"]
    )
    shots = np.frombuffer(raw, dtype=np.uint8).reshape(-1, height, width, 3)
    assert len(shots) == 60
    overlap = 12
    master = np.asarray(frame("10.08").resize((width, height), Image.Resampling.LANCZOS))

    # Register the plates to the hero's 10.08 frame. Stable fault edges make the motion read as drifting
    # light and dust. Registration resamples the geological background only.
    def gray(rgb):
        return cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255

    target = gray(master)
    mask = np.zeros((height, width), dtype=np.uint8)
    mask[25:-25, 120:-120] = 255
    frames = []
    transforms = []
    for shot in shots:
        initial = np.eye(2, 3, dtype=np.float32)
        score, matrix = cv2.findTransformECC(
            target, gray(shot), initial, cv2.MOTION_AFFINE,
            (cv2.TERM_CRITERIA_COUNT | cv2.TERM_CRITERIA_EPS, 80, 1e-5), mask, 5,
        )
        transforms.append((score, matrix.copy()))
        stays = cv2.warpAffine(shot, matrix, (width, height), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP,
                               borderMode=cv2.BORDER_REFLECT_101)
        frames.append(stays.astype(np.float32))
    print("ECC range", round(min(item[0] for item in transforms), 3),
          round(max(item[0] for item in transforms), 3))
    # Anchor colors to the approved master without changing the poster. A low-frequency source correction keeps
    # the original light and dust motion subtle and prevents a color flash at the poster-to-video transition.
    reference = frames[overlap]
    correction = cv2.GaussianBlur(master.astype(np.float32) - reference, (0, 0), 9)
    output = frames[overlap:-overlap]
    for i in range(overlap):
        t = (i + 1) / overlap
        blend = t * t * (3 - 2 * t)
        output.append(frames[-overlap + i] * (1 - blend) + frames[i] * blend)
    encoded_frames = [Image.fromarray(np.uint8(np.clip(item + correction, 0, 255))) for item in output]

    configs = {"wide": ((0, 0, width, height), (960, 540)),
               "portrait": ((290, 0, 770, 540), (640, 720))}
    for kind, (crop, output_size) in configs.items():
        w, h = output_size
        subprocess.run(
            [ffmpeg, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
             "-s", f"{w}x{h}", "-r", "25", "-i", "pipe:0", "-an", "-vf",
             "scale=out_color_matrix=bt709", "-colorspace", "bt709", "-color_primaries", "bt709",
             "-color_trc", "bt709", "-c:v", "libx264", "-preset", "slow", "-crf", "27",
             "-pix_fmt", "yuv420p", "-movflags", "+faststart",
             OUTPUT / f"drift-{kind}.mp4"],
            input=b"".join(img.crop(crop).resize(output_size, Image.Resampling.LANCZOS).tobytes()
                                   for img in encoded_frames), check=True,
        )
    print(f"Loop duration {len(output) / 25:.2f}s; poster remains the 10.08 master frame.")
    print("Frame-transition mean RGB difference, wrap / adjacent:",
          round(float(np.mean(np.abs(output[-1] - output[0]))), 2),
          round(float(np.mean(np.abs(output[1] - output[0]))), 2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--studio", type=Path, required=True, help="Path to the verified Film 002 studio directory")
    parser.add_argument("--output", type=Path, required=True, help="Output directory outside the archived assets")
    parser.add_argument("--ffmpeg", default="ffmpeg", help="FFmpeg executable used to extract still frames")
    parser.add_argument("--motion", action="store_true", help="Also derive the wide and portrait loops")
    args = parser.parse_args()
    FILM = args.studio / "out/stratellar-film-002-throw-final-16x9.mp4"
    FAULT_CLIP = args.studio / "public/clips/M2-fault.mp4"
    MARK = Path(__file__).resolve().parents[2] / "logo/stratellar-mark-reversed.svg"
    OUTPUT = args.output.resolve()
    STILL_FFMPEG = args.ffmpeg
    stills()
    if args.motion:
        motion()
