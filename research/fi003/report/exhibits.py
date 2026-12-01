"""Native exhibits for the FI003 written report.

Each exhibit is drawn as inline SVG (or, for the alternatives matrix, an HTML table) with live
Archivo text, so the printed PDF keeps the type selectable and embedded. Values and in-chart
labels come from the same files the deck is built from, never from this module:

    research/fi003/presentation/fi003-deck-spec.json   chronology, bridge, revolver, credit pathway
    research/fi003/presentation/fi003-bespoke.json     alternatives matrix, covenant milestones
    research/fi003/exhibits/liquidity_bridge.csv       cross-check of the bridge values
    research/fi003/exhibits/revolver_snapshots.csv     cross-check of the revolver values

Titles, subtitles, alternative text, notes and source lines are written in the manuscript and
passed in. This module adds only chart furniture: axis ticks, units and legend keys. Every drawing is true to scale where it has a scale; the build stops if a bridge does
not reconcile or a revolver snapshot does not sum to its commitment.

Geometry is in points: the SVG viewBox is the 6.7 in text width (482 pt) and the figure is set
at that width, so one unit prints as one point.
"""
from __future__ import annotations

import csv
import html
import json
import sys
from datetime import date
from decimal import ROUND_HALF_UP, Decimal
from pathlib import Path

HERE = Path(__file__).resolve().parent
FI003 = HERE.parent
SPEC = FI003 / "presentation" / "fi003-deck-spec.json"
BESPOKE = FI003 / "presentation" / "fi003-bespoke.json"
BRIDGE_CSV = FI003 / "exhibits" / "liquidity_bridge.csv"
REVOLVER_CSV = FI003 / "exhibits" / "revolver_snapshots.csv"

W = 482.0
FONT = "Archivo"
EXHIBIT_IDS = ("chronology", "revolver", "credit-pathway", "liquidity-bridge", "alternatives",
               "covenant-timeline")


def _esc(s: str) -> str:
    return html.escape(s, quote=False)


def _spec_slide(pattern_or_title: str) -> dict:
    slides = json.loads(SPEC.read_text(encoding="utf-8"))["slides"]
    for s in slides:
        if s["pattern"] == pattern_or_title or s["exhibit"]["title"].startswith(pattern_or_title):
            return s["exhibit"]
    sys.exit(f"Deck spec has no slide for {pattern_or_title!r}.")


def _bespoke(n: str) -> dict:
    return json.loads(BESPOKE.read_text(encoding="utf-8"))["slides"][n]


def _text(x: float, y: float, s: str, *, size: float = 7.6, weight: int = 400, fill: str,
          anchor: str = "start", cls: str = "") -> str:
    c = f' class="{cls}"' if cls else ""
    return (f'<text x="{x:.1f}" y="{y:.1f}" font-family="{FONT}" font-size="{size}" '
            f'font-weight="{weight}" fill="{fill}" text-anchor="{anchor}"{c}>{_esc(s)}</text>')


def _svg(height: float, body: str, title: str, alt: str) -> str:
    return (f'<svg class="exhibit-svg" role="img" viewBox="0 0 {W:.0f} {height:.0f}" '
            f'width="{W:.0f}pt" height="{height:.0f}pt" xmlns="http://www.w3.org/2000/svg" '
            f'aria-label="{html.escape(alt)}"><title>{_esc(title)}</title><desc>{_esc(alt)}</desc>{body}</svg>')


def _half_up(v: float, dp: int = 1) -> str:
    """Round half away from zero on the decimal value as written (420.25 -> 420.3), matching the deck."""
    q = Decimal(str(v)).quantize(Decimal(1).scaleb(-dp), rounding=ROUND_HALF_UP)
    return f"{q:,}"


def _money(v: float, dp: int = 0) -> str:
    return f"${_half_up(v, dp)}m"


# ---------------------------------------------------------------------------
# 1. Chronology, July-August 2025 (deck slide 3 swimlane)
# ---------------------------------------------------------------------------

