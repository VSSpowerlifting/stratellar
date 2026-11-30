"""Verifier follow-ups to corrections A-C: s5.html -> s6.html and the canonical memo, in place."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from textsub import sub
S = os.path.dirname(os.path.abspath(__file__))
MEMO = sys.argv[1]
src = open(f'{S}/s5.html').read()
R = [
 # A1 route wording
 ("The acquisition may close with the US credit facility repaid and forbearance ended.",
  "The acquisition may close with the US credit facility repaid."),
 # A2 stay trigger = failure of every route
 ("At Sumter, by 31 March 2027 the acquisition has not closed, no arbitration outcome establishes capacity and funding, the lenders are still forbearing, and no alternative financing is documented.",
  "At Sumter, by 31 March 2027 no continuity route has cleared: the acquisition has not closed with the US credit facility repaid, no arbitration outcome establishes capacity and adequate funding through qualification, and no credible alternative financing through qualification is documented."),
 # B table next actions
 ("June: follow the ramp. November: request a sample slot.",
  "June: follow the ramp. November: request a sample slot starting by 1 April 2027."),
 ("In June, ask about capacity outside the anchor. By November, check continuity first.",
  "In June, ask about capacity outside the anchor. By November, check continuity first and, in parallel, request a sample slot starting by 1 April 2027 and written capacity evidence."),
 # B Narva first request
 ("Ask for a sample slot to the buyer's specification and an indicative reservation for 2028 and 2029.",
  "Ask for a sample slot to the buyer's specification starting by 1 April 2027 and an indicative reservation for 2028 and 2029."),
 # C table caveat
 ("kEUR 38,050 of H1 2026 permanent-magnet revenue attributed to e-VAC's commercial start.",
  "kEUR 38,050 of H1 2026 permanent-magnet revenue attributed to e-VAC's commercial start, with no volume, customer, or product form stated."),
 # C deliveries presupposition
 ("Delivered volumes and completed customer programme qualification remain unconfirmed.",
  "Whether, and in what volume, Sumter has delivered magnets to customers remains unconfirmed, as does qualification for a specific customer programme."),
 # C lead-time row

 ("Narva commercial production on 14 September, about 16.5 months after first samples (",
  "Neo reported first commercial volumes at Narva on 14 September, about 16.5 months after first samples ("),
 ("MP Materials completes GM qualification about 11 months after its manufacturing start (",
  "MP Materials reported completing GM qualification about 11 months after its manufacturing start ("),
]
for old, new in R:
    src = sub(src, old, new, allow_tags=False)
RAW = '">BX09</a>, 5\u00a0November).</td><td>Inform the team'
assert src.count(RAW) == 1
src = src.replace(RAW, '">BX09</a>, 5\u00a0November). The two intervals measure different stages.</td><td>Inform the team')
# C label: Exhibit 99.2 holds the interim statements, not the MD&A
n = src.count('VAC H1 2026 interim statements and MD&amp;A')
assert n >= 5, n
src = src.replace('VAC H1 2026 interim statements and MD&amp;A', 'VAC H1 2026 interim statements')
open(f'{S}/s6.html', 'w').write(src)
print('reader ok, label occurrences', n)

m = open(MEMO).read()
M = [
 ("completion of the Energy Fuels acquisition with the US credit facility repaid and the forbearance ended;",
  "completion of the Energy Fuels acquisition with the US credit facility repaid;"),
 ("At Sumter, by 31 March 2027 the acquisition has not closed, no arbitration outcome establishes capacity and funding, the lenders are still forbearing, and no alternative financing is documented.",
  "At Sumter, by 31 March 2027 no continuity route has cleared: the acquisition has not closed with the US credit facility repaid, no arbitration outcome establishes capacity and adequate funding through qualification, and no credible alternative financing through qualification is documented."),
 ("November: continuity first, then written capacity evidence.",
  "November: continuity first, with a sample slot starting by 1 April 2027 and written capacity evidence requested in parallel."),
 ("Ask for a sample slot for the buyer's specification and an indicative reservation of finished-magnet capacity for 2028 and 2029.",
  "Ask for a sample slot for the buyer's specification starting no later than 1 April 2027 and an indicative reservation of finished-magnet capacity for 2028 and 2029."),
 ("November: request a sample slot. |", "November: request a sample slot starting by 1 April 2027. |"),
 ("5 November). | ", "5 November). The two intervals measure different stages. | "),
 ("so a 2027 sample slot is a fair request.", "so an early-2027 sample slot is a fair request."),
 ("kEUR 38,050 of H1 2026 permanent-magnet revenue attributed to e-VAC's commercial start. Completed",
  "kEUR 38,050 of H1 2026 permanent-magnet revenue attributed to e-VAC's commercial start (MD&A; no volume, customer, or product form stated). Completed"),
 ("Neither document states delivered volumes, and no source",
  "Neither document states whether, or in what volume, magnets have been delivered to customers, and no source"),
 ("| Narva commercial production on 14 September, about 16.5 months after first samples (",
  "| Neo reported first commercial volumes at Narva on 14 September, about 16.5 months after first samples ("),
 ("); MP Materials completes GM qualification about 11 months after its manufacturing start (",
  "); MP Materials reported completing GM qualification about 11 months after its manufacturing start ("),
]
for old, new in M:
    assert m.count(old) == 1, (m.count(old), old[:80])
    m = m.replace(old, new)
open(MEMO, 'w').write(m)
print('memo ok')
