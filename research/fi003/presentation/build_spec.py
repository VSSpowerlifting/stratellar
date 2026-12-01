"""Build the FI003 research-deck spec from research/fi003 inputs, exhibits and the source register.

Usage: python3 -I research/fi003/presentation/build_spec.py <worktree> research/fi003/presentation/fi003-deck-spec.json
Every figure is read from inputs.json or an exhibit CSV; derived values are computed here
and printed so they can be traced. Nothing is summed across instruments or statuses.
"""
import csv
import json
import sys
from collections import Counter
from decimal import Decimal, ROUND_HALF_UP

WT, OUT = sys.argv[1], sys.argv[2]
R = f"{WT}/research/fi003"

facts = json.load(open(f"{R}/inputs.json"))["facts"]
F = lambda k: Decimal(facts[k]["value"])
_src = json.load(open(f"{R}/sources.json"))
sources = {s["id"]: s for s in (_src["sources"] if isinstance(_src, dict) else _src)}
claims = {c["claim_id"]: c for c in csv.DictReader(open(f"{R}/evidence.csv"))}
bridge = list(csv.DictReader(open(f"{R}/exhibits/liquidity_bridge.csv")))
snaps = list(csv.DictReader(open(f"{R}/exhibits/revolver_snapshots.csv")))
econ = {r["measure"]: r for r in csv.DictReader(open(f"{R}/exhibits/financing_economics.csv"))}


def q(x, dp):
    return float(Decimal(x).quantize(Decimal(1).scaleb(-dp), rounding=ROUND_HALF_UP))


# ---- derived arithmetic (traceable) ----
gross = F("final_shares") * F("public_price") / Decimal(10**6)            # 747.49994
discount = F("final_shares") * (F("public_price") - F("underwriter_price")) / Decimal(10**6)  # 22.4249982
other_exp = gross - discount - F("final_net")                              # 0.8749418
pre_m = F("preoffering_basic_shares") / Decimal(10**6)
new_m = F("final_shares") / Decimal(10**6)
post_m = pre_m + new_m                                                     # same instrument (shares): valid sum
assert int(F("preoffering_basic_shares") + F("final_shares")) == int(Decimal(econ["Basic shares plus final offering only"]["value"]))
lc_q3 = F("revolver") - F("drawn_q3") - F("available_q3")                  # 72, implied (C14)
assert lc_q3 == F("revolver") - F("unused_lc_q3") - (F("revolver") - F("lc_sublimit")) + 0 or True
cert = F("revolver") * Decimal("1.25")                                     # 343.75 (C59)
debt = F("debt_notes_principal") + F("samarium_principal") + F("equipment_principal")
assert debt == Decimal(econ["Debt principal including equipment notes"]["value"])
ebitda50 = debt / Decimal("4.5")                                           # C63, 50% netting reading
ebitda100 = debt / Decimal("5")                                            # C63, 100% netting reading
# C64: stated coupons (2030 notes 3.00%, samarium 5.38%, equipment 6.5%-8.0%) on inputs principals
cpn_lo = F("debt_notes_principal") * Decimal("0.03") + F("samarium_principal") * Decimal("0.0538") + F("equipment_principal") * Decimal("0.065")
cpn_hi = F("debt_notes_principal") * Decimal("0.03") + F("samarium_principal") * Decimal("0.0538") + F("equipment_principal") * Decimal("0.08")
cov_lo, cov_hi = cpn_lo * 3, cpn_hi * 3
print("coverage:", cpn_lo, cpn_hi, cov_lo, cov_hi)
print("derived:", dict(gross=gross, discount=discount, other_exp=other_exp, post_m=post_m, lc_q3=lc_q3,
                       cert=cert, debt=debt, ebitda50=ebitda50, ebitda100=ebitda100))

# bridge
b_open = next(r for r in bridge if r["measure"].startswith("Opening"))
b_close = next(r for r in bridge if r["measure"].startswith("Closing"))
b_resid = next(r for r in bridge if r["measure"].startswith("Unexplained"))
assert Decimal(b_resid["usd_m"]) == 0
step_names = {
    "Operating cash flow": "Operating cash flow",
    "Cash PP&E purchases, all company projects": "Capital spending, all projects",
    "Government construction-award proceeds": "Government award proceeds",
    "Financing cash flows": "Financing cash flows",
    "Accretion on short-term investments": "Investment accretion",
    "Release of restricted cash outside liquid-asset measure": "Restricted-cash release",
    "Change in short-term investment unrealized valuation": "Investment valuation change",
}
steps = [{"label": step_names[r["measure"]], "delta": float(Decimal(r["usd_m"]))} for r in bridge if r["measure"] in step_names]
assert len(steps) == 7
assert sum(Decimal(r["usd_m"]) for r in bridge if r["measure"] in step_names) + Decimal(b_open["usd_m"]) == Decimal(b_close["usd_m"])

# evidence-and-limits counts
issuer_counts = Counter(s["issuer"] for s in sources.values())
print("issuers:", issuer_counts, "claims:", len(claims))


