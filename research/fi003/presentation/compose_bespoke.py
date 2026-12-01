"""Compose FI003's native-shape slides onto the Exhibit System V2 render.

The renderer draws the frame, titles, sources and interpretation column for
every slide. Ten slides carry a placeholder exhibit because their composition
(executive figures, dated instrument panels, a qualitative matrix, stage and
covenant timelines, figure cards, an input grid, principles and methodology)
has no renderer primitive. This script replaces those placeholders with native,
editable PowerPoint shapes built from fi003-bespoke.json, patches slide 4 and
sets the cover subtitle. It never changes the frame, titles, sources or
interpretation text the renderer wrote.

Run from the repository root:
    uv run -q --with python-pptx python research/fi003/presentation/compose_bespoke.py
"""

from __future__ import annotations

import copy
import hashlib
import json
import sys
from pathlib import Path

from lxml import etree
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_CONNECTOR, MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.oxml.ns import qn
from pptx.util import Emu, Inches, Pt

HERE = Path(__file__).resolve().parent
SRC = HERE / "render" / "FI003_presentation_review_v6.pptx"
SRC_MANIFEST = HERE / "render" / "FI003_presentation_review_v6.manifest.json"
OUT = HERE / "render" / "FI003_presentation_review_v6_composed.pptx"
OUT_MANIFEST = HERE / "render" / "FI003_presentation_review_v6_composed.manifest.json"
BESPOKE = HERE / "fi003-bespoke.json"
LOCKUP = HERE.parents[2] / "brand" / "logo" / "png" / "stratellar-lockup-horizontal-descriptor-colour.png"

T = {
    "plaster": "F6F5F1", "chalk": "FBFAF7", "elevated": "EEECE5", "plate": "FDFDFB",
    "graphite": "1B1E21", "slate": "555B61", "faint": "61666C",
    "border": "DBD8CF", "borderStrong": "B5B1A5",
    "malachite": "1F5C4D", "malachiteDeep": "143F35", "tint": "E6EDE9", "mist": "C4D7CF",
    "hematite": "9A3324", "ochre": "9A6A12",
}
SANS = "Archivo"
SERIF = "Spectral"
X0, Y0, W, H = 0.62, 2.46, 8.80, 4.26  # exhibit area (inches)
PLACEHOLDER_PREFIXES = ("data:figures-table", "label:table-unit", "annot:note-ref-", "annot:note-text-")


def rgb(name: str) -> RGBColor:
    return RGBColor.from_string(T[name])


def set_font(run, size, color="graphite", bold=False, italic=False, face=SANS):
    f = run.font
    f.size = Pt(size)
    f.bold = bold
    f.italic = italic
    f.color.rgb = rgb(color)
    rpr = run._r.get_or_add_rPr()
    for tag in ("a:latin", "a:ea", "a:cs"):
        el = rpr.find(qn(tag))
        if el is None:
            el = etree.SubElement(rpr, qn(tag))
        el.set("typeface", face)
    rpr.set("lang", "en-US")


def text(slide, name, x, y, w, h, paras, anchor="t", align="l", inset=0.0):
    """paras: list of (runs, opts); runs: list of (text, font kwargs)."""
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    box.name = name
    tf = box.text_frame
    tf.word_wrap = True
    for side in ("margin_left", "margin_right", "margin_top", "margin_bottom"):
        setattr(tf, side, Inches(inset))
    tf.vertical_anchor = {"t": MSO_ANCHOR.TOP, "m": MSO_ANCHOR.MIDDLE, "b": MSO_ANCHOR.BOTTOM}[anchor]
    for i, (runs, opts) in enumerate(paras):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = {"l": PP_ALIGN.LEFT, "c": PP_ALIGN.CENTER, "r": PP_ALIGN.RIGHT}[opts.get("align", align)]
        if opts.get("after") is not None:
            p.space_after = Pt(opts["after"])
        if opts.get("line") is not None:
            p.line_spacing = opts["line"]
        for t, kw in runs:
            r = p.add_run()
            r.text = t
            set_font(r, **kw)
    return box


