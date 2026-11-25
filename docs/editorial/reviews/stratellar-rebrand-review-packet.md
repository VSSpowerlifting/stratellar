# Stratellar rebrand: editorial review packet

Prepared 24 November 2026 for the publisher's review, and revised the same day after the publisher's decisions. Nothing in this packet is a completed review. The six records in this folder are unsigned: `reviewer` and `reviewDate` are empty, every check reads `verified: false`, and `exceptions` is empty. `npm run editorial:check` fails until a person completes them, which is the gate working as designed.

- Base: `main` at `177d583`. Branch: `claude/stratellar-rebrand-a4eb40`.
- Each record below carries its exact diff, generated with `git diff 177d583 -- <file>`.
- Captures at the changed lines are in `brand/screenshots/editorial/` (desktop 1440 px, mobile 390 px), taken from the production build of this branch.
- Released files are untouched: nothing under `public/research/`, `research/` or `data/` changed, and every suggested citation and BibTeX key keeps the imprint printed in the released files.

## Decisions recorded on 24 November 2026

| Decision | Result in this branch |
| --- | --- |
| Hemerdon standfirst wording | Settled; the accepted sentence is on the page (record 4) |
| FI002 link preview | Default card, as PR #290 set it; the FI002 card route and served file are removed (record 3) |
| Earlier-name references in current-facing copy | The explanatory sentence is removed from all four pages that carried it. Suggested citations, BibTeX keys and released file names keep the imprint they were published under |
| Generated preview cards | Approved for Hemerdon, Antimony and Tungsten (records 4 to 6) |
| Tungsten dataset attribution | The three references to the dataset frozen at commit `4fc59c7` read "SMPT", as reviewed (record 6) |
| FI003 | Working title confirmed: "MP Materials' 10X Financing: Cash, Covenants, and Construction Risk". Unpublished; layout drafts only in `brand/social/drafts/` |

One consequence to weigh: with the explanatory sentence gone, the Escondida, Antimony and Tungsten pages print a citation naming Strategic Materials Policy Tracker under a Stratellar header, with nothing on the page connecting the two. That follows the instruction and `AGENTS.md` ("do not add 'formerly' lines"); it can be reversed per page, at the cost of a new fingerprint for that page.

## Completing a record

For each record, after you have done the check yourself:

1. `readAllCopy`: read the page, using the changed passages and captures below. Replace the draft note with what you read and concluded, and set `verified: true`.
2. `desktopPreview` and `mobilePreview`: open the page at desktop and phone width (`npm run build`, then `npm run start -- -p 3100`). The captures support the note, but the gate asks that a person looked.
3. `sourceLinksAndFacts`: confirm links, dates, authorship and credits are unchanged, and the facts listed under the record's evidence.
4. Fill `reviewer` with your name and `reviewDate` as `YYYY-MM-DD`. The gate rejects a reviewer named as an AI tool and notes shorter than 16 characters.
5. If a page changes after this packet, regenerate its fingerprint with `node scripts/editorial-style-gate.mjs --hash <page>` and paste it into `contentSha256`.
6. Run `EDITORIAL_BASE_SHA=177d583a0ed1bebeec228c212a0498d92734e6b9 npm run editorial:check`. It passes once all six are complete.

Automated checks, for reference only: the gate's style scan reports no finding on any changed paragraph; the six fingerprints match; `tests/research-navigation.test.ts` confirms four studies serve their generated card and FI002 the default. None of these stands in for your review.

## Record 1. Research index

- Record: `docs/editorial/reviews/research-index.json` (unsigned). Page: `app/research/page.tsx`.
- Fingerprint: `3d082cbafe9cbb95958eaec927a44171b8e3ed6352a9e712605c1078f4729640`
- Classification: Mechanical. One metadata string; no visible text changed.

### Changed passages

**Metadata description**

- Reviewed: Source-linked original research from the Strategic Materials Policy Tracker.
- This branch: Source-linked original research from Stratellar.

