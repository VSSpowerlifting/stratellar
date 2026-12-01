#!/usr/bin/env python3
"""Build the FI003 written-report PDF from the final manuscript.

Source: research/fi003/report/FI003_report.md (the manuscript; every word of the report body
comes from it). Release metadata: research/fi003/release.json. Source URLs are checked against
research/fi003/sources.json. Colours come from docs/design/publication-tokens.json through
scripts/publication/tokens.py; report.css names them as var(--token) and this script
substitutes the hex values, so no colour is hard-coded here or in the stylesheet.

Report furniture added by this script, all presentational: the cover (Stratellar lockup from
brand/logo, hairlines with registration ticks, a strata band built like the brand cover
template, a definition grid of release metadata with neutral labels), the running heads and
feet, page numbers, exhibit numbers, and the grouping of the key-figures table by its own
Status column.

Prose rule: every sentence of the report, including each exhibit's title, subtitle,
alternative text, note and source line, is written in the manuscript. This script adds no
sentences; exhibits.py draws only chart furniture (axis ticks, units and legend keys). Exhibits are declared in the manuscript with a fenced block

    ::: exhibit <id>
    title: ...
    subtitle: ...          (optional)
    alt: ...
    note: ...              (optional)
    source: ...
    :::

and drawn by exhibits.py as native SVG or HTML with live text. Their values and in-chart
labels come from the deck's own build files and the exhibit CSVs (see exhibits.py), so the
report and the deck carry the same figures and strings. The build stops if a bridge does not
reconcile, a revolver snapshot does not sum to its commitment, the manuscript uses British
spelling, or it repeats a phrase retired in the editorial review.

Rendering: headless Google Chrome prints the HTML to a tagged PDF with a document outline
built from the headings. Fonts are Archivo (text) and Spectral Regular (cover title and
standfirst), located with fc-match and embedded as data URIs; a missing face stops the build
and nothing is substituted. pypdf then writes the document information (author, subject,
keywords, fixed dates) and the DisplayDocTitle viewer preference without touching the
structure tree.

Usage, from the repository root:
    uv run --with pypdf python research/fi003/report/build_report.py
    uv run --with pypdf python research/fi003/report/build_report.py --html /tmp/fi003.html

Environment: CHROME overrides the Chrome binary path.
"""
from __future__ import annotations

import argparse
import base64
import html
import json
import os
import re
import subprocess
import sys
import tempfile
from datetime import date
from pathlib import Path

import exhibits as ex  # noqa: E402  (same directory)

HERE = Path(__file__).resolve().parent
FI003 = HERE.parent
REPO = HERE.parents[2]
MANUSCRIPT = HERE / "FI003_report.md"
RELEASE = FI003 / "release.json"
SOURCES = FI003 / "sources.json"
CSS = HERE / "report.css"
LOCKUP = REPO / "brand" / "logo" / "stratellar-lockup-horizontal-descriptor-colour.svg"
PDF_OUT = HERE / "build" / "FI003_report.pdf"
CHROME_DEFAULT = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

sys.path.insert(0, str(REPO / "scripts" / "publication"))
from tokens import FONT_EDITORIAL, FONT_TEXT, TOKENS  # noqa: E402

C = {name: v["hex"] for name, v in TOKENS["palette"].items()}
C.update({name: v["hex"] for name, v in TOKENS["brand"].items() if isinstance(v, dict)})

EXPECTED_H2 = 12
EXPECTED_TABLE_ROWS = 13
EXPECTED_SOURCES = 20
EXPECTED_EXHIBITS = 6
PENDING = "Pending release authorization"

# British spellings and phrases retired in the FI003 editorial review. The manuscript is in
# American English; a match stops the build.
FORBIDDEN = [
    r"\brecognis", r"\bannualis", r"\bamortisation", r"\bprogramme", r"\borganis", r"\bfavour",
    r"\bcentre\b", r"\banalys(e|ed|ing)\b", r"\blabell",
    r"debt wins", r"equity first holds", r"the physical track", r"the means MP held",
    r"the sequencing logic transfers", r"two netting readings",
]


