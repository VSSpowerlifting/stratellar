#!/usr/bin/env python3
"""Derive the FI003 public-release candidate from the review render.

Adapted from docs/research/fi002-bhp-copper/release/make_release_candidate.py. The review
render (research/fi003/presentation/render/) stays untouched as the review archive; this
script works on an in-memory copy and proves its changes before it writes anything:

* removes the draft badge from every content slide and the review notice from the cover;
* removes the registration tick on each content slide's subtitle rule (frame:rule-tick);
* replaces one renderer-fixed ISO date label on slide 12 ("Current state, as of 2026-09-30")
  with the house date form ("Current state at 30 September 2026"); the pair is enumerated,
  asserted to occur exactly once on that slide, and applied identically in the XML and PDF checks;
* removes the renderer's internal labels from the speaker notes (pattern, classification,
  draft line, authorization line and QC-record path) and keeps every evidence title, URL
  and locator;
* maps the master's legacy bullet typeface to Archivo;
* marks each slide's visible title as its title placeholder, so PowerPoint and PDF readers
  see a title on every slide (text, position and style are unchanged; alignment stays left);
* sets the document properties: title, author Benjamin Yang, company Stratellar LLC.

Every other package part and XML byte must equal the review copy. It then exports a tagged
PDF with LibreOffice using Archivo and Spectral, sets the PDF title, author and /Lang, audits
the PDF text against an export of the review copy (identical apart from the removed badge,
notice and the one enumerated date label), checks fonts and the tag tree, renders each slide and builds the contact sheet.

The render manifest is not changed: it stays pending-human-review / not-granted. Removing
the badge is a human-gated release step, and this script only prepares the candidate.

Run from the repository root:
    uv run --with pymupdf --with pillow --with pikepdf --with fonttools python \
        research/fi003/presentation/make_release_candidate.py [--replace]
"""
from __future__ import annotations

import hashlib
import io
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from html import escape, unescape
from pathlib import Path
from zipfile import ZipFile

import fitz
import pikepdf
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "scripts"))
from reissue_archivo_decks import XML_FONT, FORBIDDEN_FONT, contact_sheet  # noqa: E402

HERE = ROOT / "research/fi003/presentation"
SRC_PPTX = HERE / "render/FI003_presentation_review_v6_composed.pptx"
SRC_MANIFEST = HERE / "render/FI003_presentation_review_v6_composed.manifest.json"
QC = HERE / "qc"
PUBLIC_PPTX = ROOT / "public/research/fi003/presentation.pptx"
PUBLIC_PDF = ROOT / "public/research/fi003/presentation.pdf"
SHEET = QC / "contact-sheet.png"
RENDERS = QC / "slides"
RC_MANIFEST = QC / "release-candidate.json"
SLIDES = 17

TITLE = "MP Materials' 10X Financing: Cash, Covenants, and Construction Risk"
AUTHOR = "Benjamin Yang"
COMPANY = "Stratellar LLC"
SUBJECT = "FI003 · Strategy & Finance"
DATE = "2026-12-01T00:00:00Z"
LANG = "en"

DRAFT = "DRAFT · REVIEW GATES PENDING"
REMOVED_SHAPES = {"frame:draft-badge", "frame:cover-notice", "frame:rule-tick"}
COVER_REMOVED = ["frame:cover-notice"]
CONTENT_REMOVED = ["frame:draft-badge", "frame:rule-tick"]
# One renderer-fixed text run replaced with the house date form. (slide part, old run, new run)
TEXT_FIXES = [("ppt/slides/slide12.xml", "Current state, as of 2026-09-30", "Current state at 30 September 2026")]
NOTE_LABELS = [
    re.compile(r"^Pattern: [a-z-]+\. "),
    re.compile(r"Classification: research\. "),
    re.compile(re.escape(DRAFT + ". ")),
    re.compile(re.escape("Publication authorization is not granted by this tool. ")),
    re.compile(r" ?QC record named: \S+ \(its contents are not verified by the exhibit tools\)\.$"),
    re.compile(r" QC record: \S+\.$"),
]
LEFTOVER = re.compile(r"DRAFT|REVIEW GATES|Review gates|Classification:|Pattern:|authorization|QC record|qc-record")
# Extra blocked terms (for example private reviewer names) come from a private file named by
# FI003_PRIVATE_TERMS, one term per line, so that no private name is written into this public script.
_PRIVATE = [l.strip() for l in (open(os.environ["FI003_PRIVATE_TERMS"]).read().splitlines()
            if os.environ.get("FI003_PRIVATE_TERMS") else []) if l.strip()]