### Supporting evidence

- Served metadata on the production build: description "Source-linked original research from Stratellar."; `og:title` "Research · Stratellar"; preview image `/opengraph-image` (the default card).
- Visible lines carrying the earlier name on the rendered page: 0.
- Card titles, categories, dates, bylines and summaries are untouched (see diff: one line).

### Captures

`brand/screenshots/desktop-research.png`, `brand/screenshots/mobile-research.png`

### Exact diff

`app/research/page.tsx`

```diff
diff --git a/app/research/page.tsx b/app/research/page.tsx
index 30fd8d6..5daed56 100644
--- a/app/research/page.tsx
+++ b/app/research/page.tsx
@@ -5,7 +5,7 @@ import { ResearchCover } from "@/components/editorial/research-cover";
 
 export const metadata: Metadata = {
   title: "Research",
-  description: "Source-linked original research from the Strategic Materials Policy Tracker.",
+  description: "Source-linked original research from Stratellar.",
 };
 
 /* Shared presentation for the gallery entries: the newest publication leads, the rest hang in two columns. */
```

## Record 2. China suspension analysis

- Record: `docs/editorial/reviews/china-export-control-suspension-extension.json` (unsigned). Page: `app/research/china-export-control-suspension-extension/page.tsx`.
- Fingerprint: `73559687dfe0ad2b96033194472396e831bacd20f742be4c0d6373aa844a3369`
- Classification: Mechanical. One heading (with its matching aria-label) and one image alt text.

### Changed passages

**Sidebar heading and aria-label**

- Reviewed: SMPT records
- This branch: Stratellar records

**Open Graph image alt text**

- Reviewed: China extends its export-control pause — SMPT Policy Research
- This branch: Stratellar Policy Research: China Extends the Suspension of Six Export-Control Announcements Through January 10, 2027

### Supporting evidence

- Served metadata: `og:image` and `twitter:image` are `/research/china-export-control-suspension-extension/opengraph-image` (200, image/png, 1200 by 630), as before this branch; only the alt text changed.
- Card facts to confirm: Policy Research; "China Extends the Suspension of Six Export-Control Announcements Through January 10, 2027"; Benjamin Yang; November 9, 2026. `tests/brand-system.test.ts` checks these against the research index.
- Visible lines carrying the earlier name: 0. No article prose, date, source or legal-status statement is in the diff.

### Captures

`brand/screenshots/editorial/china-export-control-suspension-extension-records-desktop.png`, `-mobile.png`; card `public/brand/social/research/china-export-control-suspension-extension.png`

### Exact diff

`app/research/china-export-control-suspension-extension/page.tsx`

```diff
diff --git a/app/research/china-export-control-suspension-extension/page.tsx b/app/research/china-export-control-suspension-extension/page.tsx
index cb601b9..e147837 100644
--- a/app/research/china-export-control-suspension-extension/page.tsx
+++ b/app/research/china-export-control-suspension-extension/page.tsx
@@ -24,7 +24,7 @@ export const metadata: Metadata = {
       url: `/research/${SLUG}/opengraph-image`,
       width: 1200,
       height: 630,
-      alt: "China extends its export-control pause — SMPT Policy Research",
+      alt: "Stratellar Policy Research: China Extends the Suspension of Six Export-Control Announcements Through January 10, 2027",
     }],
   },
   twitter: {
@@ -409,9 +409,9 @@ export default function ChinaSuspensionExtensionPage() {
               </section>
             </article>
 
-            <aside aria-label="SMPT records" className="lg:pt-10">
+            <aside aria-label="Stratellar records" className="lg:pt-10">
               <div className="border-t border-paper-border pt-5">
-                <h2 className="font-display text-sm font-semibold">SMPT records</h2>
+                <h2 className="font-display text-sm font-semibold">Stratellar records</h2>
                 <ul className="mt-4 space-y-3">
                   {records.map((record) => (
                     <li key={record.href}>
```