def chronology(C: dict, title: str, alt: str) -> str:
    data = _spec_slide("swimlane")["data"]
    d0, d1 = date(2025, 7, 1), date(2025, 8, 31)
    x0, x1 = 176.0, 474.0
    per_day = (x1 - x0) / (d1 - d0).days

    def x(iso: str) -> float:
        return x0 + (date.fromisoformat(iso) - d0).days * per_day

    lane_h, top = 31.0, 8.0
    parts = []
    for n, lane in enumerate(data["lanes"]):
        y = top + n * lane_h
        cy = y + lane_h / 2
        if n:
            parts.append(f'<line x1="0" y1="{y:.1f}" x2="{W:.0f}" y2="{y:.1f}" stroke="{C["border"]}" stroke-width="0.5"/>')
        parts.append(_text(0, cy + 2.7, lane["name"], size=7.8, weight=500, fill=C["graphite"]))
        for it in lane["items"]:
            if it["type"] == "point":
                px = x(it["date"])
                parts.append(f'<circle cx="{px:.1f}" cy="{cy:.1f}" r="3.3" fill="{C["malachite"]}"/>')
                right = px < 380
                parts.append(_text(px + (7 if right else -7), cy + 2.7, it["label"], size=7.6,
                                   fill=C["graphite"], anchor="start" if right else "end"))
            else:
                a, b = x(it["start"]), x(it["end"])
                parts.append(f'<rect x="{a:.1f}" y="{cy - 6.5:.1f}" width="{b - a:.1f}" height="13" '
                             f'fill="{C["elevated"]}" stroke="{C["hematite"]}" stroke-width="0.75"/>')
                parts.append(f'<line x1="{b:.1f}" y1="{cy - 9:.1f}" x2="{b:.1f}" y2="{cy + 9:.1f}" '
                             f'stroke="{C["hematite"]}" stroke-width="1.5"/>')
                parts.append(_text(b - 6, cy + 2.6, it["label"], size=7.4, weight=500,
                                   fill=C["hematite"], anchor="end"))
    axis_y = top + len(data["lanes"]) * lane_h + 4
    parts.append(f'<line x1="{x0:.1f}" y1="{axis_y:.1f}" x2="{x1:.1f}" y2="{axis_y:.1f}" stroke="{C["graphite"]}" stroke-width="0.75"/>')
    for iso, lab, anchor in (("2025-07-01", "1 Jul 2025", "start"), ("2025-08-01", "1 Aug", "middle"),
                             ("2025-08-31", "31 Aug", "end")):
        tx = x(iso)
        parts.append(f'<line x1="{tx:.1f}" y1="{top:.1f}" x2="{tx:.1f}" y2="{axis_y + 3:.1f}" '
                     f'stroke="{C["borderStrong"]}" stroke-width="0.5" stroke-dasharray="1.5 2"/>')
        parts.append(_text(tx, axis_y + 12, lab, size=7.2, fill=C["slate"], anchor=anchor))
    return _svg(axis_y + 16, "".join(parts), title, alt)


# ---------------------------------------------------------------------------
# 2. Revolver utilization (deck slide 11 stacked bar)
# ---------------------------------------------------------------------------