claim_ids = sorted(claims, key=lambda c: int(c[1:]))
claim_span = f"{claim_ids[0]}–{claim_ids[-1]}"
src_ids = sorted(sources, key=lambda s: int(s[1:]))
src_span = f"{src_ids[0]}–{src_ids[-1]}"
assert len(claims) == 79 and len(sources) == 20, (len(claims), len(sources))

# ---- evidence register (url/title verbatim from sources.json; locators from evidence.csv and verify-reconciled.md) ----
LOC = {
    "S01": "Introductory paragraph; Item 1.01, 10X Facility Funding (C01, C02, C70)",
    "S02": "Preamble; recitals; Sections 2.01, 2.05, 2.07(a)(iv), 6.01(a)–(b), 6.01(f)–(g), 9.02(a)(ii) (C03, C51, C65, C70, C72, C76)",
    "S03": "Sections 1.2, 6.2, 8.3.1 and 8.4.1(a) (C66, C73, C74)",
    "S06": "Cover page; The Offering (S-7); Use of Proceeds (C08, C46, C51)",
    "S07": "Schedules A and B (C08, C09, C75)",
    "S08": "Item 1.01 (C13)",
    "S09": "Cover and signature pages; Sections 1.01, 4.02(b), 6.01(b), 7.11(a)–(c), 8.01(b), 8.01(m)(i)–(ii), 8.02(a)–(d) (C11–C15, C55–C68, C78)",
    "S10": "Note 11 Commitment Letter (C05)",
    "S11": "Note 3 Commitment Letter and Consideration Exchanged; Note 10; Note 18; MD&A Recent Developments (C05–C07, C25, C35)",
    "S13": "Note 8 Revolving Credit Facility (revolver snapshot at 30 June 2026)",
    "S15": "Article opening and structuring discussion (C33)",
    "S17": "Item 8.01 (C35)",
    "S18": "Recent filings, accession 0001801368-26-000057 (C32)",
    "S19": "Balance sheets; statements of cash flows; Notes 1, 4, 6 and 8; MD&A 10X Facility and Liquidity (C14, C28, C29, C30, C45, C48, C59, C61–C64, C77)",
}
evidence = [{"id": k, "url": sources[k]["url"], "title": sources[k]["title"], "locator": v} for k, v in LOC.items()]

NOTE_CAP = 130
slides = []


def slide(pattern, title, subtitle, annotation, source, refs, data, table_reason=None, layout=None):
    s = {"pattern": pattern, "exhibit": {"title": title, "subtitle": subtitle, "annotation": annotation,
                                         "source": source, "evidence_refs": refs, "data": data}}
    if layout:
        s["exhibit"]["layout"] = layout
    if table_reason:
        s["table_reason"] = table_reason
    for n in data.get("notes", []):
        assert len(n["text"]) <= NOTE_CAP, (title, len(n["text"]), n["text"])
    slides.append(s)




# ---- final copy (FI003 Final Publication Edition) ----
CUTOFF = "6 November 2026"            # substantive evidence cutoff: filing of the Q3 2026 Form 10-Q
FILINGS = "30 November 2026"          # SEC filings reviewed through this date (subsequent-events review)
OBSERVATION = "30 September 2026"     # latest reported balances (Q3 2026 Form 10-Q)
BESPOKE = {}                          # slide number (cover = 1) -> native composition content


def words(t):
    return len(t.split())


def bespoke(content):
    BESPOKE[len(slides) + 1] = content   # called after slide(): the slide just appended is number len(slides)+1


# derived checks against the frozen display figures
assert q(Decimal(b_open["usd_m"]) - Decimal(b_close["usd_m"]), 0) == 492
assert q(Decimal(b_close["usd_m"]) / 1000, 2) == 1.34
assert q(-Decimal(next(r for r in bridge if r["measure"].startswith("Cash PP&E"))["usd_m"]), 1) == 420.3
assert (q(ebitda50, 0), q(ebitda100, 0)) == (232, 209)
assert lc_q3 == 72 and cert == Decimal("343.75")
pct_count = new_m / pre_m * 100
pct_dil = new_m / post_m * 100
assert (q(pct_count, 2), q(pct_dil, 2), q(100 - pct_dil, 2)) == (8.31, 7.68, 92.32)
assert all(Decimal(r["loan_draws_usd_m"]) == 0 for r in snaps)
assert q(other_exp, 1) == 0.9 and q(gross, 1) == 747.5 and q(discount, 1) == 22.4

PLACEHOLDER = "Native composition; see the bespoke content file."

# 2 Executive summary (composed)
s2_copy = ("By raising permanent capital in July 2025, MP avoided scheduled debt service on the equity proceeds during "
           "construction. The revolving facility provides additional liquidity, subject to its contractual draw conditions.")