INTERNAL = re.compile(r"(?i:\bdraft\b|review gates|smpt|qc-record" + "".join("|" + re.escape(w) for w in _PRIVATE)
                      + r")|\bHOLD\b|\bPASS\b")
SP = re.compile(rb"<p:sp>(?:(?!<p:sp>).)*?</p:sp>", re.S)
SHAPE_NAME = re.compile(rb'<p:cNvPr id="\d+" name="([^"]*)"')
TITLE_SHAPES = {b"frame:title", b"frame:cover-title"}
EMPTY_NVPR = b"<p:nvPr></p:nvPr>"
SELF_NVPR = b"<p:nvPr/>"  # python-pptx (lxml) serialises the empty element this way
TITLE_NVPR = b'<p:nvPr><p:ph type="title"/></p:nvPr>'
PPR = b'<a:pPr indent="0" marL="0">'
PPR_LEFT = b'<a:pPr algn="l" indent="0" marL="0">'


def sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def texts(xml: bytes) -> list[str]:
    return [unescape(t.decode()) for t in re.findall(rb"<a:t>([^<]*)</a:t>", xml)]


def strip_shapes(xml: bytes) -> tuple[bytes, list[str]]:
    removed: list[str] = []

    def drop(m: re.Match) -> bytes:
        name = SHAPE_NAME.search(m.group(0))
        if name and name.group(1).decode() in REMOVED_SHAPES:
            removed.append(name.group(1).decode())
            return b""
        return m.group(0)

    return SP.sub(drop, xml), removed


def mark_title(xml: bytes) -> tuple[bytes, str]:
    """Make the slide's visible title shape its title placeholder. The master title style centres
    text, so the paragraph's alignment is set to left explicitly to keep the rendered layout."""
    found: list[str] = []

    def tag(m: re.Match) -> bytes:
        sp = m.group(0)
        name = SHAPE_NAME.search(sp)
        if not name or name.group(1) not in TITLE_SHAPES:
            return sp
        sp = sp.replace(SELF_NVPR, EMPTY_NVPR)
        if sp.count(EMPTY_NVPR) != 1 or b"<a:pPr " not in sp:
            raise RuntimeError("Title shape has an unexpected structure")
        # The composed cover adds a left-aligned subtitle paragraph to the title shape.
        if sp.count(PPR) + sp.count(b'<a:pPr algn="l">') != sp.count(b"<a:pPr "):
            raise RuntimeError("Title paragraph properties differ from the expected form")
        found.append(" ".join(texts(sp)))
        return sp.replace(EMPTY_NVPR, TITLE_NVPR, 1).replace(PPR, PPR_LEFT)

    out = SP.sub(tag, xml)
    if len(found) != 1 or not found[0].strip():
        raise RuntimeError(f"Expected one non-empty title shape, found {found}")
    return out, found[0]


def strip_notes(xml: bytes) -> tuple[bytes, int]:
    raw = re.findall(rb"<a:t>([^<]*)</a:t>", xml)[0]
    cleaned = raw.decode()
    hits = 0
    for label in NOTE_LABELS:
        cleaned, n = label.subn("", cleaned)
        hits += n
    if cleaned.startswith("Cover."):
        cleaned = "Cover."
    if LEFTOVER.search(cleaned):
        raise RuntimeError("Internal label left in notes: " + cleaned[:200])
    return xml.replace(b"<a:t>" + raw + b"</a:t>", b"<a:t>" + cleaned.encode() + b"</a:t>", 1), hits


def core_xml(data: bytes) -> bytes:
    s = data.decode()
    for tag, value in (("dc:title", TITLE), ("dc:subject", SUBJECT), ("dc:creator", AUTHOR),
                       ("cp:lastModifiedBy", AUTHOR)):
        s, n = re.subn(rf"<{tag}>[^<]*</{tag}>", lambda _m, t=tag, v=value: f"<{t}>{escape(v, quote=False)}</{t}>", s)
        if n != 1:
            raise RuntimeError(f"core.xml: {tag} not found once")
    for tag in ("dcterms:created", "dcterms:modified"):
        s, n = re.subn(rf'(<{tag} xsi:type="dcterms:W3CDTF">)[^<]*(</{tag}>)', rf"\g<1>{DATE}\g<2>", s)
        if n != 1:
            raise RuntimeError(f"core.xml: {tag} not found once")
    return s.encode()