# ---------------------------------------------------------------------------
# Fonts
# ---------------------------------------------------------------------------

FACES = [
    (FONT_TEXT, "Regular", 400), (FONT_TEXT, "Medium", 500),
    (FONT_TEXT, "SemiBold", 600), (FONT_EDITORIAL, "Regular", 400),
]


def font_faces() -> str:
    rules = []
    for family, style, weight in FACES:
        out = subprocess.run(
            ["fc-match", "-f", "%{file}|%{family}|%{style}", f"{family}:style={style}"],
            capture_output=True, text=True, check=False,
        ).stdout
        path, fam, sty = (out.split("|") + ["", "", ""])[:3]
        if family.lower() not in fam.lower() or style.lower() != sty.lower().replace(" ", ""):
            sys.exit(f"Missing font {family} {style} (fc-match returned {fam} {sty}). "
                     "Install it; the build does not substitute faces.")
        data = base64.b64encode(Path(path).read_bytes()).decode("ascii")
        rules.append(
            f"@font-face{{font-family:'{family}';font-weight:{weight};font-style:normal;"
            f"src:url(data:font/ttf;base64,{data}) format('truetype');}}"
        )
    return "\n".join(rules)


# ---------------------------------------------------------------------------
# Manuscript
# ---------------------------------------------------------------------------

def parse_frontmatter(text: str) -> tuple[dict[str, str], str]:
    if not text.startswith("---\n"):
        sys.exit("Manuscript has no YAML front matter.")
    head, body = text[4:].split("\n---\n", 1)
    meta: dict[str, str] = {}
    key = None
    for line in head.split("\n"):
        m = re.match(r"^([a-z_]+):\s*(.*)$", line)
        if m:
            key, value = m.group(1), m.group(2).strip()
            meta[key] = "" if value == ">-" else value.strip('"')
        elif key and line.startswith("  "):
            meta[key] = (meta[key] + " " + line.strip()).strip()
    return meta, body


def parse_blocks(body: str) -> list[tuple[str, object]]:
    lines = body.split("\n")
    blocks: list[tuple[str, object]] = []
    i = 0
    while i < len(lines):
        line = lines[i]
        if not line.strip():
            i += 1
            continue
        if line.startswith("::: exhibit "):
            eid = line[len("::: exhibit "):].strip()
            fields: dict[str, str] = {}
            i += 1
            while i < len(lines) and lines[i].strip() != ":::":
                m = re.match(r"^([a-z]+):\s*(.+)$", lines[i])
                if not m or m.group(1) in fields:
                    sys.exit(f"Exhibit {eid}: unreadable or repeated field line {lines[i]!r}.")
                fields[m.group(1)] = m.group(2).strip()
                i += 1
            if i == len(lines):
                sys.exit(f"Exhibit {eid} is not closed with ':::'.")
            missing = {"title", "alt", "source"} - set(fields)
            extra = set(fields) - {"title", "subtitle", "alt", "note", "source"}
            if eid not in ex.DRAW or missing or extra:
                sys.exit(f"Exhibit {eid}: unknown id, or fields missing {missing} / unexpected {extra}.")
            blocks.append(("exhibit", (eid, fields)))
        elif line.startswith("# "):
            blocks.append(("h1", line[2:].strip()))
        elif line.startswith("## "):
            blocks.append(("h2", line[3:].strip()))
        elif line.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                rows.append([c.strip() for c in lines[i].strip()[1:-1].split("|")])
                i += 1
            if not set("".join(rows[1])) <= set("- :"):
                sys.exit("Table without a separator row.")
            blocks.append(("table", [rows[0]] + rows[2:]))
            continue
        elif line.startswith("- "):
            items = []
            while i < len(lines) and lines[i].startswith("- "):
                items.append(lines[i][2:].strip())
                i += 1
            blocks.append(("ul", items))
            continue
        elif re.match(r"^\d+\. ", line):
            items = []
            while i < len(lines) and re.match(r"^\d+\. ", lines[i]):
                items.append(re.sub(r"^\d+\. ", "", lines[i]).strip())
                i += 1
            blocks.append(("ol", items))
            continue
        elif line.startswith("*") and line.endswith("*") and not line.startswith("**"):
            blocks.append(("note", line.strip("*").strip()))
        else:
            blocks.append(("p", line.strip()))
        i += 1
    return blocks