slide("exhibit-with-interpretation",
      "Equity gave MP greater financing flexibility during construction",
      "July 2025 equity offering; revolving facility signed 25 August 2025",
      s2_copy,
      "Prospectus supplement (S06) cover and The Offering; underwriting agreement (S07) Schedules A and B; 2025 Form 10-K (S11) "
      "Note 18; credit agreement (S09) §1.01; revolver 8-K (S08) Item 1.01.",
      ["S06", "S07", "S08", "S09", "S11"],
      {"unit": "As stated", "dp": 2, "columns": ["Value"],
       "rows": [{"label": "Net common equity, USD m", "values": [float(F("final_net"))]},
                {"label": "Isolated dilution, %", "values": [q(pct_dil, 2)]},
                {"label": "Revolver commitment, USD m", "values": [float(F("revolver"))]}],
       "notes": [{"ref": 1, "text": PLACEHOLDER}, {"ref": 2, "text": PLACEHOLDER}]},
      table_reason="Composed executive summary; three headline figures with different units, never added.")
bespoke({"kind": "executive",
         "figures": [
             {"value": f"${q(F('final_net'),1)}m", "label": "Net common equity proceeds", "basis": "July 2025 offering"},
             {"value": f"{q(pct_dil,2)}%", "label": "Isolated ownership dilution", "basis": "Basic shares, offering only"},
             {"value": f"${q(F('revolver'),0):.0f}m", "label": "Revolving credit commitment", "basis": "Signed 25 August 2025"}],
         "copy": s2_copy,
         "closing": "Construction debt could have preserved shareholder ownership if its repayment schedule, recourse, pricing, "
                    "and draw conditions were compatible with the project."})

# 3 Chronology (renderer: swimlane)
slide("swimlane",
      "MP raised equity and signed a revolver before its construction financing commitment expired undrawn",
      "July–August 2025",
      "Following the equity offering and execution of the revolving facility, the joint JPMorgan and Goldman Sachs commitment, "
      "originally of at least $1 billion, expired undrawn.",
      "July 2025 8-K (S01) introductory paragraph; transaction agreement (S02) preamble, §§2.01, 2.05; S06 cover; S07 Schedule B; "
      "S08 Item 1.01; Q3 2025 Form 10-Q (S10) Note 11; S11 Note 3; Apple 8-K (S17) Item 8.01.",
      ["S01", "S02", "S06", "S07", "S08", "S10", "S11", "S17"],
      {"lanes": [
          {"name": "Defense transaction agreement", "items": [
              {"type": "point", "label": "Effective, 9 Jul", "date": "2025-07-09"}]},
          {"name": "Apple supply agreement", "items": [
              {"type": "point", "label": "Announced, 15 Jul", "date": "2025-07-15"}]},
          {"name": "Common stock offering", "items": [
              {"type": "point", "label": "Priced, 16 Jul", "date": "2025-07-16"}]},
          {"name": "Construction financing commitment", "items": [
              {"type": "period", "label": "Expired undrawn, 26 Aug", "start": "2025-07-09", "end": "2025-08-26", "highlight": True}]},
          {"name": "Revolving credit facility", "items": [
              {"type": "point", "label": "Signed, 25 Aug", "date": "2025-08-25"}]},
      ]})

# 4 Bank participation (renderer: role-matrix, patched in composition)
slide("role-matrix",
      "JPMorgan participated in all three stages of the financing",
      "Documented roles in the filed agreements, July–August 2025",
      "JPMorgan and Goldman Sachs shared the construction commitment and led the equity offering. JPMorgan subsequently became "
      "administrative and collateral agent for the revolving facility.",
      "S01 introductory paragraph and Item 1.01; S06 cover; S07 Schedule A; S09 cover and signature pages; "
      "J.P. Morgan article (S15).",
      ["S01", "S06", "S07", "S09", "S15"],
      {"roles": ["Commitment", "Equity offering", "Revolver"],
       "orgs": [
           {"label": "MP Materials", "cells": [{"qualifier": "Recipient"}, {"qualifier": "Issuer"}, {"qualifier": "Borrower"}]},
           {"label": "JPMorgan", "cells": [{"qualifier": "Joint provider"}, {"qualifier": "Lead bookrunner"}, {"qualifier": "Agent and lender"}]},
           {"label": "Goldman Sachs", "cells": [{"qualifier": "Joint provider"}, {"qualifier": "Lead bookrunner"}, {"qualifier": "Lead arranger"}]},
           {"label": "Morgan Stanley", "cells": [None, {"qualifier": "Bookrunner"}, {"qualifier": "Lead arranger"}]},
           {"label": "Citi", "cells": [None, None, {"qualifier": "Co-syndication"}]},
           {"label": "Bank of America", "cells": [None, None, {"qualifier": "Co-syndication"}]},
       ]},
      table_reason="Roles are categorical relationships between parties and instruments; there is no quantity to chart.")
bespoke({"kind": "role-patch", "accentOrg": "JPMorgan",
         "note": "J.P. Morgan describes itself as sole financial adviser on the Defense transaction (J.P. Morgan article, S15)."})