def revolver(C: dict, title: str, alt: str) -> str:
    ex = _spec_slide("stacked-bar")["data"]
    with REVOLVER_CSV.open(newline="", encoding="utf-8") as fh:
        snaps = list(csv.DictReader(fh))
    if len(snaps) != len(ex["rows"]):
        sys.exit("Revolver snapshots differ between the deck spec and the exhibit CSV.")
    for row, s in zip(ex["rows"], snaps):
        lc, rem = row["values"]
        commit, loans = Decimal(s["commitment_usd_m"]), Decimal(s["loan_draws_usd_m"])
        if (Decimal(str(lc)), Decimal(str(rem))) != (Decimal(s["lc_exposure_implied_usd_m"]),
                                                     Decimal(s["remaining_capacity_usd_m"])):
            sys.exit(f"Revolver {row['label']}: deck spec and CSV disagree.")
        if Decimal(str(lc)) + Decimal(str(rem)) + loans != commit:
            sys.exit(f"Revolver {row['label']}: components do not sum to the commitment.")
    commit = float(snaps[0]["commitment_usd_m"])
    x0, x1 = 64.0, 474.0
    k = (x1 - x0) / commit
    legend_y, top, bar_h, gap = 9.0, 40.0, 22.0, 13.0
    lc_name, rem_name = ex["components"]
    parts = [
        f'<rect x="0" y="{legend_y - 7:.1f}" width="9" height="9" fill="{C["malachite"]}"/>',
        _text(14, legend_y + 0.8, lc_name, size=7.6, fill=C["graphite"]),
        f'<rect x="196" y="{legend_y - 7:.1f}" width="9" height="9" fill="{C["chalk"]}" stroke="{C["borderStrong"]}" stroke-width="0.75"/>',
        _text(210, legend_y + 0.8, rem_name, size=7.6, fill=C["graphite"]),
    ]
    sub_x = x0 + 200 * k
    bottom = top + len(ex["rows"]) * (bar_h + gap) - gap
    parts.append(f'<line x1="{sub_x:.1f}" y1="{top - 9:.1f}" x2="{sub_x:.1f}" y2="{bottom + 4:.1f}" '
                 f'stroke="{C["graphite"]}" stroke-width="0.75" stroke-dasharray="2.5 2"/>')
    parts.append(_text(sub_x - 4, top - 12, "Letter-of-credit sublimit, $200m", size=7.2,
                       fill=C["slate"], anchor="end"))
    for n, row in enumerate(ex["rows"]):
        lc, rem = row["values"]
        y = top + n * (bar_h + gap)
        parts.append(_text(0, y + bar_h / 2 + 2.8, row["label"], size=7.8, weight=500, fill=C["graphite"]))
        parts.append(f'<rect x="{x0:.1f}" y="{y:.1f}" width="{lc * k:.1f}" height="{bar_h}" fill="{C["malachite"]}"/>')
        parts.append(f'<rect x="{x0 + lc * k:.1f}" y="{y:.1f}" width="{rem * k:.1f}" height="{bar_h}" '
                     f'fill="{C["chalk"]}" stroke="{C["borderStrong"]}" stroke-width="0.75"/>')
        parts.append(_text(x0 + 6, y + bar_h / 2 + 2.8, _money(lc), size=7.8, weight=600, fill=C["chalk"]))
        parts.append(_text(x1 - 6, y + bar_h / 2 + 2.8, _money(rem), size=7.8, weight=600,
                           fill=C["graphite"], anchor="end"))
    axis_y = bottom + 8
    parts.append(f'<line x1="{x0:.1f}" y1="{axis_y:.1f}" x2="{x1:.1f}" y2="{axis_y:.1f}" stroke="{C["graphite"]}" stroke-width="0.75"/>')
    for v in (0, 100, 200, 275):
        tx = x0 + v * k
        parts.append(f'<line x1="{tx:.1f}" y1="{axis_y:.1f}" x2="{tx:.1f}" y2="{axis_y + 3:.1f}" stroke="{C["graphite"]}" stroke-width="0.75"/>')
        lab = "$275m commitment" if v == 275 else f"${v}m"
        parts.append(_text(tx, axis_y + 12, lab, size=7.2, fill=C["slate"],
                           anchor="end" if v == 275 else "middle"))
    return _svg(axis_y + 16, "".join(parts), title, alt)


# ---------------------------------------------------------------------------
# 3. Credit pathway (deck slide 12 state diagram)
# ---------------------------------------------------------------------------

def _wrap(s: str, width_chars: int) -> list[str]:
    words, lines, cur = s.split(), [], ""
    for w in words:
        if cur and len(cur) + 1 + len(w) > width_chars:
            lines.append(cur)
            cur = w
        else:
            cur = f"{cur} {w}".strip()
    return lines + [cur]