# ---------------------------------------------------------------------------
# Inline typography
# ---------------------------------------------------------------------------

NBSP = "\u00a0"
CITE = re.compile(r"\bS(0[1-9]|1\d|20)\b")
NO_HYPHENATE = re.compile(
    r"\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\b"
    r"|\b[A-Za-z0-9]+(?:-[A-Za-z0-9]+)+\b")


def smart_quotes(s: str) -> str:
    s = re.sub(r'(^|[\s(\[\u2014\u2013])"', "\\1\u201c", s)
    s = s.replace('"', "\u201d")
    return s.replace("'", "\u2019")


def bind(s: str) -> str:
    """Keep amounts with their units and citation IDs with their locators."""
    s = re.sub(r"(\$[\d.,]+) (million|billion)", lambda m: m.group(1) + NBSP + m.group(2), s)
    s = re.sub(r"\b(S\d\d) (Note|Notes|Item|Schedule|Schedules|§|§§)", lambda m: m.group(1) + NBSP + m.group(2), s)
    s = re.sub(r"\b(Note|Notes|Item|Schedule|Schedules) (\d|[A-B]\b)", lambda m: m.group(1) + NBSP + m.group(2), s)
    s = re.sub(r"(\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December)",
               lambda m: m.group(1) + NBSP + m.group(2), s)
    return s


def inline(s: str, urls: dict[str, str], cite_links: bool = True) -> str:
    s = bind(smart_quotes(s))
    out = html.escape(s, quote=False)
    # Automatic hyphenation must not split a month name or a word that already carries a
    # hyphen ("No-vember", "cost-to-com-plete"); those words still break at their own hyphens.
    out = NO_HYPHENATE.sub(lambda m: f'<span class="nohy">{m.group(0)}</span>', out)
    out = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", out)
    if cite_links:
        def link(m: re.Match) -> str:
            sid = m.group(0)
            return f'<a class="cite" href="{html.escape(urls[sid])}">{sid}</a>'
        out = CITE.sub(link, out)
    return out


# ---------------------------------------------------------------------------
# Cover furniture
# ---------------------------------------------------------------------------

def strata_band(width_in: float, height_in: float, fault_at: float = 0.68) -> str:
    """Three beds (graphite, malachite marker, graphite) with one fault, built like the brand
    mark: beds 16/8/16 units with 5-unit joints, the right block raised 13 units, edges cut on
    the mark's slope. Decorative, so hidden from assistive technology."""
    unit_h = 63.0
    w = unit_h * width_in / height_in
    k = 1.78 / 16
    fx = w * fault_at
    beds = [(13, 29, "graphite"), (34, 42, "malachite"), (47, 63, "graphite")]
    paths = []
    for y0, y1, colour in beds:  # left block
        x0, x1 = fx - (y0 - 13) * k, fx - (y1 - 13) * k
        paths.append(f'<path fill="{C[colour]}" d="M0 {y0}H{x0:.2f}L{x1:.2f} {y1}H0Z"/>')
    gap = 4.5
    for y0, y1, colour in [(b[0] - 13, b[1] - 13, b[2]) for b in beds]:  # right block, raised
        x0, x1 = fx + gap + 13 * k - y0 * k, fx + gap + 13 * k - y1 * k
        paths.append(f'<path fill="{C[colour]}" d="M{x0:.2f} {y0}H{w:.2f}V{y1}H{x1:.2f}Z"/>')
    return (f'<svg class="strata" aria-hidden="true" focusable="false" viewBox="0 0 {w:.2f} {unit_h:.0f}" '
            f'preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">{"".join(paths)}</svg>')