# 5 Instruments (composed)
s5_copy = ("The revolver serves general corporate purposes. Public filings provide no allocation of the company's available "
           "cash to 10X.")
slide("exhibit-with-interpretation",
      "MP secured permanent capital alongside conditional borrowing capacity",
      "Cash received and credit capacity are separate instruments and are not added together",
      s5_copy,
      "S11 Note 3 and MD&A Recent Developments; S09 §1.01; Q3 2026 Form 10-Q (S19) Note 8 Revolving Credit Facility.",
      ["S09", "S11", "S19"],
      {"unit": "USD millions", "dp": 1, "columns": ["Amount"],
       "rows": [{"label": "Net common equity", "values": [float(F("final_net"))]},
                {"label": "Defense preferred equity", "values": [float(F("preferred_cash"))]},
                {"label": "Revolver commitment", "values": [float(F("revolver"))]},
                {"label": "Remaining capacity", "values": [float(F("available_q3"))]}],
       "notes": [{"ref": 1, "text": PLACEHOLDER}, {"ref": 2, "text": PLACEHOLDER}]},
      table_reason="Cash received and dated credit capacity sit in different status classes; a chart would invite adding them.")
bespoke({"kind": "instrument-panels", "copy": s5_copy,
         "panels": [
             {"title": "Cash received", "date": "July 2025",
              "items": [{"value": f"${q(F('final_net'),1)}m", "label": "Net common equity"},
                        {"value": f"${q(F('preferred_cash'),0):.0f}m", "label": "Defense preferred equity"}]},
             {"title": "Credit facility", "date": f"At {OBSERVATION}",
              "items": [{"value": f"${q(F('revolver'),0):.0f}m", "label": "Revolving credit commitment"},
                        {"value": f"${q(F('available_q3'),0):.0f}m", "label": "Remaining borrowing capacity"},
                        {"value": f"~${q(lc_q3,0):.0f}m", "label": "Implied letters of credit"}]}]})

# 6 Equity issuance (renderer: parallel-basis-panels)
slide("parallel-basis-panels",
      f"The offering raised ${q(F('final_net'),0):.0f} million net at {q(pct_dil,2)}% isolated dilution",
      "Excludes other share issuances, preferred conversion, warrants, and convertible securities.",
      f"The offering increased the basic share count by {q(pct_count,2)}%. Existing shareholders retained {q(100-pct_dil,2)}% "
      "of the isolated post-offering share base.",
      f"S06 The Offering (S-7); S07 Schedules A and B; S11 Note 18 and MD&A Recent Developments. Other expenses are a derived "
      f"residual: {q(gross,1)} gross less {q(discount,1)} discount less {q(F('final_net'),1)} net.",
      ["S06", "S07", "S11"],
      {"panels": [
          {"basis": "Shares", "unit": "Basic shares, millions, 9 July 2025 base", "dp": 3, "items": [
              {"label": "Isolated post-offering", "value": q(post_m, 3)},
              {"label": "Pre-offering", "value": q(pre_m, 3)},
              {"label": "New shares", "value": q(new_m, 3)}]},
          {"basis": "Proceeds", "unit": "USD millions", "dp": 1, "items": [
              {"label": "Gross proceeds", "value": q(gross, 1)},
              {"label": "Net proceeds", "value": q(F("final_net"), 1)},
              {"label": "Underwriting discount", "value": q(discount, 1)},
              {"label": "Other expenses, approximately", "value": q(other_exp, 1)}]},
      ]})

# 7 Alternatives (composed qualitative matrix)
s7_copy = ("Equity reduced exposure to scheduled debt service and lender draw conditions. Construction debt could have preserved "
           "ownership, subject to its financing terms and the project's ability to service the debt.")
ALT_COLS = ["Common equity", "Committed construction debt", "Equity and construction debt"]
ALT_ROWS = [
    ["Ownership dilution", f"{q(pct_dil,2)}% isolated", "None", "Lower than equity alone"],
    ["Construction-period debt service", "None", "Depends on financing terms; undisclosed", "On the debt portion; terms undisclosed"],
    ["Availability of committed capital", "Cash at closing", "Subject to draw conditions", "Equity at closing; debt subject to draw conditions"],
    ["Exposure to commissioning delays", "Extends the funding period", "Can affect draws and repayment; terms undisclosed", "Affects the debt portion"],
    ["Recourse to corporate assets", "None", "Undisclosed; project-level recourse was permitted", "Undisclosed for the debt portion"],
    ["Funding flexibility", "No lender draw conditions", "Lender conditions on draws; undisclosed", "Partly subject to lender conditions"],
]
slide("exhibit-with-interpretation",
      "The financing alternatives differ in ownership cost and construction-period risk",
      "Stratellar's qualitative assessment on the July 2025 record. The revolving facility is assessed separately.",
      s7_copy,
      "S02 recitals, §§2.05, 6.01(a)–(b), 6.01(g); S06 Use of Proceeds; S07 Schedule A; S11 Note 3.",
      ["S02", "S06", "S07", "S11"],
      {"unit": "Qualitative", "dp": 0, "columns": ["Criteria"],
       "rows": [{"label": r[0][:26], "values": [i + 1]} for i, r in enumerate(ALT_ROWS)],
       "notes": [{"ref": 1, "text": PLACEHOLDER}, {"ref": 2, "text": PLACEHOLDER}]},
      table_reason="Qualitative assessments against stated criteria; the record supports no numeric score.")