def app_xml(data: bytes, titles: list[str]) -> bytes:
    s = data.decode()
    s, n = re.subn(r"<Company>[^<]*</Company>", f"<Company>{COMPANY}</Company>", s)
    if n != 1:
        raise RuntimeError("app.xml: Company not found once")
    for i, t in enumerate(titles, 1):
        s, n = re.subn(rf"<vt:lpstr>Slide {i}</vt:lpstr>", lambda _m, v=t: f"<vt:lpstr>{escape(v, quote=False)}</vt:lpstr>", s)
        if n != 1:
            raise RuntimeError(f"app.xml: Slide {i} entry not found once")
    return s.encode()


def build_pptx(original: bytes) -> tuple[bytes, dict]:
    output = io.BytesIO()
    log = {"shapes_removed": {}, "note_labels_removed": 0, "font_replacements": {}, "titles": {}}
    titles: list[str] = []
    with ZipFile(io.BytesIO(original)) as zi:
        order = sorted((n for n in zi.namelist() if re.fullmatch(r"ppt/slides/slide\d+\.xml", n)),
                       key=lambda n: int(re.search(r"\d+", n).group()))
        for name in order:
            _, t = mark_title(zi.read(name))
            titles.append(t)
        with ZipFile(output, "w") as zo:
            for info in zi.infolist():
                data = zi.read(info.filename)
                name = info.filename
                if re.fullmatch(r"ppt/slides/slide\d+\.xml", name):
                    data, removed = strip_shapes(data)
                    expected = COVER_REMOVED if name == "ppt/slides/slide1.xml" else CONTENT_REMOVED
                    if sorted(removed) != sorted(expected):
                        raise RuntimeError(f"{name}: expected review shapes {expected}, removed {removed}")
                    log["shapes_removed"][name] = removed
                    data = apply_text_fixes(name, data, log)
                    data, t = mark_title(data)
                    log["titles"][name] = t
                elif re.fullmatch(r"ppt/notesSlides/notesSlide\d+\.xml", name):
                    data, hits = strip_notes(data)
                    log["note_labels_removed"] += hits
                elif name == "docProps/core.xml":
                    data = core_xml(data)
                elif name == "docProps/app.xml":
                    data = app_xml(data, titles)
                if name.startswith("ppt/") and name.endswith((".xml", ".rels")):
                    data, n = XML_FONT.subn(rb"\1Archivo\3", data)
                    if n:
                        log["font_replacements"][name] = n
                    if FORBIDDEN_FONT.search(data):
                        raise RuntimeError("Legacy typeface remains in " + name)
                zo.writestr(info, data)
    rc = output.getvalue()
    verify_diff(original, rc)
    return rc, log


def apply_text_fixes(name: str, data: bytes, log: dict | None = None) -> bytes:
    for part, old, new in TEXT_FIXES:
        if part != name:
            continue
        a, b = f"<a:t>{escape(old, quote=False)}</a:t>".encode(), f"<a:t>{escape(new, quote=False)}</a:t>".encode()
        if data.count(a) != 1:
            raise RuntimeError(f"{name}: expected the text run {old!r} exactly once")
        data = data.replace(a, b)
        if log is not None:
            log.setdefault("text_replacements", []).append({"part": name, "from": old, "to": new})
    return data


def fixed_texts(name: str, items: list[str]) -> list[str]:
    swap = {old: new for part, old, new in TEXT_FIXES if part == name}
    return [swap.get(t, t) for t in items]


def normalise(name: str, data: bytes) -> bytes:
    data = re.sub(rb'typeface="[^"]+"', b'typeface="FONT"', data)
    if re.fullmatch(r"ppt/slides/slide\d+\.xml", name):
        data = data.replace(SELF_NVPR, EMPTY_NVPR)
        data, _ = strip_shapes(data)
        for part, old, new in TEXT_FIXES:  # map the enumerated replacement back so both copies compare equal
            if part == name:
                data = data.replace(f"<a:t>{escape(new, quote=False)}</a:t>".encode(), f"<a:t>{escape(old, quote=False)}</a:t>".encode())
        data = data.replace(TITLE_NVPR, EMPTY_NVPR).replace(PPR_LEFT, PPR)
    if re.fullmatch(r"ppt/notesSlides/notesSlide\d+\.xml", name):
        data = re.sub(rb"(<a:t>)[^<]*(</a:t>)", rb"\1TEXT\2", data, count=1)
    return data