def lockup() -> str:
    svg = LOCKUP.read_text(encoding="utf-8").strip()
    if not svg.startswith("<svg"):
        sys.exit("Unexpected lockup file.")
    return svg.replace(
        "<svg ", '<svg class="lockup" role="img" aria-label="Stratellar, Strategic Materials Intelligence" ', 1)


def long_date(iso: str) -> str:
    d = date.fromisoformat(iso)
    return f"{d.day} {d.strftime('%B')} {d.year}"


# ---------------------------------------------------------------------------
# Body
# ---------------------------------------------------------------------------

STATUS_EXPIRED = "Committed capacity (expired)"


def key_figures_table(rows: list[list[str]], urls: dict[str, str]) -> str:
    header, data = rows[0], rows[1:]
    if header != ["Status", "Item", "Amount", "Date", "Source"]:
        sys.exit(f"Key-figures table header changed: {header}")
    if len(data) != EXPECTED_TABLE_ROWS:
        sys.exit(f"Key-figures table has {len(data)} rows, expected {EXPECTED_TABLE_ROWS}.")
    groups: list[tuple[str, list[list[str]]]] = []
    for r in data:
        if groups and groups[-1][0] == r[0]:
            groups[-1][1].append(r)
        else:
            groups.append((r[0], [r]))
    if len({g for g, _ in groups}) != len(groups):
        sys.exit("Status groups in the key-figures table are not contiguous.")
    bodies = []
    for status, members in groups:
        cls = ' class="ended"' if status == STATUS_EXPIRED else ""
        trs = []
        for n, r in enumerate(members):
            status_cell = (f'<th scope="rowgroup" rowspan="{len(members)}" class="status">{inline(status, urls)}</th>'
                           if n == 0 else "")
            trs.append(
                f"<tr>{status_cell}<td class=\"item\">{inline(r[1], urls)}</td>"
                f"<td class=\"amount\">{inline(r[2], urls)}</td><td class=\"date\">{inline(r[3], urls)}</td>"
                f"<td class=\"source\">{inline(r[4], urls)}</td></tr>")
        bodies.append(f"<tbody{cls}>{''.join(trs)}</tbody>")
    head = "".join(f'<th scope="col" class="c-{h.lower()}">{h}</th>' for h in header)
    return (f'<table class="figures"><colgroup><col class="c-status"><col class="c-item"><col class="c-amount">'
            f'<col class="c-date"><col class="c-source"></colgroup>'
            f"<thead><tr>{head}</tr></thead>{''.join(bodies)}</table>")


def sources_list(items: list[str], urls: dict[str, str]) -> str:
    lis = []
    for n, item in enumerate(items, 1):
        m = re.match(r"^(S\d\d)\. (.+?)\. (https?://\S+)$", item)
        if not m:
            sys.exit(f"Unparsed source entry: {item}")
        sid, name, url = m.groups()
        if sid != f"S{n:02d}":
            sys.exit(f"Source {sid} out of order at position {n}.")
        if urls.get(sid) != url:
            sys.exit(f"{sid} URL differs from sources.json: {url}")
        lis.append(
            f'<li id="src-{sid}"><span class="sid">{sid}</span>'
            f'<span class="sname">{inline(name, urls, cite_links=False)}</span>'
            f'<a class="surl" href="{html.escape(url)}">{html.escape(url, quote=False)}</a></li>')
    return f'<ol class="sources">{"".join(lis)}</ol>'


def exhibit_figure(n: int, eid: str, f: dict[str, str], urls: dict[str, str]) -> str:
    art = ex.DRAW[eid](C, smart_quotes(f["title"]), smart_quotes(f["alt"]))
    # A <section> rather than <figure>: Chrome tags <figure> as an alt-less /Figure that would
    # wrap, and in PDF semantics replace, the SVG's own alt text and the matrix's table tags.
    sub = f'<p class="ex-sub">{inline(f["subtitle"], urls, False)}</p>' if "subtitle" in f else ""
    note = f'<p class="ex-note">{inline(f["note"], urls)}</p>' if "note" in f else ""
    return (f'<section class="exhibit ex-{eid}" id="exhibit-{n}" aria-labelledby="exhibit-{n}-title">'
            f'<div class="ex-caption"><p class="ex-num">Exhibit {n}</p>'
            f'<h3 class="ex-title" id="exhibit-{n}-title">{inline(f["title"], urls, False)}</h3>{sub}</div>'
            f'<div class="ex-art">{art}</div>{note}'
            f'<p class="ex-source">Source: {inline(f["source"], urls)}</p></section>')