## Record 3. Escondida (FI002)

- Record: `docs/editorial/reviews/escondida-copper.json` (unsigned). Page: `app/research/escondida-copper/page.tsx`.
- Fingerprint: `2c95486ae3a5c5b9a3db932c5b47bcbd7f84a9c92bbc886df5404db5490d4ef9`
- Classification: Mechanical. Four name swaps (one in a shared component) and the alt text of the default card. The preview stays on the default card, as PR #290 set it.

### Changed passages

**Exhibit note**

- Reviewed: SMPT calculations.
- This branch: Stratellar calculations.

**Independence statement**

- Reviewed: This is independent SMPT research.
- This branch: This is independent Stratellar research.

**Footer link**

- Reviewed: Explore all SMPT research →
- This branch: Explore all Stratellar research →

**Exhibit source (`components/research/fi002-screen.tsx`)**

- Reviewed: Source: SMPT reverse appraisal,
- This branch: Source: Stratellar reverse appraisal,

**Open Graph image alt text**

- Reviewed: Strategic Materials Policy Tracker — Policy. Capital. Industry. Architectural research studio with a topographic illustration.
- This branch: Stratellar: Strategic Materials Intelligence. Materials. Policy. Capital.

### Supporting evidence

- Served metadata: `og:image` and `twitter:image` are both `/opengraph-image` (200, image/png); `/research/escondida-copper/opengraph-image` returns 404, so the study has no card of its own. `tests/research-navigation.test.ts` asserts both.
- The new alt text describes the redrawn default card (`public/brand/social/og-default.png`); the old alt described artwork that card no longer shows.
- Visible lines carrying the earlier name: 1, the suggested citation ("… Strategic Materials Policy Tracker, Financial Intelligence 002."), unchanged. `citation.bib`, author and contributor credits are not in the diff. No earlier-name sentence is on the page.
- The independence statement sits in the side column, which the existing layout hides below 1024 px, so it has a desktop capture only.

### Captures

`brand/screenshots/editorial/escondida-copper-calculations`, `-exhibit-source`, `-citation`, `-footer-link` (each `-desktop.png` and `-mobile.png`), `-independence-desktop.png`; `brand/screenshots/desktop-research-escondida.png`, `mobile-research-escondida.png`

### Exact diff

`app/research/escondida-copper/page.tsx`

```diff
diff --git a/app/research/escondida-copper/page.tsx b/app/research/escondida-copper/page.tsx
index ad0f5d1..1c45d95 100644
--- a/app/research/escondida-copper/page.tsx
+++ b/app/research/escondida-copper/page.tsx
@@ -34,7 +34,7 @@ export const metadata: Metadata = {
         url: "/opengraph-image",
         width: 1200,
         height: 630,
-        alt: "Strategic Materials Policy Tracker — Policy. Capital. Industry. Architectural research studio with a topographic illustration.",
+        alt: "Stratellar: Strategic Materials Intelligence. Materials. Policy. Capital.",
       },
     ],
   },
@@ -242,7 +242,7 @@ export default function EscondidaCopper() {
                     <a href={sources.bank}>World Bank, October 2026, Table 1</a>
                     ;{" "}
                     <a href={sources.bhp}>BHP FY2026 presentation, slide 48</a>.
-                    SMPT calculations. The Goldman annual average comes from public reporting;
+                    Stratellar calculations. The Goldman annual average comes from public reporting;
                     the original research note remains unavailable.
                     Goldman’s separate $15,600/t end-2027 view has a different
                     horizon.
@@ -348,7 +348,7 @@ export default function EscondidaCopper() {
               <div className="fi-aside-note">
                 <p className="fi-eyebrow">Research independence</p>
                 <p>
-                  This is independent SMPT research. Goldman Sachs and BHP did not commission it or review the analytical judgments.
+                  This is independent Stratellar research. Goldman Sachs and BHP did not commission it or review the analytical judgments.
                 </p>
               </div>
             </aside>
@@ -442,7 +442,7 @@ export default function EscondidaCopper() {
                 Inside Tungsten West’s £71 Million Restart Financing →
               </strong>
             </Link>
-            <Link href="/research">Explore all SMPT research →</Link>
+            <Link href="/research">Explore all Stratellar research →</Link>
           </nav>
         </Container>
       </div>
```

