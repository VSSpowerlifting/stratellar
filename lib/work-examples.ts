/**
 * Figures for the web-native work examples on the homepage and Advisory. Each example draws one finding from an
 * approved, published study and links back to it. Nothing here is a new estimate: every value in `quoted` must
 * appear verbatim in the study's page source (checked by `tests/work-examples.test.ts`), so a correction to the
 * study cannot drift from its preview. Amounts stay in the study's currency and rounding; no two instruments are
 * added together here.
 */

/** Hemerdon restart financing: the instruments inside the £71 million headline. */
export const hemerdonFinding = {
  study: "/research/hemerdon-financing",
  studyTitle: "Inside Tungsten West’s £71 Million Restart Financing",
  provider: "National Wealth Fund",
  headline: "£71m",
  /** Widths are proportional to the stated amounts; the accordion is drawn as an uncommitted option. */
  parts: [
    { key: "equity", label: "Equity", amount: "£36m", value: 36, committed: true },
    { key: "loan", label: "Core loan", amount: "£25m", value: 25, committed: true },
    { key: "accordion", label: "Accordion, uncommitted", amount: "£10m", value: 10, committed: false },
  ],
  quoted: [
    "The £36 million equity investment and £25 million core loan make up £61 million of the package.",
    "The remaining £10 million is a financing option",
    "National Wealth Fund",
    "August 2026",
    "had drawn the full £25 million by the time its annual accounts were approved on 2 September 2026",
    "£36m",
    "£25m",
    "£10m",
  ],
} as const;

/** Antimony sourcing: the modeled trade-off between stock and cash for a hypothetical buyer. */
export const antimonyTradeoff = {
  study: "/research/antimony-supply-resilience",
  studyTitle: "U.S. Antimony Supply Resilience, 2027–2031",
  /** The $3 million cash ceiling the hypothetical buyer sets; the scale runs to $5 million so both options fit. */
  ceiling: { label: "$3m cash ceiling", value: 3 },
  scaleMax: 5,
  options: [
    { key: "balanced", months: "5", label: "5 months of stock", cash: "$2.30m", value: 2.3, condition: "if a second supplier qualifies" },
    { key: "inventory", months: "9", label: "9 months of stock", cash: "$4.13m", value: 4.13, condition: "covers the disruption without the second supplier" },
  ],
  quoted: [
    "$2.30m",
    "$4.13m",
    "$3 million cash ceiling",
    "provided the alternative supplier qualifies",
    "100 metric tons of contained antimony each year, an eight-month severe interruption in 2030",
    "five months",
    "Holding nine months of stock would also cover the interruption",
  ],
} as const;

/** China's export-control suspension: what still applies, and what is paused, as of the study's cutoff. */
export const suspensionStatus = {
  study: "/research/china-export-control-suspension-extension",
  studyTitle: "China Extends the Suspension of Six Export-Control Announcements Through January 10, 2027",
  asOf: "2026-11-09",
  inForce: {
    count: 1,
    label: "Announcement No. 18 of 2025",
    note: "Export licensing on seven rare-earth elements, issued April 4, 2025, and still operative",
  },
  suspended: {
    count: 6,
    label: "Six October 2025 announcements",
    note: "Suspended through January 10, 2027",
  },
  quoted: [
    "Announcement No. 18 of 2025",
    "April 4, 2025",
    "six October 2025 export-control announcements through January 10, 2027",
    "Buyers of those seven elements must therefore",
    "leaving the April licensing regime operative as of the November 9 research cutoff",
  ],
} as const;

/** EU tungsten Strategic Projects: how far each has moved, by its developer's own account. */
export const tungstenStages = {
  study: "/research/tungsten-supply-security",
  studyTitle: "Tungsten Supply Security",
  stages: ["Designated", "Under construction", "In production"],
  projects: [
    {
      name: "El Moto mine",
      reached: 2,
      note: "Developer-reported construction; first production targeted for the first quarter of 2029",
    },
    {
      name: "EU APT Tungsten Plant",
      reached: 1,
      note: "Added to the October 2026 list; final investment decision pending",
    },
  ],
  quoted: [
    "El Moto received recognition in March 2025",
    "Its developer described the mine as under construction in 2026 and targeted first production in the first quarter of 2029",
    "The EU APT Tungsten Plant, added to the October 2026 list",
    "with a final investment decision pending",
    "Strategic Project",
  ],
} as const;