def para(t, after=None, line=None, align=None, **kw):
    opts = {"after": after, "line": line}
    if align:
        opts["align"] = align
    return ([(t, kw)], opts)


def rect(slide, name, x, y, w, h, fill=None, line=None, line_w=0.75, dash=False, shape=MSO_SHAPE.RECTANGLE):
    s = slide.shapes.add_shape(shape, Inches(x), Inches(y), Inches(w), Inches(h))
    s.name = name
    s.shadow.inherit = False
    if fill:
        s.fill.solid()
        s.fill.fore_color.rgb = rgb(fill)
    else:
        s.fill.background()
    if line:
        s.line.color.rgb = rgb(line)
        s.line.width = Pt(line_w)
        if dash:
            ln = s.line._get_or_add_ln()
            d = etree.SubElement(ln, qn("a:prstDash"))
            d.set("val", "dash")
    else:
        s.line.fill.background()
    if s.has_text_frame:
        s.text_frame.text = ""
    return s


def hline(slide, name, x1, y1, x2, y2, color="border", width=0.75, dash=False):
    c = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Inches(x1), Inches(y1), Inches(x2), Inches(y2))
    c.name = name
    c.line.color.rgb = rgb(color)
    c.line.width = Pt(width)
    if dash:
        ln = c.line._get_or_add_ln()
        d = etree.SubElement(ln, qn("a:prstDash"))
        d.set("val", "dash")
    return c


def remove_placeholders(slide):
    for sh in list(slide.shapes):
        if sh.name.startswith(PLACEHOLDER_PREFIXES):
            sh._element.getparent().remove(sh._element)


def shape(slide, name):
    for sh in slide.shapes:
        if sh.name == name:
            return sh
    raise KeyError(name)


# --------------------------------------------------------------------------- slides

def cover(slide, subtitle):
    title = shape(slide, "frame:cover-title")
    tf = title.text_frame
    p = tf.add_paragraph()
    p.alignment = PP_ALIGN.LEFT
    p.space_before = Pt(10)
    r = p.add_run()
    r.text = subtitle
    set_font(r, 28, color="slate", face=SERIF)
    lines = shape(slide, "frame:cover-lines").text_frame
    first = lines.paragraphs[0]
    if first.text.strip() != subtitle:
        raise SystemExit(f"cover-lines first paragraph is {first.text!r}, expected the subtitle")
    first._p.getparent().remove(first._p)
    # Official Stratellar lockup (brand/logo/png, 1600 x 329), aligned with the cover title.
    pic = slide.shapes.add_picture(str(LOCKUP), title.left, Inches(0.72), width=Inches(2.9))
    pic.name = "brand:cover-lockup"
    pic._element.nvPicPr.cNvPr.set("descr", "Stratellar, Strategic Materials Intelligence")


def executive(slide, c):
    figs = c["figures"]
    cw, gap = 2.80, 0.20
    for i, f in enumerate(figs):
        x = X0 + i * (cw + gap)
        rect(slide, f"bespoke:exec-bar-{i+1}", x, Y0 + 0.04, 0.56, 0.05, fill="malachite")
        text(slide, f"bespoke:exec-value-{i+1}", x, Y0 + 0.22, cw, 0.70,
             [para(f["value"], size=36, color="graphite", bold=False)])
        text(slide, f"bespoke:exec-label-{i+1}", x, Y0 + 0.98, cw, 0.30,
             [para(f["label"], size=13, color="graphite", bold=True)])
        text(slide, f"bespoke:exec-basis-{i+1}", x, Y0 + 1.30, cw, 0.30,
             [para(f["basis"], size=11, color="slate")])
    hline(slide, "bespoke:exec-rule", X0, Y0 + 1.92, X0 + W, Y0 + 1.92, color="border")
    rect(slide, "bespoke:exec-alt-panel", X0, Y0 + 2.18, W, 1.34, fill="elevated")
    rect(slide, "bespoke:exec-alt-bar", X0, Y0 + 2.18, 0.05, 1.34, fill="slate")
    text(slide, "bespoke:exec-alt-label", X0 + 0.30, Y0 + 2.34, W - 0.6, 0.28,
         [para("The alternative", size=11, color="slate", bold=True)])
    text(slide, "bespoke:exec-alt-text", X0 + 0.30, Y0 + 2.66, W - 0.6, 1.05,
         [para(c["closing"], size=15, color="graphite", line=1.1)])


