"""Render the AS001 decision memo (Markdown) to the internal letter-size PDF.

Usage (from the repository root):
    uv run --with reportlab python docs/research/as001-ndfeb-second-source/tools/render_pdf.py \
        docs/research/as001-ndfeb-second-source/AS001_Decision_Memo.md \
        docs/research/as001-ndfeb-second-source/output/AS001_Decision_Memo.pdf

AS001-specific. It reuses the shared publication fonts, tokens and styles from
scripts/publication/memo.py without changing that module. The Markdown is the source of
truth: every word is carried over and layout only changes where text sits. The build fails
if the executive memo runs past page 2 or the supporting material does not open page 3.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(ROOT / "scripts" / "publication"))

from memo import MARGIN, PAGE_H, PAGE_W, CONTENT_W, _c, _styles, register_fonts  # noqa: E402
from reportlab.lib.enums import TA_LEFT  # noqa: E402
from reportlab.lib.pagesizes import letter  # noqa: E402
from reportlab.lib.styles import ParagraphStyle  # noqa: E402
from reportlab.lib.units import inch  # noqa: E402
from reportlab.platypus import (  # noqa: E402
    BaseDocTemplate, CondPageBreak, Flowable, Frame, KeepTogether, PageBreak, PageTemplate,
    Paragraph, Spacer, Table, TableStyle,
)

HEADER_RIGHT = "AS001 Decision Memo · Internal draft 0.5.3"
FOOTER = "Internal research draft. Not approved for publication."

LINK = re.compile(r"\[([^\]]+)\]\(([^)\s]+)\)")
BOLD = re.compile(r"\*\*(.+?)\*\*")
CODE = re.compile(r"`([^`]+)`")


def esc(s: str) -> str:
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def hexs(name: str) -> str:
    return "#" + _c(name).hexval()[2:]


CJK = re.compile(r"[\u3000-\u303f\u3400-\u9fff\uff00-\uffef]+")
CJK_FONT = "AS001-CJK"


def register_cjk() -> None:
    """Archivo has no CJK glyphs; set Chinese runs (limb labels) in the system Heiti SC Light (house style excludes Arial)."""
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont
    if CJK_FONT not in pdfmetrics.getRegisteredFontNames():
        pdfmetrics.registerFont(TTFont(CJK_FONT, "/System/Library/Fonts/STHeiti Light.ttc", subfontIndex=1))


def cjk(s: str) -> str:
    return CJK.sub(lambda m: f'<font name="{CJK_FONT}">{m.group(0)}</font>', s)


def inline(md: str, f: dict[str, str]) -> str:
    """Links, bold and code spans to reportlab markup; all other text escaped verbatim."""
    tokens = [(m.start(), m.end(), "link", m.group(1), m.group(2)) for m in LINK.finditer(md)]
    for m in CODE.finditer(md):
        if not any(a <= m.start() < b for a, b, *_ in tokens):
            tokens.append((m.start(), m.end(), "code", m.group(1), None))
    tokens.sort()

    def text(s: str) -> str:
        return cjk(BOLD.sub(r"<b>\1</b>", esc(s)))

    out, pos = [], 0
    for a, b, kind, label, url in tokens:
        out.append(text(md[pos:a]))
        if kind == "link":
            out.append(f'<a href="{esc(url)}" color="{hexs("malachite")}"><font name="{f["text-medium"]}">'
                       f'<u>{text(label)}</u></font></a>')
        else:  # no monospace face is installed; set code spans in Archivo, slate
            out.append(f'<font color="{hexs("slate")}">{esc(label)}</font>')
        pos = b
    out.append(text(md[pos:]))
    return "".join(out)


class Marker(Flowable):
    """Zero-size flowable that records the page it lands on."""
    pages: dict[str, int] = {}

    def __init__(self, name: str):
        super().__init__()
        self.name = name
        self.width = self.height = 0

    def draw(self):
        Marker.pages[self.name] = self.canv.getPageNumber()


def styles(f):
    st = _styles(f)
    ink, slate = _c("graphite"), _c("slate")
    st["kicker"] = ParagraphStyle("kicker", parent=st["kicker"], fontSize=9, leading=12, spaceAfter=3)
    st["title"] = ParagraphStyle("title", parent=st["title"], fontSize=28, leading=31, spaceAfter=7)
    st["meta"] = ParagraphStyle("meta", fontName=f["text"], fontSize=8, leading=10.4, textColor=slate, spaceAfter=3)
    st["answer"] = ParagraphStyle("answer", parent=st["answer"], fontSize=12, leading=16)
    st["body"] = ParagraphStyle("body", fontName=f["text"], fontSize=9.5, leading=12.6, textColor=ink,
                                alignment=TA_LEFT, spaceAfter=1.5)
    st["evid"] = ParagraphStyle("evid", fontName=f["text"], fontSize=7.5, leading=10, textColor=slate, spaceAfter=6)
    st["h3"] = ParagraphStyle("h3", parent=st["h2"], fontSize=11.5, leading=15, spaceBefore=10, spaceAfter=4)
    st["h4"] = ParagraphStyle("h4", fontName=f["text-semibold"], fontSize=9.5, leading=13, textColor=slate,
                              spaceBefore=7, spaceAfter=2, keepWithNext=1)
    st["cap"] = ParagraphStyle("cap", parent=st["h2"], fontSize=10.5, leading=14, spaceBefore=4, spaceAfter=4)
    st["bullet"] = ParagraphStyle("bullet", parent=st["body"], leftIndent=13, bulletIndent=1, spaceAfter=3,
                                  bulletFontName=f["text"])
    st["th"] = ParagraphStyle("th", parent=st["th"], fontSize=8.5, leading=11)
    st["td"] = ParagraphStyle("td", parent=st["td"], fontSize=8.5, leading=10.8)
    st["tdh"] = ParagraphStyle("tdh", parent=st["td"], fontName=f["text-semibold"])
    st["divider"] = ParagraphStyle("divider", parent=st["title"], spaceAfter=10)
    return st


def table(rows: list[list[str]], st, f, widths):
    head, body = rows[0], rows[1:]
    data = [[Paragraph(inline(c, f), st["th"]) for c in head]]
    for r in body:
        assert len(r) == len(head), r
        data.append([Paragraph(inline(c, f), st["tdh"] if i == 0 else st["td"]) for i, c in enumerate(r)])
    t = Table(data, colWidths=widths, repeatRows=1)
    t.setStyle(TableStyle([
        ("FONT", (0, 0), (-1, -1), f["text"], 8.5),  # replaces reportlab's default Helvetica cell font
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 3), ("BOTTOMPADDING", (0, 0), (-1, -1), 3.5),
        ("LINEABOVE", (0, 0), (-1, 0), 0.75, _c("borderStrong")),
        ("LINEBELOW", (0, 0), (-1, 0), 0.75, _c("borderStrong")),
        ("LINEBELOW", (0, 1), (-1, -1), 0.4, _c("border")),
    ]))
    return t


def widths_for(head: list[str]) -> list[float]:
    n = len(head)
    if n == 3:
        return [1.05 * inch, 2.65 * inch, CONTENT_W - 3.7 * inch]
    if head[0] == "Question":
        return [0.95 * inch, 2.3 * inch, 2.25 * inch, CONTENT_W - 5.5 * inch]
    if head[0] == "Branch":
        return [0.8 * inch, 1.9 * inch, 2.75 * inch, CONTENT_W - 5.45 * inch]
    if n == 2:
        return [2.2 * inch, CONTENT_W - 2.2 * inch]
    return [CONTENT_W / n] * n


def blocks(md: str):
    lines = md.split("\n")
    i = 0
    while i < len(lines):
        ln = lines[i]
        if not ln.strip():
            i += 1
        elif m := re.match(r"(#{1,4}) (.*)", ln):
            yield ("h%d" % len(m.group(1)), m.group(2)); i += 1
        elif ln.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                cells = [c.strip() for c in lines[i].strip()[1:-1].split(" | ")]
                if not all(re.fullmatch(r"-+", c) for c in cells):
                    rows.append(cells)
                i += 1
            yield ("table", rows)
        elif ln.startswith("- "):
            yield ("bullet", ln[2:]); i += 1
        elif m := re.match(r"(\d+)\. (.*)", ln):
            yield ("num", (m.group(1), m.group(2))); i += 1
        else:
            yield ("p", ln); i += 1


def build(src: Path, out: Path) -> None:
    f = register_fonts()
    register_cjk()
    st = styles(f)
    bl = list(blocks(src.read_text(encoding="utf-8")))
    h1 = next(t for k, t in bl if k == "h1")

    def page(canvas, doc):
        canvas.saveState()
        canvas.setFillColor(_c("plaster"))
        canvas.rect(0, 0, PAGE_W, PAGE_H, stroke=0, fill=1)
        canvas.setStrokeColor(_c("borderStrong")); canvas.setLineWidth(0.75)
        canvas.line(MARGIN, PAGE_H - MARGIN + 14, PAGE_W - MARGIN, PAGE_H - MARGIN + 14)
        canvas.setFillColor(_c("graphite")); canvas.setFont(f["text-medium"], 8.5)
        canvas.drawString(MARGIN, PAGE_H - MARGIN + 21, "Stratellar")
        canvas.setFillColor(_c("slate")); canvas.setFont(f["text"], 8.5)
        canvas.drawRightString(PAGE_W - MARGIN, PAGE_H - MARGIN + 21, HEADER_RIGHT)
        canvas.setStrokeColor(_c("border")); canvas.setLineWidth(0.5)
        canvas.line(MARGIN, MARGIN - 14, PAGE_W - MARGIN, MARGIN - 14)
        canvas.setFillColor(_c("faint")); canvas.setFont(f["text"], 8)
        canvas.drawString(MARGIN, MARGIN - 26, FOOTER)
        canvas.drawRightString(PAGE_W - MARGIN, MARGIN - 26, f"Page {doc.page}")
        canvas.restoreState()

    doc = BaseDocTemplate(
        str(out), pagesize=letter, leftMargin=MARGIN, rightMargin=MARGIN, topMargin=MARGIN,
        bottomMargin=MARGIN, title=h1, author="Stratellar", subject="AS001 decision memo, internal draft 0.5.3",
        creator="Stratellar AS001 renderer", initialFontName=f["text"],
    )
    doc.addPageTemplates([PageTemplate(id="memo", frames=[
        Frame(MARGIN, MARGIN, CONTENT_W, PAGE_H - 2 * MARGIN, 0, 0, 0, 0)], onPage=page)])

    front: list = []      # H1 and the two notes; set under the title block
    flow: list = [Marker("exec-start")]
    section, h3_seen, caption = "front", 0, []
    for kind, val in bl:
        if section == "front":
            if kind == "h1":
                h1_text = val
            elif kind == "p":
                front.append(Paragraph(inline(val, f), st["meta"]))
            elif kind == "h2":
                section = "exec"
                kicker, _, rest = val.partition(": ")
                flow.append(Paragraph(esc(h1_text) + "  \u00b7  " + esc(kicker), st["kicker"]))
                flow.append(Paragraph(inline(rest[:1].upper() + rest[1:], f), st["title"]))
            continue
        if kind == "h2" and val == "Supporting material":
            section = "support"
            flow += [Marker("exec-end"), PageBreak(), Marker("support-start"), Paragraph(esc(val), st["divider"])]
            continue
        if kind == "h3" and section == "exec":
            h3_seen += 1
            if h3_seen == 1:
                bar = Table([[Paragraph(inline(val, f), st["answer"])]], colWidths=[CONTENT_W])
                bar.setStyle(TableStyle([
                    ("FONT", (0, 0), (-1, -1), f["text"], 12),
                    ("LEFTPADDING", (0, 0), (-1, -1), 11), ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                    ("TOPPADDING", (0, 0), (-1, -1), 1), ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
                    ("LINEBEFORE", (0, 0), (0, -1), 2.5, _c("malachite")),
                ]))
                flow += front + [Spacer(1, 7), bar, Spacer(1, 9)]
            else:
                caption = [Paragraph(inline(val, f), st["cap"])]
            continue
        if kind in ("h3", "h4"):
            flow.append(CondPageBreak(1.2 * inch))
            flow.append(Paragraph(inline(val, f), st[kind]))
        elif kind == "table":
            t = table(val, st, f, widths_for(val[0]))
            if section == "exec":
                flow.append(KeepTogether(caption + [t])); caption = []
            else:
                flow += [Spacer(1, 3), t, Spacer(1, 8)]
        elif kind == "bullet":
            flow.append(Paragraph(inline(val, f), st["bullet"], bulletText="–"))
        elif kind == "num":
            flow.append(Paragraph(inline(val[1], f), st["bullet"], bulletText=f"{val[0]}."))
        elif val.startswith("Evidence:"):
            flow.append(Paragraph(inline(val, f), st["evid"]))
        elif section == "exec" and " Evidence: " in val:
            body, _, ev = val.rpartition(" Evidence: ")
            flow += [Paragraph(inline(body, f), st["body"]), Paragraph(inline("Evidence: " + ev, f), st["evid"])]
        else:
            flow.append(Paragraph(inline(val, f), st["body"]))
            flow.append(Spacer(1, 5))

    Marker.pages.clear()
    from functools import partial
    from reportlab.pdfgen.canvas import Canvas
    # Start the canvas in Archivo so the PDF carries no unembedded default Helvetica.
    doc.build(flow, canvasmaker=partial(Canvas, initialFontName=f["text"], initialFontSize=9.5))
    p = Marker.pages
    print("markers:", p)
    assert p.get("exec-start") == 1, p
    assert p.get("exec-end", 99) <= 2, f"executive memo runs past page 2: {p}"
    assert p.get("support-start") == 3, f"supporting material does not open page 3: {p}"


if __name__ == "__main__":
    build(Path(sys.argv[1]), Path(sys.argv[2]))