def build_body(blocks: list[tuple[str, object]], urls: dict[str, str]) -> str:
    out: list[str] = []
    section = ""
    n_ex = 0
    for kind, value in blocks:
        if kind == "h1":
            continue  # the title is set once, on the cover
        if kind == "h2":
            if out:
                out.append("</div></section>")
            section = str(value)
            sid = re.sub(r"[^a-z0-9]+", "-", section.lower()).strip("-")
            cls = "sources-section" if section == "Sources" else ""
            out.append(f'<section id="{sid}" class="{cls}"><h2>{inline(section, urls, False)}</h2><div class="cols">')
        elif kind == "p":
            out.append(f"<p>{inline(str(value), urls)}</p>")
        elif kind == "note":
            out.append(f'<p class="table-note">{inline(str(value), urls)}</p>')
        elif kind == "table":
            out.append("</div>" + key_figures_table(value, urls) + '<div class="cols">')  # type: ignore[arg-type]
        elif kind == "exhibit":
            n_ex += 1
            eid, fields = value  # type: ignore[misc]
            out.append("</div>" + exhibit_figure(n_ex, eid, fields, urls) + '<div class="cols">')
        elif kind == "ul":
            out.append("<ul>" + "".join(f"<li>{inline(i, urls)}</li>" for i in value) + "</ul>")  # type: ignore[union-attr]
        elif kind == "ol":
            if section == "Sources":
                out.append(sources_list(value, urls))  # type: ignore[arg-type]
            else:
                out.append("<ol>" + "".join(f"<li>{inline(i, urls)}</li>" for i in value) + "</ol>")  # type: ignore[union-attr]
    out.append("</div></section>")
    body = "\n".join(out)
    # The key-figures table splits its section's column block; move the table note above it
    # into a full-width caption so it reads with the table.
    body = re.sub(r'<div class="cols">\n<p class="table-note">(.*?)</p>\n</div><table',
                  r'<p class="table-note">\1</p><table', body, flags=re.S)
    return body.replace('<div class="cols">\n</div>', "")