def role_patch(slide, c):
    table_frame = shape(slide, "data:role-table")
    tbl = table_frame.table
    header = tbl.cell(0, 0)
    for p in header.text_frame.paragraphs:
        for r in p.runs:
            r.text = r.text.replace("Organisation", "Organization")
    last = tbl._tbl.tr_lst[-1]
    if "Organisations in role" not in "".join(last.itertext()):
        raise SystemExit("slide 4: expected the count row last")
    tbl._tbl.remove(last)
    table_frame.height = Emu(sum(tr.h for tr in tbl._tbl.tr_lst))
    for r in range(1, len(tbl.rows)):
        cell = tbl.cell(r, 0)
        if cell.text_frame.text.strip() == c["accentOrg"]:
            for p in cell.text_frame.paragraphs:
                for run in p.runs:
                    run.font.color.rgb = rgb("malachite")
                    run.font.bold = True
            row = r
            break
    else:
        raise SystemExit("slide 4: accent organization not found")
    for sh in slide.shapes:
        if sh.name.startswith(f"data:role-mark-{row}-"):
            sh.fill.solid()
            sh.fill.fore_color.rgb = rgb("malachite")
            sh.line.color.rgb = rgb("malachite")
    bottom = (table_frame.top + table_frame.height) / 914400
    text(slide, "bespoke:role-note", X0, bottom + 0.16, W, 0.30,
         [para(c["note"], size=11, color="graphite")])
    label = shape(slide, "legend:role-key-label")
    run = label.text_frame.paragraphs[0].runs[0]
    run.text = "Mark: holds the role in the filed agreements; text beside it qualifies the role. JPMorgan in malachite. No amounts are shown."


def instrument_panels(slide, c):
    left_w, right_w, gap = 3.30, 5.20, 0.30
    panels = c["panels"]
    xs = [X0, X0 + left_w + gap]
    ws = [left_w, right_w]
    for i, (pnl, x, w) in enumerate(zip(panels, xs, ws)):
        rect(slide, f"bespoke:panel-{i+1}", x, Y0, w, 3.50, fill="chalk", line="border")
        rect(slide, f"bespoke:panel-{i+1}-cap", x, Y0, w, 0.05, fill="malachite" if i == 0 else "slate")
        text(slide, f"bespoke:panel-{i+1}-title", x + 0.24, Y0 + 0.20, w - 0.48, 0.30,
             [para(pnl["title"], size=14, color="graphite", bold=True)])
        text(slide, f"bespoke:panel-{i+1}-date", x + 0.24, Y0 + 0.50, w - 0.48, 0.26,
             [para(pnl["date"], size=11, color="slate")])
        hline(slide, f"bespoke:panel-{i+1}-rule", x + 0.24, Y0 + 0.86, x + w - 0.24, Y0 + 0.86)
        for j, it in enumerate(pnl["items"]):
            y = Y0 + 1.00 + j * 0.80
            text(slide, f"bespoke:panel-{i+1}-value-{j+1}", x + 0.24, y, w - 0.48, 0.46,
                 [para(it["value"], size=26, color="malachite" if i == 0 else "graphite")])
            text(slide, f"bespoke:panel-{i+1}-label-{j+1}", x + 0.24, y + 0.46, w - 0.48, 0.26,
                 [para(it["label"], size=12, color="slate")])


