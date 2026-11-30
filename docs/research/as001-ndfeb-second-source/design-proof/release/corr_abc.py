"""Founder corrections A-C (30 Nov 2026) on the reconstructed approved reader HTML."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from textsub import sub
src = open(sys.argv[1]).read()
log = []
R = [
 # A + B, p1 Sumter request
 ("In parallel, ask for written evidence of capacity under Sumter's contracts and financing.",
  "In parallel, ask Sumter to confirm it can begin samples to the buyer's specification by 1 April 2027 and to provide written evidence of capacity under its contracts and financing."),
 # A + B, p2 justification
 ("For Sumter, establish continuity through an arbitration outcome specifying the capacity retained or released, through acquisition closing and repayment of the US credit facility, or through credible alternative financing for the qualification period.",
  "For Sumter, require the same sample start and operating continuity through the qualification period. Continuity can come from an arbitration outcome that specifies the capacity retained or released and leaves the plant adequately funded, from acquisition closing and repayment of the US credit facility, or from credible alternative financing. Settling the dispute or confirming capacity does not by itself show financial continuity."),
 # C, p5 Sumter paragraph
 ("Revenue establishes deliveries, and VAC reports a traction grade. Completed customer programme qualification remains unconfirmed.",
  "The MD&A reports revenue. VAC's July release separately states that the plant makes a traction grade and has supported commercial manufacturing needs. Delivered volumes and completed customer programme qualification remain unconfirmed."),
 # B, p10 Sumter question 2
 ("Under its existing contracts and financing, what tonnage can Sumter offer for 2028 and 2029?",
  "Can Sumter start samples to the buyer's specification by 1 April 2027? Under its existing contracts and financing, what tonnage can it offer for 2028 and 2029?"),
 # A, p11 Sumter conditions
 ("Establish continuity through one of three routes. An arbitration outcome may specify the capacity retained or released. The acquisition may close with the US credit facility repaid and forbearance ended. Alternatively, present credible financing through qualification.",
  "Establish operating continuity through qualification by one of three routes. An arbitration outcome may specify the capacity retained or released and show adequate funding through qualification; settling the dispute or confirming capacity does not by itself show financial continuity. The acquisition may close with the US credit facility repaid and forbearance ended. Alternatively, Sumter may present credible financing through qualification."),
 # B, p11 Sumter conditions
 ("Written evidence of the capacity Sumter can offer under its existing commercial and financing arrangements.",
  "A sample start by 1 April 2027 and written evidence of the capacity Sumter can offer under its existing commercial and financing arrangements."),
 # A, p11 stay-with-incumbent consistency
 ("the acquisition has not closed, the arbitration is unresolved, the lenders are still forbearing",
  "the acquisition has not closed, no arbitration outcome establishes capacity and funding, the lenders are still forbearing"),
 # C, p11 hypotheses finding
 ("(issuer statement) and H1 2026 revenue shows deliveries, but no source reviewed confirms completed qualification for a specific customer programme.",
  "(issuer statement), and VAC's group reports H1 2026 revenue from the commercial start without volumes or customers; no source reviewed confirms completed qualification for a specific customer programme."),
]
for o, n in R:
    src = sub(src, o, n, log=log)
open(sys.argv[2], 'w').write(src)
print(len(log), 'edits applied')
