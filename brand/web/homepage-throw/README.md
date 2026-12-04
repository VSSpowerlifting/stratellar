# Homepage hero from Film 002, *Throw*

The homepage uses the malachite seam at 00:01.44 from Film 002. The founder selected this composition on 3 December 2026. The [wide](../../../public/home/seam-wide.webp) and [portrait](../../../public/home/seam-portrait.webp) stills frame the rotating Boska headline. The page credits Stratellar Studio and identifies the image as illustrative CGI.

The earlier Stone in the Hall homepage used frame 396 and a moving seam beneath the opening. This archive preserves the five film treatments and their reconstruction materials.

## Alternatives and source times

Times are elapsed in the final 25 fps master. Stills use exact frames (zero-indexed). The motion interval ends before 00:12.00.

| Option | Time and frame | Responsive exports and treatment | Browser captures |
| --- | --- | --- | --- |
| 01 · Original B | 00:10.08, frame 252 | [Wide](media/fault-wide.webp), [portrait](media/fault-portrait.webp). The displaced beds and central fault, with a malachite scrim behind the desktop text. | [Desktop](captures/01-fault-desktop.jpg), [mobile](captures/01-fault-mobile-masthead.jpg) |
| 02 · B with Marker Bed | 00:10.08 and 00:15.84, frames 252 and 396 | [Wide](media/inlay-wide.webp), [portrait](media/inlay-portrait.webp). Six corresponding regions of travertine and malachite from the stone emblem, clipped to the official [Marker Bed paths](../../logo/stratellar-mark-reversed.svg). The six paths share one uniform scale. A slight recess shadow and edge light place the mark in the slate. | [Desktop](captures/02-inlay-desktop.jpg), [mobile](captures/02-inlay-mobile-masthead.jpg) |
| 03 · Malachite seam | 00:01.44, frame 36 | [Wide](media/seam-wide.webp), [portrait](media/seam-portrait.webp). The horizontal seam from the opening shot, with a portrait crop centered on the green mineral band. | [Desktop](captures/03-seam-desktop.jpg), [mobile](captures/03-seam-mobile-masthead.jpg) |
| 04 · Stone in the Hall | 00:15.84, frame 396 | [Wide](media/hall-wide.webp), [portrait](media/hall-portrait.webp). The complete physical emblem with reflected light on the hall floor, before the vector transition. | [Desktop](captures/04-hall-desktop.jpg), [mobile](captures/04-hall-mobile-masthead.jpg) |
| 05 · Fault in motion | 00:09.60–00:12.00, frames 240–299 | [Wide](media/drift-wide.mp4), [portrait](media/drift-portrait.mp4). The clean fault plate uses clip frames 15–74. Stabilization registers the fault to 00:10.08. A 12-frame overlap yields a 48-frame, 1.92-second silent loop. | [Desktop](captures/05-drift-desktop.jpg), [mobile](captures/05-drift-mobile-masthead.jpg), [desktop fallback](captures/05-drift-fallback-desktop.jpg), [mobile fallback](captures/05-drift-fallback-mobile-masthead.jpg) |

Captures come from the review build in Chrome at 1440 × 900 and 390 × 844, with the mobile frame extended through the service links. Wide posters are 1920 × 1080. Portrait posters are 800 × 900.

## Provenance

- **Creator** · Stratellar Studio. Film 002 was finished and creatively approved on 1 December 2026. Higgsfield supplied the illustrative CGI and sound effects. The edit, typography and sound design were assembled in Remotion. The Marker Bed SVG is official Stratellar brand artwork.
- **Master** · `stratellar-studio/film-002/out/stratellar-film-002-throw-final-16x9.mp4` in the studio source archive. Approved 1920 × 1080, 25 fps, 22.4 seconds, H.264 + AAC. The earlier master without `-final` is superseded.
- **Clean motion plate** · `public/clips/M2-fault.mp4` in the studio directory, byte-identical to `gen/clips/M2-fault.mp4`. Higgsfield MAGI 2, job `04673b32-7d54-49bd-8598-991bfe3e125f`. The film’s fault shot begins on master frame 240 with a 15-frame source trim. The clean plate preserves the footage under the film captions.
- **Original frames** · [00:10.08](source-frames/B-10.08.png), [00:01.44](source-frames/seam-01.44.png), and [00:15.84](source-frames/hall-15.84.png) are lossless frame extracts. [Source checksums](SOURCE_FILES.sha256) identify the studio originals. The studio’s `ASSETS.md`, `RELEASE_HANDOFF.md` and `src/timing.ts` document the full production.
- **Disclosure** · The film and these frame treatments are illustrative CGI. They depict a fictional rock specimen and hall.

## Reconstruction and rollback

[derive-media.py](derive-media.py) contains the cropping, grade, mask, frame registration and loop encode. To regenerate in a separate output directory, use Python with Pillow, NumPy, OpenCV and imageio-ffmpeg, and FFmpeg for still extraction.

```sh
python3 brand/web/homepage-throw/derive-media.py \
  --studio /path/to/stratellar-studio/film-002 --output /path/to/reconstruction --motion
```

[review-runtime.patch](review-runtime.patch) stores the original five-way Next.js preview implementation. In a disposable checkout of `43690d3727eedf1c4c331f5877d6229b20f6c5c6`, apply it with `git apply --unidiff-zero /path/to/review-runtime.patch`, copy the archived `media/` files to `public/home/hero-review/`, and start Next.js with `STRATELLAR_HERO_REVIEW=1`. The query values are `fault`, `inlay`, `seam`, `hall` and `drift`. Option 05 paints the 00:10.08 WebP before requesting the appropriate 131 KB wide or 122 KB portrait video. It starts after page load and uses the poster for reduced motion, Data Saver, pause, or unavailable video. The December 2 release used the Option 04 still.

The full-height Stone in the Hall implementation comes from commit `033071da`. The independently framed Mockup C treatment is retained at `0f9e64c4`, and its [00:01.44 seam still](../../../public/home/seam-wide.webp) remains available. The archived [ground component](../../../components/home/home-ground.tsx) retains the earlier Settle treatment. The previous desktop and portrait JPEG posters and the 720p, 1080p and portrait loops remain at their original [public paths](../../../public/home/).