`components/research/fi002-screen.tsx`

```diff
diff --git a/components/research/fi002-screen.tsx b/components/research/fi002-screen.tsx
index d94eb2a..6e93712 100644
--- a/components/research/fi002-screen.tsx
+++ b/components/research/fi002-screen.tsx
@@ -130,7 +130,7 @@ export function Fi002Screen() {
         </p>
       </details>
       <p className="fi-note">
-        Source: SMPT reverse appraisal,{" "}
+        Source: Stratellar reverse appraisal,{" "}
         <a href="/research/fi002/threshold-sensitivities.csv" download>
           published sensitivity calculations (CSV)
         </a>
```

## Record 4. Hemerdon (FI001)

- Record: `docs/editorial/reviews/hemerdon-financing.json` (unsigned). Page: `app/research/hemerdon-financing/page.tsx`.
- Fingerprint: `698dab97c5557d8bfbf32378d927305d8597f475dc41f2cebfb4d638a5a52943`
- Classification: One substantive editorial change (the standfirst, wording accepted by the publisher on 24 November 2026), one mechanical title suffix, and a new preview card (approved 24 November 2026).

### Changed passages

**Sources standfirst (substantive)**

- Reviewed: The sensitivity figures are SMPT calculations using the assumptions described in the memo, rather than forecasts issued by Tungsten West.
- This branch: The sensitivity figures are Stratellar calculations using the assumptions described in the memo. They are not forecasts issued by Tungsten West.

**Open Graph title**

- Reviewed: Inside Tungsten West's £71 Million Restart Financing | SMPT
- This branch: Inside Tungsten West's £71 Million Restart Financing | Stratellar

**Preview image (Open Graph and Twitter)**

- Reviewed: the page's cover photograph (`researchCoverPhoto("hemerdon-financing")`)
- This branch: `/research/hemerdon-financing/opengraph-image`, 1200 by 630, alt "Stratellar Strategy & Finance: Inside Tungsten West’s £71 Million Restart Financing"

### Supporting evidence

- Both facts of the reviewed sentence survive in the same order: who calculated the figures, and that Tungsten West did not issue them as forecasts. The style gate reports nothing on the new sentence; no exception is recorded.
- Memo evidence that the figures are the publication's own: `research/financial-intelligence/hemerdon-phase1c/publication-content.json` labels the stress "Analyst combination of upper-range capex, delay sensitivity and an annual rate proxy." `SMPT_FI001_Model_Guide.md` says the case selector "does not assign a joint probability or create a coherent dated monthly forecast."
- One input to note when you sign: the downside case adds about £3 million for a three-month delay, which the Evidence Appendix records as a "Company sensitivity" from Tungsten West's annual report (printed p. 38). The combined figures are the publication's; that one input is a figure the company itself described. The reviewed sentence already made the same claim, so the rewording does not widen it.
- Card facts to confirm: Strategy & Finance; "Inside Tungsten West’s £71 Million Restart Financing"; Benjamin Yang; 5 November 2026. Route returns 200, image/png.
- Visible lines carrying the earlier name: 0. The SHA-pinned download links and `SMPT_FI001_*` file names are not in the diff. No earlier-name sentence is on the page.

### Captures

`brand/screenshots/editorial/hemerdon-financing-standfirst`, `-closing-note` (each `-desktop.png` and `-mobile.png`); card `public/brand/social/research/hemerdon-financing.png`

### Exact diff

`app/research/hemerdon-financing/page.tsx`