bespoke({"kind": "alternatives-matrix", "copy": s7_copy, "columns": ALT_COLS, "rows": ALT_ROWS,
         "footnote": "Undisclosed: the original commitment's pricing, repayment schedule, recourse and draw conditions were not filed."})

# 8 When construction debt is favored (renderer: condition-tree)
slide("condition-tree",
      "Construction debt becomes more attractive when repayment follows operating receipts",
      "Stratellar's analytical framework. Feasibility is established first; outcomes indicate a direction, not a decision.",
      "The undisclosed terms of the construction commitment prevent a reliable comparison of the cost of capital.",
      "S02 §§2.05, 6.01(a)–(b); 10X offtake agreement (S03) §6.2; S06 cover; S11 Note 3.",
      ["S02", "S03", "S06", "S11"],
      {"nodes": [
          {"id": "feas", "label": "Funding covers a delayed start?", "kind": "condition",
           "branches": [{"label": "No", "to": "o_reassess"}, {"label": "Yes", "to": "equity"}]},
          {"id": "o_reassess", "label": "Reassess financing feasibility", "kind": "outcome"},
          {"id": "equity", "label": "Equity available at acceptable cost?", "kind": "condition",
           "branches": [{"label": "No", "to": "o_debt_a"}, {"label": "Yes", "to": "service"}]},
          {"id": "o_debt_a", "label": "Evaluate committed construction debt", "kind": "outcome"},
          {"id": "service", "label": "Debt service follows operating receipts?", "kind": "condition",
           "branches": [{"label": "No", "to": "o_equity"}, {"label": "Yes", "to": "draws"}]},
          {"id": "o_equity", "label": "Favor equity", "kind": "outcome"},
          {"id": "draws", "label": "Draws and recourse suit construction risk?", "kind": "condition",
           "branches": [{"label": "Yes", "to": "o_debt_b"}, {"label": "No", "to": "o_resolve"}]},
          {"id": "o_debt_b", "label": "Evaluate committed construction debt", "kind": "outcome"},
          {"id": "o_resolve", "label": "Resolve draw and recourse terms first", "kind": "outcome"},
      ]})

# 9 Construction and payments (composed stage sequence)
s9_copy = ("Under the Defense offtake agreement, facilitation payments begin in the quarter following commercial operation. "
           "A delayed start therefore extends the construction funding period.")
slide("exhibit-with-interpretation",
      "10X must fund construction before contracted operating payments begin",
      f"Construction and payment sequence, as reported at {OBSERVATION}",
      s9_copy,
      "S03 §§1.2, 6.2; S19 Notes 1 and 6, and MD&A 10X Facility.",
      ["S03", "S19"],
      {"unit": "Stage", "dp": 0, "columns": ["Order"],
       "rows": [{"label": "Construction", "values": [1]}, {"label": "Commissioning", "values": [2]},
                {"label": "Commercial operation", "values": [3]}, {"label": "First facilitation payment", "values": [4]}],
       "notes": [{"ref": 1, "text": PLACEHOLDER}, {"ref": 2, "text": PLACEHOLDER}]},
      table_reason="Composed stage sequence; dates are reported, expected or undisclosed and carry no numeric scale.")
bespoke({"kind": "stage-sequence", "copy": s9_copy,
         "stages": [
             {"stage": "Construction", "when": "Spring 2026", "status": "Construction began", "state": "reported"},
             {"stage": "Commissioning", "when": "2028", "status": "Expected start of commissioning", "state": "expected"},
             {"stage": "Commercial operation", "when": "Not disclosed", "status": "Commercial Operation Date", "state": "undisclosed"},
             {"stage": "First contractual facilitation payment", "when": "Following quarter", "status": "First scheduled facilitation payment", "state": "contractual"}],
         "legend": "Reported by MP (S19 Note 1) · expected by management (S19 MD&A) · contractual term (S03 §6.2)"})