def verify_diff(before: bytes, after: bytes) -> None:
    with ZipFile(io.BytesIO(before)) as old, ZipFile(io.BytesIO(after)) as new:
        if old.namelist() != new.namelist():
            raise RuntimeError("Package part list changed")
        for name in old.namelist():
            a, b = old.read(name), new.read(name)
            if a == b:
                continue
            if name in ("docProps/core.xml", "docProps/app.xml"):
                continue  # rewritten by core_xml / app_xml, checked in audit_pptx
            if not name.endswith((".xml", ".rels")):
                raise RuntimeError("Binary part changed: " + name)
            if normalise(name, a) != normalise(name, b):
                raise RuntimeError("Unexpected XML change in " + name)
            if re.fullmatch(r"ppt/slides/slide\d+\.xml", name):
                kept = fixed_texts(name, [t for t in texts(a) if t != DRAFT])
                if texts(b) != kept:
                    raise RuntimeError(f"{name}: slide text changed beyond the removed badge, notice or enumerated date label")
            if re.fullmatch(r"ppt/notesSlides/notesSlide\d+\.xml", name):
                ta, tb = texts(a)[0], texts(b)[0]
                for url in re.findall(r"https?://\S+", ta):
                    if url not in tb:
                        raise RuntimeError(f"{name}: evidence URL lost: {url}")
        for name in new.namelist():
            if name.endswith(".xml") and re.search(rb"DRAFT|REVIEW GATES", new.read(name)):
                raise RuntimeError("Draft text remains in " + name)


def audit_pptx(rc: bytes) -> dict:
    with ZipFile(io.BytesIO(rc)) as z:
        core, app = z.read("docProps/core.xml").decode(), z.read("docProps/app.xml").decode()
        if f"<dc:creator>{AUTHOR}</dc:creator>" not in core or f"<Company>{COMPANY}</Company>" not in app:
            raise RuntimeError("Document properties not set")
        if escape(TITLE, quote=False) not in core and TITLE.replace("'", "&apos;") not in core:
            raise RuntimeError("Document title not set")
        slides = [n for n in z.namelist() if re.fullmatch(r"ppt/slides/slide\d+\.xml", n)]
        if len(slides) != SLIDES:
            raise RuntimeError("Unexpected slide count")
        titles = []
        for n in sorted(slides, key=lambda n: int(re.search(r"\d+", n).group())):
            x = z.read(n)
            if x.count(b'<p:ph type="title"/>') != 1:
                raise RuntimeError(f"{n}: no single title placeholder")
            titles.append(n)
        visible = []
        for n in z.namelist():
            if n.endswith(".xml") and n.startswith(("ppt/slides/", "ppt/notesSlides/", "docProps/")):
                for t in texts(z.read(n)) + [unescape(m) for m in re.findall(r">([^<>]+)<", z.read(n).decode())]:
                    if INTERNAL.search(t):
                        visible.append((n, t[:120]))
        if visible:
            raise RuntimeError(f"Internal or legacy-brand text in reader-facing parts: {visible[:5]}")
    return {"slides_with_title_placeholder": len(titles), "document_title": TITLE, "author": AUTHOR,
            "company": COMPANY}


def soffice() -> str:
    for c in ("soffice", "libreoffice", "/Applications/LibreOffice.app/Contents/MacOS/soffice"):
        p = shutil.which(c) or (c if Path(c).is_file() else None)
        if p:
            return p
    raise RuntimeError("LibreOffice not found")


FONT_FILES = [Path.home() / "Library/Fonts/smpt-archivo" / f
              for f in ("Archivo-Regular.ttf", "Archivo-Medium.ttf", "Archivo-SemiBold.ttf", "Archivo-Bold.ttf")]
FONT_FILES.append(Path.home() / "Library/Fonts/smpt-spectral/Spectral-Regular.ttf")