```diff
diff --git a/app/research/hemerdon-financing/page.tsx b/app/research/hemerdon-financing/page.tsx
index 1d8abaa..140ba91 100644
--- a/app/research/hemerdon-financing/page.tsx
+++ b/app/research/hemerdon-financing/page.tsx
@@ -3,7 +3,6 @@ import Link from "next/link";
 import { Container } from "@/components/ui/container";
 import { ResearchCover } from "@/components/editorial/research-cover";
 import { site } from "@/lib/site";
-import { researchCoverPhoto } from "@/lib/photography";
 
 const assets = {
   memo: "https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/raw/e932a9bf30b9f8667daaa307e0f0b35e04d52990/research/financial-intelligence/hemerdon-phase1c/SMPT_FI001_Hemerdon_Financial_Memo.pdf",
@@ -20,23 +19,21 @@ const assets = {
   qc: "https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/blob/e932a9bf30b9f8667daaa307e0f0b35e04d52990/research/financial-intelligence/hemerdon-phase1c/SMPT_FI001_Publication_QC.md",
 } as const;
 
-const coverPhoto = researchCoverPhoto("hemerdon-financing")!;
-
 export const metadata: Metadata = {
   title: "Inside Tungsten West's £71 Million Restart Financing — Strategy & Finance",
   description: "How the National Wealth Fund's Hemerdon financing is structured, what Tungsten West still needs to spend and when its core loan must be repaid.",
   alternates: { canonical: "/research/hemerdon-financing" },
   openGraph: {
-    images: [{ url: coverPhoto.src, width: coverPhoto.width, height: coverPhoto.height, alt: coverPhoto.alt }],
+    images: [{ url: "/research/hemerdon-financing/opengraph-image", width: 1200, height: 630, alt: "Stratellar Strategy & Finance: Inside Tungsten West’s £71 Million Restart Financing" }],
     type: "article",
     url: site.url + "/research/hemerdon-financing",
     siteName: site.name,
-    title: "Inside Tungsten West's £71 Million Restart Financing | SMPT",
+    title: "Inside Tungsten West's £71 Million Restart Financing | Stratellar",
     description: "Government capital, project expenditure and refinancing risk at Hemerdon.",
   },
   twitter: {
     card: "summary_large_image",
-    images: [coverPhoto.src],
+    images: ["/research/hemerdon-financing/opengraph-image"],
   },
 };
 
@@ -215,7 +212,7 @@ export default function HemerdonFinancing() {
         <Container width="wide" className="py-12 sm:py-16">
           <h2 className="article-h2">Sources</h2>
           <p className="standfirst mt-6 max-w-[38rem]">
-                  The sensitivity figures are SMPT calculations using the assumptions described in the memo, rather than forecasts issued by Tungsten West.
+                  The sensitivity figures are Stratellar calculations using the assumptions described in the memo. They are not forecasts issued by Tungsten West.
                 </p>
           <ul className="mt-6 max-w-3xl space-y-3">
             {sources.map((s) => (
```

## Record 5. Antimony (Applied Strategy 001)

- Record: `docs/editorial/reviews/antimony-supply-resilience.json` (unsigned). Page: `app/research/antimony-supply-resilience/page.tsx`.
- Fingerprint: `ac715ff1d27f6f2bb119965bd2b4bbd0dc244bf74a8d3f040d5866612c241aab`
- Classification: Mechanical name swaps (one sentence, one title suffix) and a new preview card (approved 24 November 2026).

### Changed passages

**Records sentence**

- Reviewed: The case uses SMPT’s antimony records
- This branch: The case uses Stratellar’s antimony records

**Open Graph title**

- Reviewed: U.S. Antimony Supply Resilience | SMPT
- This branch: U.S. Antimony Supply Resilience | Stratellar

**Preview image (Open Graph and Twitter)**

- Reviewed: the page's cover photograph (`researchCoverPhoto("antimony-supply-resilience")`)
- This branch: `/research/antimony-supply-resilience/opengraph-image`, 1200 by 630, alt "Stratellar Strategy & Finance: U.S. Antimony Supply Resilience, 2027–2031"