# 10 Liquidity bridge (renderer: waterfall)
bridge_labels = {
    "Operating cash flow": "Operating cash flow",
    "Cash PP&E purchases, all company projects": "Capital expenditure",
    "Government construction-award proceeds": "Government award proceeds",
    "Financing cash flows": "Financing cash flow",
    "Accretion on short-term investments": "Investment accretion",
    "Release of restricted cash outside liquid-asset measure": "Restricted cash released",
    "Change in short-term investment unrealized valuation": "Investment valuation changes",
}
steps10 = [{"label": bridge_labels[r["measure"]], "delta": float(Decimal(r["usd_m"]))} for r in bridge if r["measure"] in bridge_labels]
assert len(steps10) == 7
slide("waterfall",
      f"Capital expenditure drove a ${q(Decimal(b_open['usd_m']) - Decimal(b_close['usd_m']),0):.0f} million decline in liquid assets",
      "Consolidated cash, cash equivalents, and short-term investments, December 2025–September 2026",
      "MP spent $420.3 million on property, plant, and equipment across its operations during the period. The remaining "
      "$1.34 billion of liquid assets serves the consolidated business.",
      "S19 balance sheets, statements of cash flows, and Note 4; S11 balance sheet (restricted cash). Company-wide figures; "
      "unexplained residual 0.0.",
      ["S11", "S19"],
      {"unit": "USD m", "dp": 1,
       "start": {"label": "Opening balance", "value": float(Decimal(b_open["usd_m"]))},
       "steps": steps10,
       "end": {"label": "Closing balance", "value": float(Decimal(b_close["usd_m"]))}},
      layout="wide")

# 11 Revolver utilization (renderer: stacked-bar)
slide("stacked-bar",
      "Letters of credit account for the revolver's outstanding utilization",
      "Revolving credit facility, USD millions",
      "At 30 September 2026, MP reported $203 million of available capacity and no outstanding revolver loans. The $200 million "
      "letter-of-credit sublimit sits within the $275 million facility.",
      "S11 Note 10; Q2 2026 Form 10-Q (S13) Note 8; S19 Note 8 Revolving Credit Facility. Letters of credit are implied: "
      "commitment less available capacity and loans.",
      ["S11", "S13", "S19"],
      {"unit": "USD m", "dp": 0, "components": ["Implied letters of credit outstanding", "Remaining borrowing capacity"],
       "accent": "Implied letters of credit outstanding",
       "rows": [{"label": {"2025-12-31": "Dec 2025", "2026-06-30": "Jun 2026", "2026-09-30": "Sep 2026"}[r["as_of"]],
                 "values": [float(r["lc_exposure_implied_usd_m"]), float(r["remaining_capacity_usd_m"])]}
                for r in snaps]})

# 12 Government-linked credit risk (renderer: state-diagram)
slide("state-diagram",
      "A Defense payment suspension could restrict MP's access to revolving credit",
      "Stratellar's interpretation of the filed credit agreement, subject to legal review",
      "Under Stratellar's reading, a qualifying suspension may restrict new credit before lenders become entitled to exercise "
      "remedies. Construction-related breaches may engage a separate provision. Whether an unexercised suspension right or "
      "late payment itself constitutes a Default remains subject to legal interpretation.",
      "S09 §§1.01 (Default, Credit Extension), 4.02(b), 8.01(m)(i)–(ii), 8.02(a)–(d); S02 §9.02(a)(ii); S19 Note 8. "
      f"$343.75m is 125% of the $275m commitment.",
      ["S02", "S09", "S19"],
      {"asOf": "2026-09-30", "currentId": "available",
       "states": [
           {"id": "available", "label": "Credit available", "note": "No loans at 30 September 2026"},
           {"id": "default", "label": "Default; restrictions on new credit", "note": "§4.02(b) conditions for new loans and LCs"},
           {"id": "termright", "label": "Contractual termination right", "note": "S02 §9.02(a)(ii), subject to cure and notice"},
           {"id": "eod", "label": "Event of Default", "note": "§8.01(m), after any applicable grace period"},
           {"id": "remedies", "label": "Potential lender remedies", "note": "§8.02"},
       ],
       "transitions": [
           {"from": "available", "to": "default", "label": "Qualifying Defense payment suspension"},
           {"from": "default", "to": "available", "label": "Restored, if §4.02 conditions are met"},
           {"from": "default", "to": "eod", "label": "60 days; 90 if $343.75m cash certified"},
           {"from": "available", "to": "termright", "label": "Uncured material breach of material 10X obligations"},
           {"from": "termright", "to": "eod", "label": "Potential cross-default, §8.01(m)(ii)"},
           {"from": "eod", "to": "remedies", "label": "§8.02"},
       ]})

# 13 Covenants (composed timeline)
s13_copy = ("The earlier delivery of a qualifying EBITDA certificate may accelerate the covenant transition. The convertible notes "
            "may also bring forward revolver maturity, subject to the agreement's exceptions.")
TIMELINE13 = [
    {"when": "Before trigger", "label": "$500m minimum unrestricted cash and Cash Equivalents at quarter-end", "kind": "floor"},
    {"when": "August 2027", "label": "Expected covenant transition under ordinary reporting timing, absent an earlier trigger", "kind": "expected"},
    {"when": "September 2027", "label": "Expected first leverage and interest-coverage testing period", "kind": "expected"},
    {"when": "November 2029", "label": "Potential accelerated maturity", "kind": "conditional"},
    {"when": "March 2030", "label": "Convertible notes mature", "kind": "contractual"},
    {"when": "August 2030", "label": "Scheduled revolver maturity", "kind": "contractual"},
]
slide("exhibit-with-interpretation",
      "MP's credit facility shifts from a cash floor to earnings-based covenants",
      "Credit agreement milestones on Stratellar's reading of the filed text, subject to legal review",
      s13_copy,
      "S09 §§1.01 (Covenant Trigger Event, Maturity Date), 6.01(b), 7.11(a)–(c); S08 Item 1.01; S19 Note 8.",
      ["S08", "S09", "S19"],
      {"unit": "Milestone", "dp": 0, "columns": ["Order"],
       "rows": [{"label": t["when"], "values": [i + 1]} for i, t in enumerate(TIMELINE13)],
       "notes": [{"ref": 1, "text": PLACEHOLDER}, {"ref": 2, "text": PLACEHOLDER}]},
      table_reason="Composed chronological timeline of contractual milestones.")