def export_pdf(pptx: Path, outdir: Path) -> Path:
    # LibreOffice on macOS does not see faces in a subfolder of ~/Library/Fonts; installing them
    # in the temporary profile's user/fonts folder registers them for this export only.
    with tempfile.TemporaryDirectory(prefix="stratellar-lo-") as tmp:
        t = Path(tmp)
        fonts = t / "profile/user/fonts"
        fonts.mkdir(parents=True)
        for face in FONT_FILES:
            if not face.is_file():
                raise RuntimeError(f"Font face missing: {face}")
            shutil.copy2(face, fonts / face.name)
        subprocess.run([soffice(), "-env:UserInstallation=" + (t / "profile").as_uri(), "--headless",
                        "--convert-to", 'pdf:impress_pdf_Export:{"UseTaggedPDF":{"type":"boolean","value":"true"}}',
                        "--outdir", str(t), str(pptx)], check=True, timeout=300, capture_output=True)
        pdf = t / (pptx.stem + ".pdf")
        if fitz.open(pdf).page_count != SLIDES:
            raise RuntimeError("Unexpected PDF page count")
        target = outdir / (pptx.stem + ".pdf")
        shutil.copy2(pdf, target)
    return target


def set_pdf_metadata(pdf: Path) -> None:
    with pikepdf.open(pdf, allow_overwriting_input=True) as doc:
        doc.Root.Lang = pikepdf.String(LANG)
        doc.docinfo["/Title"] = TITLE
        doc.docinfo["/Author"] = AUTHOR
        doc.docinfo["/Subject"] = SUBJECT
        with doc.open_metadata(set_pikepdf_as_editor=False) as meta:
            meta["dc:title"] = TITLE
            meta["dc:creator"] = [AUTHOR]
            meta["dc:description"] = SUBJECT
            meta["dc:language"] = [LANG]
        prefs = doc.Root.get("/ViewerPreferences") or pikepdf.Dictionary()
        prefs.DisplayDocTitle = True
        doc.Root.ViewerPreferences = prefs
        doc.save(pdf)


def pdffonts(pdf: Path) -> list[str]:
    tool = shutil.which("pdffonts")
    if not tool:
        raise RuntimeError("pdffonts (poppler) not found")
    out = subprocess.run([tool, str(pdf)], check=True, capture_output=True, text=True).stdout.splitlines()[2:]
    return [line.split()[0] for line in out if line.strip()]


def audit_pdf(pdf: Path, review_pdf: Path, titles: dict) -> dict:
    before, after = fitz.open(review_pdf), fitz.open(pdf)
    if before.page_count != SLIDES or after.page_count != SLIDES:
        raise RuntimeError("PDF page count mismatch")
    names = pdffonts(pdf)
    if not names or not all(re.search(r"\+(Archivo|Spectral)", n) for n in names):
        raise RuntimeError("Unexpected embedded font: " + repr(names))
    squash = lambda t: re.sub(r"\s+", "", t)
    for i, (o, n) in enumerate(zip(before, after), 1):
        expected = squash(o.get_text()).replace(squash(DRAFT), "", 1)
        for part, old, new in TEXT_FIXES:
            if part == f"ppt/slides/slide{i}.xml":
                if expected.count(squash(old)) != 1:
                    raise RuntimeError(f"Page {i}: enumerated label not found once in the review export")
                expected = expected.replace(squash(old), squash(new))
        if squash(n.get_text()) != expected:
            raise RuntimeError(f"Page {i}: text differs from the review export beyond the removed badge")
        if re.search(r"DRAFT|REVIEW GATES|SMPT", n.get_text()):
            raise RuntimeError(f"Page {i}: draft or legacy-brand text remains")
        title = titles[f"ppt/slides/slide{i}.xml"]
        if squash(title) not in squash(n.get_text()):
            raise RuntimeError(f"Page {i}: slide title not found in the page text")
    with pikepdf.open(pdf) as doc:
        tagged = "/StructTreeRoot" in doc.Root and bool(doc.Root.get("/MarkInfo", {}).get("/Marked"))
        if not tagged:
            raise RuntimeError("PDF is not tagged")
        lang = str(doc.Root.get("/Lang", ""))
        if lang != LANG:
            raise RuntimeError("PDF /Lang not set")
        info = {k: str(v) for k, v in doc.docinfo.items() if k in ("/Title", "/Author", "/Subject")}
        if info.get("/Title") != TITLE or info.get("/Author") != AUTHOR:
            raise RuntimeError(f"PDF metadata not set: {info}")
        if not doc.Root.get("/ViewerPreferences", {}).get("/DisplayDocTitle"):
            raise RuntimeError("DisplayDocTitle not set")
    return {"pages": SLIDES, "embedded_fonts": sorted(set(names)), "tagged": tagged, "lang": lang,
            "pdf_info": info,
            "text_check": "each page equals the LibreOffice export of the review copy minus the badge and cover notice, "
                          "with the one enumerated slide 12 date label replaced (whitespace ignored); each slide title "
                          "appears on its page",
            "pdf_sha256": sha(pdf.read_bytes())}