def credit_pathway(C: dict, title: str, alt: str) -> str:
    data = _spec_slide("state-diagram")["data"]
    states = {s["id"]: s for s in data["states"]}
    tr = {(t["from"], t["to"]): t["label"] for t in data["transitions"]}
    expected = {("available", "default"), ("default", "available"), ("default", "eod"),
                ("available", "termright"), ("termright", "eod"), ("eod", "remedies")}
    if set(tr) != expected or set(states) != {"available", "default", "termright", "eod", "remedies"}:
        sys.exit("The credit-pathway states or transitions changed; review the report layout.")
    bw, bh = 196.0, 40.0
    lx, rx = 30.0, W - bw   # left column, right column
    rows = {"available": (lx, 0.0), "default": (lx, 96.0), "termright": (rx, 96.0),
            "eod": (lx, 192.0), "remedies": (lx, 284.0)}
    style = {
        "available": (C["tint"], C["malachite"], C["malachite"]),
        "default": (C["chalk"], C["ochre"], C["graphite"]),
        "termright": (C["chalk"], C["borderStrong"], C["graphite"]),
        "eod": (C["chalk"], C["hematite"], C["hematite"]),
        "remedies": (C["chalk"], C["hematite"], C["graphite"]),
    }
    parts = [f'<defs><marker id="ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" '
             f'orient="auto-start-reverse"><path d="M0 0L8 4L0 8Z" fill="{C["graphite"]}"/></marker></defs>']
    for sid, (bx, by) in rows.items():
        fill, stroke, head = style[sid]
        dash = ' stroke-dasharray="3 2"' if sid == "termright" else ""
        parts.append(f'<rect x="{bx:.1f}" y="{by + 1:.1f}" width="{bw:.1f}" height="{bh:.1f}" fill="{fill}" '
                     f'stroke="{stroke}" stroke-width="{1.1 if sid in ("available", "eod") else 0.8}"{dash}/>')
        parts.append(_text(bx + 9, by + 16.5, states[sid]["label"], size=8.2, weight=600, fill=head))
        parts.append(_text(bx + 9, by + 30.5, states[sid]["note"], size=7.2, fill=C["slate"]))

    def arrow(d: str) -> str:
        return (f'<path d="{d}" fill="none" stroke="{C["graphite"]}" stroke-width="0.8" '
                f'marker-end="url(#ah)"/>')

    def label(x: float, y: float, s: str, chars: int, anchor: str = "start") -> str:
        out = []
        for i, line in enumerate(_wrap(s, chars)):
            out.append(_text(x, y + i * 9.4, line, size=7.3, fill=C["graphite"], anchor=anchor))
        return "".join(out)

    top_y, mid_y = rows["available"][1] + bh + 1, rows["default"][1] + 1
    down_x, up_x = lx + 140, lx + 56
    parts.append(arrow(f"M{down_x} {top_y}V{mid_y - 1}"))
    parts.append(label(down_x + 7, top_y + 20, tr[("available", "default")], 22))
    parts.append(arrow(f"M{up_x} {mid_y}V{top_y + 1}"))
    parts.append(label(up_x - 7, top_y + 15, tr[("default", "available")], 15, anchor="end"))
    # available -> termination right: out of the right edge, across, then down
    ay = rows["available"][1] + 1 + bh / 2
    tx = rx + bw / 2
    parts.append(arrow(f"M{lx + bw} {ay}H{tx}V{mid_y - 1}"))
    parts.append(label(lx + bw + 10, ay - 6, tr[("available", "termright")], 60))
    # default -> event of default
    d_bottom, e_top = rows["default"][1] + 1 + bh, rows["eod"][1] + 1
    cx = lx + bw / 2
    parts.append(arrow(f"M{cx} {d_bottom}V{e_top - 1}"))
    parts.append(label(cx + 8, d_bottom + 20, tr[("default", "eod")], 26))
    # termination right -> event of default: down, then left into the event-of-default box
    ey = rows["eod"][1] + 1 + bh / 2
    parts.append(arrow(f"M{tx} {rows['termright'][1] + 1 + bh}V{ey}H{lx + bw + 1}"))
    parts.append(label(tx + 8, d_bottom + 20, tr[("termright", "eod")], 24))
    # event of default -> remedies
    e_bottom, r_top = rows["eod"][1] + 1 + bh, rows["remedies"][1] + 1
    parts.append(arrow(f"M{cx} {e_bottom}V{r_top - 1}"))
    parts.append(label(cx + 8, e_bottom + 28, tr[("eod", "remedies")], 20))
    return _svg(rows["remedies"][1] + bh + 4, "".join(parts), title, alt)


# ---------------------------------------------------------------------------
# 4. Liquidity bridge (deck slide 10 waterfall)
# ---------------------------------------------------------------------------