### Supporting evidence

- The sentence refers to the live `/materials/antimony` records, which now publish as Stratellar; the link target is unchanged.
- Card facts to confirm: Strategy & Finance; "U.S. Antimony Supply Resilience, 2027–2031"; Benjamin Yang; 4 November 2026. Route returns 200, image/png.
- Visible lines carrying the earlier name: 1, the suggested citation ("… Strategic Materials Policy Tracker, Applied Strategy 001 (November 2026)."), unchanged. No earlier-name sentence is on the page.

### Captures

`brand/screenshots/editorial/antimony-supply-resilience-records`, `-citation` (each `-desktop.png` and `-mobile.png`); card `public/brand/social/research/antimony-supply-resilience.png`

### Exact diff

`app/research/antimony-supply-resilience/page.tsx`

```diff
diff --git a/app/research/antimony-supply-resilience/page.tsx b/app/research/antimony-supply-resilience/page.tsx
index b81fb27..411d147 100644
--- a/app/research/antimony-supply-resilience/page.tsx
+++ b/app/research/antimony-supply-resilience/page.tsx
@@ -3,30 +3,27 @@ import Link from "next/link";
 import { Container } from "@/components/ui/container";
 import { ResearchCover } from "@/components/editorial/research-cover";
 import { site } from "@/lib/site";
-import { researchCoverPhoto } from "@/lib/photography";
 
 const pdf = "/research/applied-001/antimony-supply-resilience.pdf";
 const model = "/research/applied-001/antimony-supply-resilience-model.xlsx";
 const evidence = "/research/applied-001/antimony-evidence-and-assumptions.md";
 
-const coverPhoto = researchCoverPhoto("antimony-supply-resilience")!;
-
 export const metadata: Metadata = {
   title: "U.S. Antimony Supply Resilience — Strategy & Finance",
   description:
     "A defense-manufacturing procurement strategy case comparing qualified supplier diversification, inventory and prospective domestic offtake, with a source-linked scenario model.",
   alternates: { canonical: "/research/antimony-supply-resilience" },
   openGraph: {
-    images: [{ url: coverPhoto.src, width: coverPhoto.width, height: coverPhoto.height, alt: coverPhoto.alt }],
+    images: [{ url: "/research/antimony-supply-resilience/opengraph-image", width: 1200, height: 630, alt: "Stratellar Strategy & Finance: U.S. Antimony Supply Resilience, 2027–2031" }],
     type: "article",
     url: site.url + "/research/antimony-supply-resilience",
     siteName: site.name,
-    title: "U.S. Antimony Supply Resilience | SMPT",
+    title: "U.S. Antimony Supply Resilience | Stratellar",
     description: "Supply continuity, inventory working capital and conditional domestic sourcing under 2027–2031 antimony disruption scenarios.",
   },
   twitter: {
     card: "summary_large_image",
-    images: [coverPhoto.src],
+    images: ["/research/antimony-supply-resilience/opengraph-image"],
   },
 };
 
@@ -185,7 +182,7 @@ export default function AntimonySupplyResilience() {
                   Sources and assumptions
                 </h2>
                 <p className="mt-4 font-display text-base leading-8">
-                  The case uses SMPT&rsquo;s <Link href="/materials/antimony" className="font-semibold text-paper-accent underline decoration-2 underline-offset-4">antimony records</Link> alongside USGS estimates, government financing and licensing records, laboratory reporting and company filings. It treats announced projects, authorized financing, payments and commercial deliveries as separate events.
+                  The case uses Stratellar&rsquo;s <Link href="/materials/antimony" className="font-semibold text-paper-accent underline decoration-2 underline-offset-4">antimony records</Link> alongside USGS estimates, government financing and licensing records, laboratory reporting and company filings. It treats announced projects, authorized financing, payments and commercial deliveries as separate events.
                 </p>
                 <p className="mt-4 font-display text-base leading-8">
                   The manufacturer, its annual demand, sourcing shares, premiums, inventory ceiling and disruptions are hypothetical. The accompanying workbook tests what these assumptions would mean for costs and unfilled demand; it does not project an actual buyer&rsquo;s future supply.
```