def build_html(meta: dict[str, str], release: dict, blocks: list[tuple[str, object]],
               urls: dict[str, str]) -> str:
    title = release["title"]
    main, _, sub = smart_quotes(title).partition(": ")
    published = long_date(release["published"]) if release["published"] else PENDING
    cutoff = long_date(release["evidenceCutoff"])
    filings = long_date(release["filingsReviewedThrough"])
    grid = [
        ("Identifier", release["identifier"]), ("Version", release["version"]),
        ("Publication", published), ("Author", release["author"]),
        ("Evidence cutoff", cutoff), ("SEC filings reviewed to", filings),
        ("Balances reported at", long_date(release["observationDate"])),
        ("Publisher", release["publisher"]),
    ]
    dl = "".join(f'<div><dt>{k}</dt><dd>{html.escape(v)}</dd></div>' for k, v in grid)
    cover = f"""
<section class="cover" aria-label="Cover">
  <div class="cover-top">{lockup()}</div>
  <div class="rule"><span class="tick"></span></div>
  <p class="kicker">{html.escape(release['category'])} · Research report · {release['identifier']}</p>
  <h1>{html.escape(main)}:<br>{html.escape(sub)}</h1>
  <p class="standfirst">{inline(meta['standfirst'], urls, cite_links=False)}</p>
  <div class="cover-foot">
    {strata_band(6.7, 0.36)}
    <div class="rule"><span class="tick"></span></div>
    <dl class="defs">{dl}</dl>
  </div>
</section>"""
    css = CSS.read_text(encoding="utf-8")
    running = {
        "RUNNING_LEFT": f"Stratellar · {release['category']} · {release['identifier']}",
        "RUNNING_RIGHT": smart_quotes(title),
        "FOOT_LEFT": (f"{release['identifier']} · Version {release['version']} · "
                      + (f"Published {published} · " if release["published"] else "")
                      + f"Evidence cutoff {cutoff} · SEC filings reviewed to {filings}"),
    }
    for k, v in running.items():
        css = css.replace(k, v.replace('"', '\\"'))
    for k, v in C.items():
        css = css.replace(f"var(--{k})", v)
    if "var(--" in css:
        sys.exit("report.css names a colour that is not a publication token: "
                 + re.search(r"var\(--[^)]+\)", css).group(0))
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>{html.escape(title)}</title>
<meta name="author" content="{html.escape(release['author'])}">
<style>
{font_faces()}
{css}
</style></head>
<body>{cover}
<main>
{build_body(blocks, urls)}
</main>
</body></html>"""


# ---------------------------------------------------------------------------
# Output
# ---------------------------------------------------------------------------

def print_pdf(html_path: Path, pdf_path: Path) -> None:
    chrome = os.environ.get("CHROME", CHROME_DEFAULT)
    if not Path(chrome).exists():
        sys.exit(f"Chrome not found at {chrome}; set CHROME.")
    pdf_path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as profile:
        subprocess.run(
            [chrome, "--headless", "--disable-gpu", "--no-pdf-header-footer", "--no-first-run",
             "--generate-pdf-document-outline", f"--user-data-dir={profile}",
             "--virtual-time-budget=15000", f"--print-to-pdf={pdf_path}", html_path.as_uri()],
            check=True, capture_output=True,
        )


def fix_outline(writer, headings: list[str]) -> None:
    """Chrome builds bookmark titles from laid-out lines and drops the space at each line
    break. Restore every title from the manuscript heading it was made from."""
    from pypdf.generic import NameObject, TextStringObject

    by_key = {re.sub(r"\s+", "", h): h for h in headings}
    seen: list[str] = []

    def walk(item) -> None:
        while item is not None:
            node = item.get_object()
            key = re.sub(r"\s+", "", str(node["/Title"]))
            if key not in by_key:
                sys.exit(f"Bookmark {node['/Title']!r} matches no manuscript heading.")
            node[NameObject("/Title")] = TextStringObject(by_key[key])
            seen.append(by_key[key])
            walk(node.get("/First"))
            item = node.get("/Next")

    outlines = writer._root_object.get("/Outlines")  # noqa: SLF001
    if outlines is None:
        sys.exit("The PDF has no document outline.")
    walk(outlines.get_object().get("/First"))
    if seen != headings:
        sys.exit(f"Outline {seen} does not match the manuscript headings.")


def write_metadata(pdf_path: Path, release: dict, headings: list[str]) -> None:
    from pypdf import PdfReader, PdfWriter
    from pypdf.generic import BooleanObject, DictionaryObject, NameObject

    reader = PdfReader(str(pdf_path))
    writer = PdfWriter(clone_from=reader)
    fix_outline(writer, headings)
    stamp = "D:" + (release["published"] or release["candidateDate"]).replace("-", "") + "070000-05'00'"
    published = (f"published {long_date(release['published'])}" if release["published"]
                 else "publication pending release authorization")
    cutoff = long_date(release["evidenceCutoff"])
    filings = long_date(release["filingsReviewedThrough"])
    writer.add_metadata({
        "/Title": release["title"],
        "/Author": release["author"],
        "/Subject": (f"Stratellar research {release['identifier']}, version {release['version']}, "
                     f"{published} ({release['category']}). Research and writing by {release['author']}. "
                     f"Publisher {release['publisher']}. Evidence cutoff {cutoff}; "
                     f"SEC filings reviewed through {filings}."),
        "/Keywords": (f"Stratellar; {release['identifier']}; MP Materials; 10X; construction finance; "
                      "equity offering; revolving credit facility; covenants; Department of Defense"),
        "/Creator": "Stratellar",
        "/CreationDate": stamp,
        "/ModDate": stamp,
    })
    prefs = writer._root_object.get("/ViewerPreferences")  # noqa: SLF001
    prefs = prefs.get_object() if prefs is not None else DictionaryObject()
    prefs[NameObject("/DisplayDocTitle")] = BooleanObject(True)
    writer._root_object[NameObject("/ViewerPreferences")] = prefs  # noqa: SLF001
    tmp = pdf_path.with_suffix(".tmp.pdf")
    with open(tmp, "wb") as fh:
        writer.write(fh)
    tmp.replace(pdf_path)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--html", type=Path, help="also keep the print HTML at this path")
    ap.add_argument("--pdf", type=Path, default=PDF_OUT)
    args = ap.parse_args()

    meta, body = parse_frontmatter(MANUSCRIPT.read_text(encoding="utf-8"))
    release = json.loads(RELEASE.read_text(encoding="utf-8"))
    checks = {
        "title": release["title"], "identifier": release["identifier"], "category": release["category"],
        "author": release["author"], "publisher": release["publisher"], "version": release["version"],
        "published": release["published"] or PENDING.lower(),
        "evidence_cutoff": long_date(release["evidenceCutoff"]),
        "filings_reviewed_through": long_date(release["filingsReviewedThrough"]),
    }
    for k, v in checks.items():
        if meta.get(k) != v:
            sys.exit(f"Front matter {k}={meta.get(k)!r} disagrees with release.json ({v!r}).")
    urls = {s["id"]: s["url"] for s in json.loads(SOURCES.read_text(encoding="utf-8"))}

    for pat in FORBIDDEN:
        hit = re.search(pat, MANUSCRIPT.read_text(encoding="utf-8"), flags=re.I)
        if hit:
            sys.exit(f"Manuscript uses {hit.group(0)!r}: American spelling and the retired phrases list apply.")
    blocks = parse_blocks(body)
    n_ex = sum(1 for k, _ in blocks if k == "exhibit")
    if n_ex != EXPECTED_EXHIBITS:
        sys.exit(f"Expected {EXPECTED_EXHIBITS} exhibits, found {n_ex}.")
    h1 = [v for k, v in blocks if k == "h1"]
    h2 = [v for k, v in blocks if k == "h2"]
    if h1 != [release["title"]]:
        sys.exit(f"Expected one H1 equal to the release title, found {h1}.")
    if len(h2) != EXPECTED_H2 or h2[-1] != "Sources":
        sys.exit(f"Expected {EXPECTED_H2} sections ending in Sources, found {len(h2)}.")
    src_items = [v for k, v in blocks if k == "ol"][-1]
    if len(src_items) != EXPECTED_SOURCES:  # type: ignore[arg-type]
        sys.exit(f"Expected {EXPECTED_SOURCES} sources, found {len(src_items)}.")  # type: ignore[arg-type]
    for k, v in blocks:
        for sid in CITE.findall(json.dumps(v)):
            if f"S{sid}" not in urls:
                sys.exit(f"Citation S{sid} has no entry in sources.json.")

    page = build_html(meta, release, blocks, urls)
    with tempfile.TemporaryDirectory() as tmp:
        html_path = Path(tmp) / "report.html"
        html_path.write_text(page, encoding="utf-8")
        if args.html:
            args.html.write_text(page, encoding="utf-8")
        print_pdf(html_path, args.pdf)
    # Outline entries in document order: H1, H2s, and each exhibit title (an H3 under its section).
    outline = [v if k in ("h1", "h2") else v[1]["title"] for k, v in blocks  # type: ignore[index]
               if k in ("h1", "h2", "exhibit")]
    write_metadata(args.pdf, release, [smart_quotes(h) for h in outline])  # type: ignore[arg-type]
    print(f"Wrote {args.pdf}")


if __name__ == "__main__":
    main()