def renders(pdf: Path) -> list[str]:
    RENDERS.mkdir(parents=True, exist_ok=True)
    names = []
    for i, page in enumerate(fitz.open(pdf), 1):
        pix = page.get_pixmap(matrix=fitz.Matrix(2, 2), alpha=False)
        path = RENDERS / f"slide-{i:02d}.png"
        Image.frombytes("RGB", (pix.width, pix.height), pix.samples).save(path, optimize=True)
        names.append(str(path.relative_to(ROOT)))
    return names


def main() -> None:
    import argparse
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--replace", action="store_true", help="replace an existing public candidate")
    args = ap.parse_args()
    if (PUBLIC_PPTX.exists() or PUBLIC_PDF.exists()) and not args.replace:
        raise RuntimeError("Public candidate already exists; pass --replace to rebuild it")
    original = SRC_PPTX.read_bytes()
    render_manifest = json.loads(SRC_MANIFEST.read_text())
    if render_manifest.get("sha256") != sha(original):
        raise RuntimeError("Review deck does not match its render manifest")
    if (render_manifest.get("review_gates"), render_manifest.get("publication_authorization")) != (
            "pending-human-review", "not-granted"):
        raise RuntimeError("Render manifest status changed")
    rc, log = build_pptx(original)
    pptx_audit = audit_pptx(rc)
    with tempfile.TemporaryDirectory(prefix="fi003-rc-") as tmp:
        t = Path(tmp)
        review_copy = t / "review.pptx"
        review_copy.write_bytes(original)
        review_pdf = export_pdf(review_copy, t)
        candidate = t / "presentation.pptx"
        candidate.write_bytes(rc)
        pdf = export_pdf(candidate, t)
        set_pdf_metadata(pdf)
        pdf_audit = audit_pdf(pdf, review_pdf, log["titles"])
        PUBLIC_PPTX.parent.mkdir(parents=True, exist_ok=True)
        PUBLIC_PPTX.write_bytes(rc)
        shutil.copy2(pdf, PUBLIC_PDF)
    QC.mkdir(parents=True, exist_ok=True)
    contact_sheet(PUBLIC_PDF, SHEET)
    _release = json.loads((ROOT / "research" / "fi003" / "release.json").read_text(encoding="utf-8"))
    manifest = {
        "deck": str(PUBLIC_PPTX.relative_to(ROOT)),
        "derived_from": {"path": str(SRC_PPTX.relative_to(ROOT)), "sha256": sha(original),
                         "render_manifest": str(SRC_MANIFEST.relative_to(ROOT)),
                         "render_manifest_status": {"review_gates": render_manifest["review_gates"],
                                                    "publication_authorization": render_manifest["publication_authorization"]}},
        "pptx_sha256": sha(rc),
        "pptx_properties": pptx_audit,
        "pdf": str(PUBLIC_PDF.relative_to(ROOT)),
        **pdf_audit,
        "contact_sheet": str(SHEET.relative_to(ROOT)),
        "contact_sheet_sha256": sha(SHEET.read_bytes()),
        "renders": renders(PUBLIC_PDF),
        "changes": log,
        "unchanged": f"all other package parts and XML bytes are identical to {SRC_PPTX.name} (verified)",
        "removed_frame_shapes": "cover: frame:cover-notice; content slides: frame:draft-badge and frame:rule-tick",
        "evidence_cutoff": _release["evidenceCutoff"],
        "filings_reviewed_through": _release["filingsReviewedThrough"],
        "observation_date": _release["observationDate"],
        "publication_date": "pending release authorization",
        "review_gates": "agent QC recorded; human gates A-E pending",
        "publication_authorization": "pending human approval",
        "tools": {"libreoffice": subprocess.run([soffice(), "--version"], capture_output=True, text=True).stdout.strip(),
                  "pymupdf": fitz.VersionBind, "pikepdf": pikepdf.__version__},
    }
    RC_MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n")
    print(json.dumps({k: manifest[k] for k in ("pptx_sha256", "pdf_sha256", "embedded_fonts", "tagged", "lang",
                                               "pdf_info")}, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