def alternatives_matrix(slide, c):
    cols = ["Criterion"] + c["columns"]
    rows = c["rows"]
    col_w = [2.05, 2.25, 2.25, 2.25]
    head_h, row_h = 0.52, 0.56
    gf = slide.shapes.add_table(len(rows) + 1, 4, Inches(X0), Inches(Y0), Inches(sum(col_w)),
                                Inches(head_h + row_h * len(rows)))
    gf.name = "bespoke:alt-table"
    tbl = gf.table
    tblPr = tbl._tbl.tblPr
    tblPr.set("firstRow", "0")
    tblPr.set("bandRow", "0")
    sid = tblPr.find(qn("a:tableStyleId"))
    if sid is None:
        sid = etree.SubElement(tblPr, qn("a:tableStyleId"))
    sid.text = "{2D5ABB26-0587-4C30-8999-92F81FD0307C}"  # No Style, No Grid
    for j, w in enumerate(col_w):
        tbl.columns[j].width = Inches(w)
    tbl.rows[0].height = Inches(head_h)
    for i in range(1, len(rows) + 1):
        tbl.rows[i].height = Inches(row_h)

    def fill_cell(cell, value, size, color, bold, fill):
        cell.margin_left = cell.margin_right = Inches(0.08)
        cell.margin_top = cell.margin_bottom = Inches(0.04)
        cell.vertical_anchor = MSO_ANCHOR.MIDDLE
        tf = cell.text_frame
        tf.word_wrap = True
        tf.paragraphs[0].text = ""
        r = tf.paragraphs[0].add_run()
        r.text = value
        set_font(r, size, color=color, bold=bold)
        cell.fill.solid()
        cell.fill.fore_color.rgb = rgb(fill)
        tcPr = cell._tc.get_or_add_tcPr()
        lnB = etree.SubElement(tcPr, qn("a:lnB"))
        lnB.set("w", "9525")
        sf = etree.SubElement(lnB, qn("a:solidFill"))
        etree.SubElement(sf, qn("a:srgbClr")).set("val", T["border"])
        # border elements must precede the fill in tcPr
        tcPr.remove(lnB)
        tcPr.insert(0, lnB)

    for j, h in enumerate(cols):
        fill_cell(tbl.cell(0, j), h, 11.5, "malachiteDeep" if j == 1 else "graphite", True,
                  "tint" if j == 1 else "elevated")
    for i, row in enumerate(rows, start=1):
        for j, v in enumerate(row):
            fill_cell(tbl.cell(i, j), v, 10.5, "graphite" if j != 0 else "slate", j == 0,
                      "tint" if j == 1 else "plate")
    text(slide, "bespoke:alt-footnote", X0, Y0 + head_h + row_h * len(rows) + 0.14, W, 0.40,
         [para(c["footnote"] + " Shaded column: the course MP took.", size=10, color="slate")])


STATE_STYLE = {
    "reported": dict(fill="malachite", line="malachite", dash=False, tag="Reported"),
    "expected": dict(fill="plate", line="malachite", dash=False, tag="Expected"),
    "undisclosed": dict(fill="plate", line="faint", dash=True, tag=""),
    "contractual": dict(fill="graphite", line="graphite", dash=False, tag="Contractual"),
}