def liquidity_bridge(C: dict, title: str, alt: str) -> str:
    ex = _spec_slide("waterfall")["data"]
    start, end, steps = ex["start"]["value"], ex["end"]["value"], ex["steps"]
    total = Decimal(str(start)) + sum(Decimal(str(s["delta"])) for s in steps)
    if total != Decimal(str(end)):
        sys.exit(f"Liquidity bridge does not reconcile: {total} != {end}.")
    with BRIDGE_CSV.open(newline="", encoding="utf-8") as fh:
        csv_vals = [Decimal(r["usd_m"]) for r in csv.DictReader(fh) if "residual" not in r["measure"].lower()]
    spec_vals = [Decimal(str(start))] + [Decimal(str(s["delta"])) for s in steps] + [Decimal(str(end))]
    if csv_vals != spec_vals:
        sys.exit("Liquidity bridge values differ between the deck spec and the exhibit CSV.")
    rows = [(ex["start"]["label"], 0.0, start, "total")]
    run = start
    for s in steps:
        a, b = run, run + s["delta"]
        rows.append((s["label"], min(a, b), max(a, b), "neg" if s["delta"] < 0 else "pos"))
        run = b
    rows.append((ex["end"]["label"], 0.0, end, "total"))
    x0, x1, vmax = 168.0, 430.0, 1900.0
    k = (x1 - x0) / vmax
    row_h, bar_h, top = 21.0, 11.0, 4.0
    colour = {"total": C["graphite"], "neg": C["hematite"], "pos": C["malachite"]}
    parts = []
    prev_edge = None
    for n, (lab, lo, hi, kind) in enumerate(rows):
        y = top + n * row_h
        cy = y + row_h / 2
        parts.append(_text(0, cy + 2.7, lab, size=7.8, weight=600 if kind == "total" else 400, fill=C["graphite"]))
        w = max((hi - lo) * k, 0.6)
        parts.append(f'<rect x="{x0 + lo * k:.2f}" y="{cy - bar_h / 2:.1f}" width="{w:.2f}" height="{bar_h}" fill="{colour[kind]}"/>')
        if prev_edge is not None:
            parts.append(f'<line x1="{x0 + prev_edge * k:.2f}" y1="{cy - row_h + bar_h / 2:.1f}" x2="{x0 + prev_edge * k:.2f}" '
                         f'y2="{cy - bar_h / 2:.1f}" stroke="{C["slate"]}" stroke-width="0.5" stroke-dasharray="1.5 1.5"/>')
        if kind == "total":
            val = _half_up(hi)
            prev_edge = hi
        else:
            delta = steps[n - 1]["delta"]
            val = ("+" if delta > 0 else "−") + _half_up(abs(delta))
            prev_edge = hi if delta > 0 else lo
        parts.append(_text(W, cy + 2.7, val, size=7.8, weight=600 if kind == "total" else 500,
                           fill=colour[kind], anchor="end", cls="tnum"))
        if n < len(rows) - 1:
            parts.append(f'<line x1="0" y1="{y + row_h:.1f}" x2="{W:.0f}" y2="{y + row_h:.1f}" stroke="{C["border"]}" stroke-width="0.4"/>')
    axis_y = top + len(rows) * row_h + 4
    parts.append(f'<line x1="{x0:.1f}" y1="{axis_y:.1f}" x2="{x1:.1f}" y2="{axis_y:.1f}" stroke="{C["graphite"]}" stroke-width="0.75"/>')
    for v in (0, 500, 1000, 1500):
        tx = x0 + v * k
        parts.append(f'<line x1="{tx:.1f}" y1="{axis_y:.1f}" x2="{tx:.1f}" y2="{axis_y + 3:.1f}" stroke="{C["graphite"]}" stroke-width="0.75"/>')
        parts.append(_text(tx, axis_y + 12, f"{v:,}", size=7.2, fill=C["slate"], anchor="middle"))
    parts.append(_text(W, axis_y + 12, "USD millions", size=7.2, fill=C["slate"], anchor="end"))
    return _svg(axis_y + 16, "".join(parts), title, alt)


# ---------------------------------------------------------------------------
# 5. Financing alternatives (deck slide 7 matrix), an HTML table
# ---------------------------------------------------------------------------

def alternatives(C: dict, title: str, alt: str) -> str:  # noqa: ARG001 - signature shared
    m = _bespoke("7")
    head = '<th scope="col" class="mx-corner"><span class="sr">Criterion</span></th>' + "".join(
        f'<th scope="col">{_esc(c)}</th>' for c in m["columns"])
    body = []
    for r in m["rows"]:
        cells = "".join(
            f'<td{" class=\"undisc\"" if "ndisclosed" in v else ""}>{_esc(v)}</td>' for v in r[1:])
        body.append(f'<tr><th scope="row">{_esc(r[0])}</th>{cells}</tr>')
    return (f'<table class="matrix"><colgroup><col class="mx-crit">'
            f'<col><col><col></colgroup><thead><tr>{head}</tr></thead><tbody>{"".join(body)}</tbody></table>')