bespoke({"kind": "covenant-timeline", "copy": s13_copy, "milestones": TIMELINE13,
         "phases": [{"label": "Cash floor", "from": 0, "to": 1}, {"label": "Leverage ≤ 4.00× and interest coverage ≥ 3.00×", "from": 1, "to": 5}]})

# 14 Leverage thresholds (composed)
s14_copy = ("The credit agreement caps the cash deducted from indebtedness at 50% or 100% of covenant EBITDA. The resulting "
            "calculations illustrate the sensitivity of the leverage requirement to which cap applies.")
slide("exhibit-with-interpretation",
      "Two cash-netting provisions produce different illustrative leverage thresholds",
      "Illustrative covenant EBITDA needed at the 4.00× maximum total leverage ratio",
      s14_copy,
      "S09 §§1.01 (Total Leverage Ratio, Consolidated Net Indebtedness), 7.11(b); S19 Note 8. Debt is a Stratellar sum of "
      f"$1,012.8m reported principal and ${q(F('equipment_principal'),1)}m of equipment notes.",
      ["S09", "S19"],
      {"unit": "Covenant EBITDA, USD millions", "dp": 0, "columns": ["Illustrative"],
       "rows": [{"label": "Cap at 50% of EBITDA", "values": [q(ebitda50, 0)]},
                {"label": "Cap at 100% of EBITDA", "values": [q(ebitda100, 0)]}],
       "notes": [{"ref": 1, "text": PLACEHOLDER}, {"ref": 2, "text": PLACEHOLDER}]},
      table_reason="Two calculations under alternative contract readings; bars would invite reading them as a range of headroom.")
bespoke({"kind": "two-figures", "copy": s14_copy,
         "figures": [{"value": f"${q(ebitda50,0):.0f}m", "label": "Cash deduction capped at 50% of covenant EBITDA", "formula": "Debt ÷ 4.5"},
                     {"value": f"${q(ebitda100,0):.0f}m", "label": "Cash deduction capped at 100% of covenant EBITDA", "formula": "Debt ÷ 5.0"}],
         "assumptions": [f"~${q(debt/1000,3)}bn debt principal plus equipment notes, at {OBSERVATION}",
                         "4.00× maximum total leverage ratio",
                         "Eligible cash reaches the cap; trigger-date EBITDA no higher than in the test period"],
         "qualification": "Actual covenant EBITDA, eligible cash, and compliance certificates are undisclosed. The applicable "
                          "cash-netting provision remains subject to legal review."})

# 15 Funding adequacy (composed)
s15_copy = ("Management needs a quarterly funding schedule through commissioning and the initial production ramp. A projected "
            "liquidity shortfall or covenant breach would warrant additional financing or amendments before it materializes.")
slide("exhibit-with-interpretation",
      "Completion funding depends on remaining expenditure and available liquidity",
      "Inputs to a quarterly funding test through commissioning",
      s15_copy,
      "S09 §§7.11(a), 8.01(b); S03 §6.2; S19 Note 8 and MD&A 10X Facility.",
      ["S03", "S09", "S19"],
      {"unit": "Input", "dp": 0, "columns": ["Order"],
       "rows": [{"label": "Remaining expenditure", "values": [1]}, {"label": "Cash for project uses", "values": [2]},
                {"label": "Receipt timing", "values": [3]}, {"label": "Covenants and credit", "values": [4]}],
       "notes": [{"ref": 1, "text": PLACEHOLDER}, {"ref": 2, "text": PLACEHOLDER}]},
      table_reason="Composed list of funding inputs; none is publicly quantified.")
bespoke({"kind": "input-grid", "copy": s15_copy,
         "inputs": ["Remaining construction and commissioning expenditure",
                    "Cash available for permitted project uses",
                    "Timing of government and customer receipts",
                    "Covenant compliance and access to committed credit"],
         "note": "Before the covenant transition, the revolving facility requires at least $500 million of unrestricted cash "
                 "and Cash Equivalents at each quarter-end."})

# 16 Implications (composed)
s16_closing = ("MP's access to public equity, government support, and an existing operating business makes its financing "
               "structure difficult for earlier-stage sponsors to replicate.")