def stage_sequence(slide, c):
    stages = c["stages"]
    n = len(stages)
    cw = W / n
    line_y = Y0 + 1.05
    centers = [X0 + cw * i + 0.18 for i in range(n)]
    # funding-period bracket (construction through commercial operation)
    bx1, bx2 = centers[0], centers[n - 2] + 0.5 * cw
    hline(slide, "bespoke:stage-bracket", bx1, Y0 + 0.42, bx2, Y0 + 0.42, color="malachite", width=1.25)
    hline(slide, "bespoke:stage-bracket-l", bx1, Y0 + 0.42, bx1, Y0 + 0.58, color="malachite", width=1.25)
    hline(slide, "bespoke:stage-bracket-r", bx2, Y0 + 0.42, bx2, Y0 + 0.58, color="malachite", width=1.25)
    text(slide, "bespoke:stage-bracket-label", bx1, Y0 + 0.08, bx2 - bx1, 0.30,
         [para("Construction funding period, before facilitation payments begin", size=11, color="malachite", bold=True)])
    for i in range(n - 1):
        dash = stages[i + 1]["state"] == "undisclosed" or stages[i]["state"] == "undisclosed"
        hline(slide, f"bespoke:stage-link-{i+1}", centers[i] + 0.11, line_y, centers[i + 1] - 0.11, line_y,
              color="borderStrong", width=1.5, dash=dash)
    for i, st in enumerate(stages):
        sty = STATE_STYLE[st["state"]]
        x = X0 + cw * i
        rect(slide, f"bespoke:stage-mark-{i+1}", centers[i] - 0.11, line_y - 0.11, 0.22, 0.22,
             fill=sty["fill"], line=sty["line"], line_w=1.5, dash=sty["dash"], shape=MSO_SHAPE.OVAL)
        text(slide, f"bespoke:stage-name-{i+1}", x + 0.06, line_y + 0.30, cw - 0.22, 0.50,
             [para(st["stage"], size=13, color="graphite", bold=True)])
        text(slide, f"bespoke:stage-when-{i+1}", x + 0.06, line_y + 0.86, cw - 0.22, 0.42,
             [para(st["when"], size=18, color="malachite" if st["state"] != "undisclosed" else "faint")])
        text(slide, f"bespoke:stage-status-{i+1}", x + 0.06, line_y + 1.34, cw - 0.22, 0.50,
             [para(st["status"], size=11.5, color="slate")])
        if not sty["tag"]:
            continue
        text(slide, f"bespoke:stage-tag-{i+1}", x + 0.06, line_y + 1.96, cw - 0.22, 0.26,
             [para(sty["tag"].upper(), size=9.5, color=sty["line"] if st["state"] != "contractual" else "graphite", bold=True)])
    text(slide, "bespoke:stage-legend", X0, Y0 + 3.78, W, 0.40,
         [para(c["legend"], size=10, color="slate")])


MILESTONE_STYLE = {
    "floor": dict(fill="malachite", line="malachite", dash=False),
    "expected": dict(fill="plate", line="malachite", dash=False),
    "conditional": dict(fill="plate", line="ochre", dash=True),
    "contractual": dict(fill="graphite", line="graphite", dash=False),
}


def covenant_timeline(slide, c):
    ms = c["milestones"]
    rh = 0.60
    top = Y0 + 0.12
    axis_x = X0 + 1.62
    ys = [top + rh * i + rh / 2 for i in range(len(ms))]
    hline(slide, "bespoke:cov-axis", axis_x, ys[0], axis_x, ys[-1], color="borderStrong", width=1.5)
    for i, m in enumerate(ms):
        sty = MILESTONE_STYLE[m["kind"]]
        y = ys[i]
        text(slide, f"bespoke:cov-when-{i+1}", X0, y - 0.18, 1.42, 0.36,
             [para(m["when"], size=12.5, color="graphite", bold=True, align="r")], anchor="m", align="r")
        rect(slide, f"bespoke:cov-mark-{i+1}", axis_x - 0.10, y - 0.10, 0.20, 0.20,
             fill=sty["fill"], line=sty["line"], line_w=1.5, dash=sty["dash"], shape=MSO_SHAPE.OVAL)
        text(slide, f"bespoke:cov-label-{i+1}", axis_x + 0.28, y - 0.27, 3.90, 0.54,
             [para(m["label"], size=11.5, color="graphite", line=1.0)], anchor="m")
    band_x, band_w = X0 + 6.05, 2.75
    fills = ["tint", "mist"]
    for k, ph in enumerate(c["phases"]):
        y1 = ys[ph["from"]] - (rh / 2 if ph["from"] == 0 else 0) + (0.03 if k else 0)
        y2 = ys[ph["to"]] + (0 if k == 0 else 0) - (0.03 if k == 0 else 0)
        rect(slide, f"bespoke:cov-phase-{k+1}", band_x, y1, band_w, y2 - y1, fill=fills[k % 2])
        text(slide, f"bespoke:cov-phase-label-{k+1}", band_x + 0.14, y1, band_w - 0.28, y2 - y1,
             [para(ph["label"], size=11.5, color="malachiteDeep", bold=True)], anchor="m")
    text(slide, "bespoke:cov-legend", X0, Y0 + 3.86, W, 0.36,
         [para("Filled: contractual date or test · Outlined: expected under ordinary reporting timing · "
               "Dashed: conditional. Spacing is chronological order, not to scale.", size=10, color="slate")])