## Record 6. Tungsten (Research Dossier 001)

- Record: `docs/editorial/reviews/tungsten-supply-security.json` (unsigned). Page: `app/research/tungsten-supply-security/page.tsx`.
- Fingerprint: `9250ce07ad35f4b09e268f3fb64fb94d01ff77b9a89d6280d19448e007cfcfc2`
- Classification: Metadata only. No visible sentence changed. A new preview card (approved 24 November 2026) and a title suffix.

### Changed passages

**Open Graph title**

- Reviewed: Tungsten Supply Security | SMPT
- This branch: Tungsten Supply Security | Stratellar

**Preview image (Open Graph and Twitter)**

- Reviewed: the page's cover photograph (`researchCoverPhoto("tungsten-supply-security")`)
- This branch: `/research/tungsten-supply-security/opengraph-image`, 1200 by 630, alt "Stratellar Policy Research: Tungsten Supply Security"

### Supporting evidence

- SMPT attribution is kept for the historical dataset, exactly as reviewed: "captured in SMPT's frozen project data", "This comparison draws on SMPT data frozen at commit `4fc59c7ea38ca788eb7537353274a953c90e13eb`", and "The comparison uses the SMPT dataset frozen at GitHub commit 4fc59c7". None of the three is in the diff.
- Visible lines carrying the earlier name: 4, those three and the suggested citation, all unchanged.
- Card facts to confirm: Policy Research; "Tungsten Supply Security"; Benjamin Yang; 3 November 2026. Route returns 200, image/png.

### Captures

`brand/screenshots/editorial/tungsten-supply-security-japan`, `-frozen-data`, `-record` (each `-desktop.png` and `-mobile.png`); card `public/brand/social/research/tungsten-supply-security.png`

### Exact diff

`app/research/tungsten-supply-security/page.tsx`

```diff
diff --git a/app/research/tungsten-supply-security/page.tsx b/app/research/tungsten-supply-security/page.tsx
index 511fe5d..286c147 100644
--- a/app/research/tungsten-supply-security/page.tsx
+++ b/app/research/tungsten-supply-security/page.tsx
@@ -3,25 +3,22 @@ import Link from "next/link";
 import { Container } from "@/components/ui/container";
 import { ResearchCover } from "@/components/editorial/research-cover";
 import { site } from "@/lib/site";
-import { researchCoverPhoto } from "@/lib/photography";
-
-const coverPhoto = researchCoverPhoto("tungsten-supply-security")!;
 
 export const metadata: Metadata = {
   title: "Tungsten Supply Security — Policy Research",
   description: "A comparison of tungsten export controls, financing and industrial projects across China, the European Union, the United Kingdom and Japan.",
   alternates: { canonical: "/research/tungsten-supply-security" },
   openGraph: {
-    images: [{ url: coverPhoto.src, width: coverPhoto.width, height: coverPhoto.height, alt: coverPhoto.alt }],
+    images: [{ url: "/research/tungsten-supply-security/opengraph-image", width: 1200, height: 630, alt: "Stratellar Policy Research: Tungsten Supply Security" }],
     type: "article",
     url: `${site.url}/research/tungsten-supply-security`,
     siteName: site.name,
-    title: "Tungsten Supply Security | SMPT",
+    title: "Tungsten Supply Security | Stratellar",
     description: "How tungsten policy is taking shape through mines, processing plants, export licensing and public finance in four markets.",
   },
   twitter: {
     card: "summary_large_image",
-    images: [coverPhoto.src],
+    images: ["/research/tungsten-supply-security/opengraph-image"],
   },
 };
```