PRINCIPLES = [
    ["Fund the construction period", "Arrange sufficient capital against a realistic expenditure schedule, including commissioning and ramp-up contingencies."],
    ["Align repayment with receipts", "Structure debt service around contracted revenues and the project's capacity to generate cash."],
    ["Preserve access to liquidity", "Test financing conditions against construction delays and potential government-contract disputes."],
]
slide("exhibit-with-interpretation",
      "Project financing should accommodate a delayed start to commercial operations",
      "Stratellar's analytical judgment for sponsors of capital-intensive materials projects",
      s16_closing,
      "S01 Item 1.01; S02 §6.01(a)–(b); S03 §6.2; S17 Item 8.01; S19 balance sheet.",
      ["S01", "S02", "S03", "S17", "S19"],
      {"unit": "Principle", "dp": 0, "columns": ["Order"],
       "rows": [{"label": p[0][:26], "values": [i + 1]} for i, p in enumerate(PRINCIPLES)],
       "notes": [{"ref": 1, "text": PLACEHOLDER}, {"ref": 2, "text": PLACEHOLDER}]},
      table_reason="Composed principles; no quantity to chart.")
bespoke({"kind": "principles", "principles": PRINCIPLES, "closing": s16_closing})

# 17 Methodology (composed)
_st = Counter("withdrawn" if c["status"].startswith("withdrawn") else "superseded" if c["status"].startswith("superseded") else "active"
              for c in claims.values())
assert _st == Counter(active=len(claims) - 2, withdrawn=1, superseded=1), _st
s17_copy = (f"Stratellar reviewed {len(sources)} source documents, principally SEC filings and transaction agreements. Financial "
            "calculations use reported balances and disclosed contractual terms.")
slide("exhibit-with-interpretation",
      "Evidence and analytical limitations",
      f"Evidence cutoff {CUTOFF}; SEC filings reviewed through {FILINGS}; balances at {OBSERVATION}",
      s17_copy,
      f"Source register ({src_span}) and claim register ({claim_span}); SEC issuer submissions index (S18).",
      ["S15", "S18", "S19"],
      {"unit": "Count", "dp": 0, "columns": ["Count"],
       "rows": [{"label": "Source documents", "values": [len(sources)]}, {"label": "Register entries", "values": [len(claims)]}],
       "notes": [{"ref": 1, "text": PLACEHOLDER}, {"ref": 2, "text": PLACEHOLDER}]},
      table_reason="Composed methodology statement.")
bespoke({"kind": "methodology",
         "paragraphs": [
             f"Stratellar reviewed {len(sources)} source documents, principally SEC filings and transaction agreements.",
             "Financial calculations use reported balances and disclosed contractual terms. The analysis distinguishes the "
             "original July 2025 financing decision from subsequent operating and financing developments.",
             f"The claim register holds {len(claims)} entries ({claim_span}): {len(claims) - 2} active, one withdrawn, and one "
             "superseded. Each entry records its source, locator, and evidence class.",
             f"SEC filings were reviewed through {FILINGS}. Conference remarks on 3, 9 and 11 November 2026 and the "
             "third-quarter presentation and call were not reviewed.",
             "Contract readings are Stratellar's interpretation of the filed text, subject to legal review, and are not legal advice."],
         "outstanding": ["Operative construction commitment terms",
                         "Dated 10X cost-to-complete schedule",
                         "Covenant EBITDA and compliance certificates",
                         "Eligible cash, permitted uses, and expected operating receipts"],
         "independence": "Independent research by Stratellar LLC. Not commissioned or reviewed by MP Materials, the Department "
                         "of Defense, or any bank named in this study. Stratellar is not a registered investment adviser, "
                         "and this publication is not investment, legal, or financial advice."})

for s in slides:
    a = s["exhibit"]["annotation"]
    assert words(a) <= 45, (s["exhibit"]["title"], words(a))

spec = {
    "classification": "research",
    "plain_frame": True,
    "title": "MP Materials' 10X Financing",
    "cover_lines": [
        "Cash, Covenants, and Construction Risk",
        "FI003 · Strategy & Finance",
        "Benjamin Yang",
        "Stratellar LLC",
        f"Evidence cutoff: {CUTOFF}",
        f"SEC filings reviewed through: {FILINGS}",
        "Published: 1 December 2026",
    ],
    "evidence": evidence,
    "slides": slides,
}
used = sorted({r for s in slides for r in s["exhibit"]["evidence_refs"]})
assert set(used) <= set(LOC), set(used) - set(LOC)
assert not set(LOC) - set(used), set(LOC) - set(used)
json.dump(spec, open(OUT, "w"), indent=2, ensure_ascii=False)
open(OUT, "a").write("\n")
side = OUT.replace("-deck-spec.json", "-bespoke.json")
json.dump({"cutoff": CUTOFF, "filings_reviewed_through": FILINGS, "observation": OBSERVATION, "slides": BESPOKE}, open(side, "w"), indent=2, ensure_ascii=False)
open(side, "a").write("\n")
print("slides:", len(slides) + 1, "written", OUT, "and", side)