def two_figures(slide, c):
    cw, gap = 4.25, 0.30
    for i, f in enumerate(c["figures"]):
        x = X0 + i * (cw + gap)
        rect(slide, f"bespoke:fig-card-{i+1}", x, Y0, cw, 1.62, fill="chalk", line="border")
        rect(slide, f"bespoke:fig-cap-{i+1}", x, Y0, cw, 0.05, fill="malachite")
        text(slide, f"bespoke:fig-value-{i+1}", x + 0.26, Y0 + 0.20, 1.90, 0.80,
             [para(f["value"], size=40, color="malachite")], anchor="m")
        text(slide, f"bespoke:fig-unit-{i+1}", x + 2.20, Y0 + 0.34, cw - 2.40, 0.30,
             [para("Illustrative covenant EBITDA", size=10.5, color="slate")])
        text(slide, f"bespoke:fig-formula-{i+1}", x + 2.20, Y0 + 0.64, cw - 2.40, 0.30,
             [para(f["formula"], size=12, color="slate")])
        text(slide, f"bespoke:fig-label-{i+1}", x + 0.26, Y0 + 1.06, cw - 0.52, 0.46,
             [para(f["label"], size=12.5, color="graphite", bold=True)])
    text(slide, "bespoke:fig-assume-head", X0, Y0 + 1.86, W, 0.30,
         [para("Assumptions", size=12, color="graphite", bold=True)])
    text(slide, "bespoke:fig-assume", X0, Y0 + 2.18, W, 1.00,
         [para("•  " + a, size=12, color="graphite", after=3) for a in c["assumptions"]])
    rect(slide, "bespoke:fig-qual-panel", X0, Y0 + 3.28, W, 0.80, fill="elevated")
    rect(slide, "bespoke:fig-qual-bar", X0, Y0 + 3.28, 0.05, 0.80, fill="ochre")
    text(slide, "bespoke:fig-qual", X0 + 0.24, Y0 + 3.28, W - 0.44, 0.80,
         [para(c["qualification"], size=11.5, color="graphite")], anchor="m")


def input_grid(slide, c):
    cw, chh, gx, gy = 4.25, 1.20, 0.30, 0.22
    for i, inp in enumerate(c["inputs"]):
        r, k = divmod(i, 2)
        x = X0 + k * (cw + gx)
        y = Y0 + r * (chh + gy)
        rect(slide, f"bespoke:input-card-{i+1}", x, y, cw, chh, fill="chalk", line="border")
        text(slide, f"bespoke:input-num-{i+1}", x + 0.22, y + 0.16, 0.70, 0.50,
             [para(f"{i+1:02d}", size=24, color="malachite")])
        text(slide, f"bespoke:input-text-{i+1}", x + 0.98, y + 0.10, cw - 1.18, chh - 0.20,
             [para(inp, size=14, color="graphite", line=1.05)], anchor="m")
    y = Y0 + 2 * (chh + gy) + 0.06
    rect(slide, "bespoke:input-note-panel", X0, y, W, 0.92, fill="tint")
    rect(slide, "bespoke:input-note-bar", X0, y, 0.05, 0.92, fill="malachite")
    text(slide, "bespoke:input-note", X0 + 0.26, y, W - 0.48, 0.92,
         [para(c["note"], size=13, color="malachiteDeep")], anchor="m")