# ---------------------------------------------------------------------------
# 6. Covenant transition (deck slide 13 timeline)
# ---------------------------------------------------------------------------

def covenant_timeline(C: dict, title: str, alt: str) -> str:
    t = _bespoke("13")
    ms, phases = t["milestones"], t["phases"]
    row_h, top = 27.0, 6.0
    spine_x, when_x, label_x, band_x = 150.0, 140.0, 164.0, 0.0
    parts = []
    ys = [top + i * row_h + row_h / 2 for i in range(len(ms))]
    phase_fill = [C["elevated"], C["tint"]]
    for n, ph in enumerate(phases):
        a = ys[ph["from"]] - row_h / 2 + 2
        b = ys[ph["to"]] + row_h / 2 - 2
        parts.append(f'<rect x="{band_x}" y="{a:.1f}" width="4" height="{b - a:.1f}" '
                     f'fill="{C["ochre"] if n == 0 else C["malachite"]}"/>')
        for i, line in enumerate(_wrap(ph["label"], 15)):
            parts.append(_text(band_x + 10, a + 9 + i * 9.4, line, size=7.3, weight=600,
                               fill=C["ochre"] if n == 0 else C["malachite"]))
        _ = phase_fill
    parts.append(f'<line x1="{spine_x}" y1="{ys[0]:.1f}" x2="{spine_x}" y2="{ys[-1]:.1f}" '
                 f'stroke="{C["borderStrong"]}" stroke-width="1"/>')
    for y, m in zip(ys, ms):
        kind = m["kind"]
        if kind == "contractual":
            mark = f'<circle cx="{spine_x}" cy="{y:.1f}" r="3.6" fill="{C["graphite"]}"/>'
        elif kind == "conditional":
            mark = (f'<circle cx="{spine_x}" cy="{y:.1f}" r="3.6" fill="{C["plaster"]}" stroke="{C["graphite"]}" '
                    f'stroke-width="0.9" stroke-dasharray="1.6 1.2"/>')
        elif kind == "floor":
            mark = f'<rect x="{spine_x - 3.4:.1f}" y="{y - 3.4:.1f}" width="6.8" height="6.8" fill="{C["ochre"]}"/>'
        else:
            mark = (f'<circle cx="{spine_x}" cy="{y:.1f}" r="3.6" fill="{C["plaster"]}" stroke="{C["malachite"]}" '
                    f'stroke-width="1.2"/>')
        parts.append(mark)
        parts.append(_text(when_x, y + 2.7, m["when"], size=7.8, weight=600, fill=C["graphite"], anchor="end"))
        parts.append(_text(label_x, y + 2.7, m["label"], size=7.8, fill=C["graphite"]))
    legend_y = ys[-1] + row_h / 2 + 12
    items = [("floor", "Cash floor"), ("expected", "Expected, on ordinary filing timing"),
             ("conditional", "Conditional"), ("contractual", "Contractual date")]
    lx = 4.0  # legend starts at the left edge so all four keys fit the 482pt measure
    for kind, lab in items:
        if kind == "floor":
            parts.append(f'<rect x="{lx - 3:.1f}" y="{legend_y - 6:.1f}" width="6" height="6" fill="{C["ochre"]}"/>')
        elif kind == "contractual":
            parts.append(f'<circle cx="{lx}" cy="{legend_y - 3:.1f}" r="3.1" fill="{C["graphite"]}"/>')
        elif kind == "conditional":
            parts.append(f'<circle cx="{lx}" cy="{legend_y - 3:.1f}" r="3.1" fill="{C["plaster"]}" stroke="{C["graphite"]}" stroke-width="0.9" stroke-dasharray="1.6 1.2"/>')
        else:
            parts.append(f'<circle cx="{lx}" cy="{legend_y - 3:.1f}" r="3.1" fill="{C["plaster"]}" stroke="{C["malachite"]}" stroke-width="1.2"/>')
        parts.append(_text(lx + 7, legend_y, lab, size=7.1, fill=C["slate"]))
        lx += 9 + len(lab) * 3.75 + 14
    return _svg(legend_y + 5, "".join(parts), title, alt)


DRAW = {
    "chronology": chronology, "revolver": revolver, "credit-pathway": credit_pathway,
    "liquidity-bridge": liquidity_bridge, "alternatives": alternatives,
    "covenant-timeline": covenant_timeline,
}