def principles(slide, c):
    cw, gap = 2.80, 0.20
    for i, (head, body) in enumerate(c["principles"]):
        x = X0 + i * (cw + gap)
        rect(slide, f"bespoke:principle-bar-{i+1}", x, Y0 + 0.04, cw, 0.04, fill="malachite")
        text(slide, f"bespoke:principle-num-{i+1}", x, Y0 + 0.26, cw, 0.55,
             [para(f"{i+1:02d}", size=30, color="malachite")])
        text(slide, f"bespoke:principle-head-{i+1}", x, Y0 + 0.96, cw, 0.62,
             [para(head, size=16, color="graphite", bold=True, line=1.0)])
        text(slide, f"bespoke:principle-body-{i+1}", x, Y0 + 1.68, cw, 1.80,
             [para(body, size=14, color="slate", line=1.1)])


def methodology(slide, c):
    paras = list(c["paragraphs"])
    first, _, rest = paras[1].partition(". ")
    body = [rest] + paras[2:]
    lw = 4.95
    text(slide, "bespoke:method-body", X0, Y0, lw, 2.90,
         [para(t, size=12.5, color="graphite", after=8, line=1.08) for t in body])
    rx = X0 + lw + 0.35
    rw = W - lw - 0.35
    rect(slide, "bespoke:method-out-panel", rx, Y0, rw, 2.62, fill="chalk", line="border")
    text(slide, "bespoke:method-out-head", rx + 0.20, Y0 + 0.16, rw - 0.40, 0.30,
         [para("Not in the public record", size=12, color="graphite", bold=True)])
    text(slide, "bespoke:method-out", rx + 0.20, Y0 + 0.54, rw - 0.40, 2.20,
         [para("•  " + o, size=11.5, color="graphite", after=5) for o in c["outstanding"]])
    y = Y0 + 3.14
    rect(slide, "bespoke:method-ind-panel", X0, y, W, 0.86, fill="tint")
    rect(slide, "bespoke:method-ind-bar", X0, y, 0.05, 0.86, fill="malachite")
    text(slide, "bespoke:method-ind", X0 + 0.26, y, W - 0.48, 0.86,
         [para(c["independence"], size=12.5, color="malachiteDeep")], anchor="m")


KINDS = {
    "executive": executive,
    "role-patch": role_patch,
    "instrument-panels": instrument_panels,
    "alternatives-matrix": alternatives_matrix,
    "stage-sequence": stage_sequence,
    "covenant-timeline": covenant_timeline,
    "two-figures": two_figures,
    "input-grid": input_grid,
    "principles": principles,
    "methodology": methodology,
}


def renumber_ids(slide):
    """Give every shape on the slide a unique id (the renderer repeats ids)."""
    seen = 1
    for el in slide.shapes._spTree.iter(qn("p:cNvPr")):
        seen += 1
        el.set("id", str(seen))


def sha256(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def _leaves(node) -> list[str]:
    """Short string values in a bespoke slide entry: the figures and labels the composer places."""
    if isinstance(node, str):
        return [node] if 0 < len(node) <= 40 else []
    if isinstance(node, list):
        return [x for v in node for x in _leaves(v)]
    if isinstance(node, dict):
        return [x for k, v in node.items() if k != "kind" for x in _leaves(v)]
    return []


def composed_manifest_slides(prs, src_slides: list[dict], data: dict) -> list[dict]:
    """Rewrite each composed slide's manifest entry so it lists the objects actually on the slide.

    Renderer elements that the composition removed are dropped and every bespoke object is
    declared. visual_text keeps the renderer strings still shown and adds the bespoke figures
    and labels; renderer strings no longer shown are listed under visual_text_retired.
    """
    out = []
    for idx, (slide, man) in enumerate(zip(prs.slides, src_slides), start=1):
        entry = dict(man)
        if str(idx) in data["slides"] or idx == 1:
            known = {e["name"]: e for e in man["elements"]}
            elements = []
            for sh in slide.shapes:
                if sh.name in known:
                    elements.append(known[sh.name])
                    continue
                if sh.has_table:
                    tier = kind = "table"
                elif sh.has_text_frame and sh.text_frame.text.strip():
                    tier = kind = "text"
                else:
                    tier, kind = "native-shapes", "shape"
                elements.append({"name": sh.name, "role": sh.name.split(":", 1)[0], "tier": tier, "kind": kind})
            entry["elements"] = elements
            text = "\n".join(
                [sh.text_frame.text for sh in slide.shapes if sh.has_text_frame]
                + [c.text for sh in slide.shapes if sh.has_table for r in sh.table.rows for c in r.cells]
            )
            flat = " ".join(text.split())
            old = man.get("visual_text") or []
            kept = [v for v in old if " ".join(v.split()) in flat]
            added = [v for v in _leaves(data["slides"].get(str(idx), {})) if " ".join(v.split()) in flat]
            if man.get("visual_text") is not None:
                entry["visual_text"] = list(dict.fromkeys(kept + added))
                entry["visual_text_retired"] = [v for v in old if v not in kept]
            entry["composition"] = data["slides"][str(idx)]["kind"] if str(idx) in data["slides"] else "cover"
        out.append(entry)
    return out


def main() -> int:
    replace = "--replace" in sys.argv
    if OUT.exists() and not replace:
        raise SystemExit(f"{OUT.name} exists; pass --replace to rebuild it")
    data = json.loads(BESPOKE.read_text())
    prs = Presentation(str(SRC))
    cover(prs.slides[0], "Cash, Covenants, and Construction Risk")
    composed = []
    for num, content in sorted(data["slides"].items(), key=lambda kv: int(kv[0])):
        slide = prs.slides[int(num) - 1]
        if content["kind"] != "role-patch":
            remove_placeholders(slide)
        KINDS[content["kind"]](slide, content)
        composed.append({"slide": int(num), "kind": content["kind"]})
    for slide in prs.slides:
        renumber_ids(slide)
        for sh in slide.shapes:
            if sh.has_text_frame and "Native composition" in sh.text_frame.text:
                raise SystemExit(f"placeholder text left on a slide: {sh.name}")
    prs.save(str(OUT))

    src_manifest = json.loads(SRC_MANIFEST.read_text())
    manifest = {
        "note": "Composed research deck. Generated by research/fi003/presentation/compose_bespoke.py "
                "from the Exhibit System V2 render and fi003-bespoke.json.",
        "classification": src_manifest["classification"],
        "sha256": sha256(OUT),
        "composed_from": {
            "pptx": f"research/fi003/presentation/render/{SRC.name}",
            "sha256": sha256(SRC),
            "spec": "research/fi003/presentation/fi003-deck-spec.json",
            "spec_sha256": src_manifest["spec_sha256"],
            "bespoke": "research/fi003/presentation/fi003-bespoke.json",
            "bespoke_sha256": sha256(BESPOKE),
        },
        "composed_slides": composed,
        "cover_subtitle": "Cash, Covenants, and Construction Risk",
        "evidence_cutoff": data["cutoff"],
        "filings_reviewed_through": data["filings_reviewed_through"],
        "observation_date": data["observation"],
        "qc_record": src_manifest["qc_record"],
        "plain_frame": src_manifest["plain_frame"],
        "review_gates": "pending-human-review",
        "publication_authorization": "not-granted",
        "evidence": src_manifest["evidence"],
        "slides": composed_manifest_slides(prs, src_manifest["slides"], data),
    }
    OUT_MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n")
    print(f"wrote {OUT.relative_to(HERE.parents[2])} ({manifest['sha256'][:12]}) with {len(composed)} composed slides")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
