# Stratellar rebrand: editorial review packet

Prepared 24 November 2026 for the publisher's review. Nothing in this packet is a completed review. The six records in this folder are unsigned: `reviewer` and `reviewDate` are empty, every check reads `verified: false`, and `exceptions` is empty. `npm run editorial:check` fails until a person completes them, which is the gate working as designed.

- Base: `main` at `177d583`. Branch: `claude/stratellar-rebrand-a4eb40`.
- Exact diffs: section 6, generated with `git diff 177d583..HEAD -- <file>`.
- Page captures at the changed lines: `brand/screenshots/editorial/` (desktop 1440 px, mobile 390 px), taken from the production build of this branch.
- Released files are untouched: nothing under `public/research/`, `research/` or `data/` changed, and every suggested citation and BibTeX key keeps the imprint printed in the released files.

## 1. Decisions needed from you

| # | Decision | Page | Default in this branch |
| --- | --- | --- | --- |
| 1 | Accept or replace the Hemerdon standfirst wording (section 2) | Hemerdon | Decided: the publisher accepted the proposed wording on 24 November 2026. The page text is unchanged by that decision, and the record stays unsigned until the four checks are done |
| 2 | Agree that FI002's link preview becomes its own research card. This reverses PR #290 (`f9089e7`, 23 November 2026), which set the default card | Escondida | Research card applied |
| 3 | Agree to the earlier-name sentence on the four pages that have released files (section 3.1) | Escondida, Hemerdon, Antimony, Tungsten | Sentence added |
| 4 | Agree that three pages preview with a generated research card where they previewed with the cover photograph (section 3.2) | Hemerdon, Antimony, Tungsten | Research card applied |

If you decline any of these, the page text changes, its fingerprint changes, and the record's `contentSha256` must be regenerated (section 5) before you sign.

## 2. The Hemerdon sentence

File: `app/research/hemerdon-financing/page.tsx`, Sources section standfirst. Captures: `brand/screenshots/editorial/hemerdon-financing-standfirst-desktop.png` and `-mobile.png`.

Reviewed text (base):

> The sensitivity figures are SMPT calculations using the assumptions described in the memo, rather than forecasts issued by Tungsten West.

Proposed text (in this branch; accepted by the publisher on 24 November 2026):

> The sensitivity figures are Stratellar calculations using the assumptions described in the memo. They are not forecasts issued by Tungsten West.

What the change does. The publication name is the only reason this line was touched. Touching it put the whole sentence in front of the style gate, which reports "rather than" under `artificial-alternative`. The proposal keeps both facts the original states, in the same order: Stratellar calculated the figures from the memo's assumptions, and Tungsten West did not issue them as forecasts. The second fact stays as a plain factual negation because a reader could otherwise take the sensitivities for company guidance. No exception is recorded and the gate is unchanged.

The alternative that was offered and not chosen:

> The sensitivity figures are Stratellar calculations using the assumptions described in the memo. Tungsten West did not issue them.

Evidence to check before signing `sourceLinksAndFacts`: the memo's sensitivity section (`SMPT_FI001_*` files linked from the page's Sources list) should show the figures as the publication's own calculations, and Tungsten West's announcements cited on the page should contain no forecast of those figures. The sentence makes no wider claim about what Tungsten West has or has not forecast.

Gate result on the proposed text: no style finding on any changed paragraph of any of the six pages (section 4).

## 3. Substantive editorial changes

These change what a reader or a link preview says beyond swapping the name. Each needs your judgment.

### 3.1 The earlier-name sentence (new text, four pages)

| Page | Sentence added | Where |
| --- | --- | --- |
| Escondida | "Stratellar published as Strategic Materials Policy Tracker when this study was released. The study's files and citation keep that name." | Under the citation and BibTeX link |
| Antimony | Same sentence | Under the suggested citation |
| Tungsten | Same sentence | Under the suggested citation, in Research record |
| Hemerdon | "Stratellar published as Strategic Materials Policy Tracker when this study was released. The memo, deck and model keep that name." | Sources section, above the evidence-cutoff note |

Why it is there: each of these pages prints or links a citation and files that carry the earlier imprint, so a reader arriving at a Stratellar page meets two names. The sentence states the provenance once. The China analysis and the research index have no released files under the earlier name and carry no such sentence.

To confirm: the statement is accurate for each study (each was released before the rename, under the earlier name), and you want it on the page.

### 3.2 Social preview cards (metadata, five pages)

| Page | Before | After | Card file |
| --- | --- | --- | --- |
| Escondida | Default site card `/opengraph-image` (set by PR #290) | `/research/escondida-copper/opengraph-image` | `public/brand/social/research/escondida-copper.png` |
| Hemerdon | Cover photograph | `/research/hemerdon-financing/opengraph-image` | `public/brand/social/research/hemerdon-financing.png` |
| Antimony | Cover photograph | `/research/antimony-supply-resilience/opengraph-image` | `public/brand/social/research/antimony-supply-resilience.png` |
| Tungsten | Cover photograph | `/research/tungsten-supply-security/opengraph-image` | `public/brand/social/research/tungsten-supply-security.png` |
| China | Research card (unchanged route) | Same route; alt text now states the full title | `public/brand/social/research/china-export-control-suspension-extension.png` |

Each card is 1200 by 630 and prints four facts. Confirm each against the page:

| Card | Category | Title | Author | Date line |
| --- | --- | --- | --- | --- |
| China | Policy Research | China Extends the Suspension of Six Export-Control Announcements Through January 10, 2027 | Benjamin Yang | November 9, 2026 |
| Escondida | Strategy & Finance | Goldman Sachs' Copper Outlook and BHP's $6 Billion Escondida Decision | Benjamin Yang | 5 November 2026 cutoff |
| Hemerdon | Strategy & Finance | Inside Tungsten West's £71 Million Restart Financing | Benjamin Yang | 5 November 2026 |
| Antimony | Strategy & Finance | U.S. Antimony Supply Resilience, 2027–2031 | Benjamin Yang | 4 November 2026 |
| Tungsten | Policy Research | Tungsten Supply Security | Benjamin Yang | 3 November 2026 |

The date lines repeat what the research index already prints for each study, including its mixed date formats. The cards do not carry the research contribution credit that FI002's byline shows; say so if you want it on the FI002 card.

Open Graph alt text changed with the cards. Old and new strings are in section 6.

## 4. Mechanical branding changes

These replace the publication name where the page refers to the publication itself. No finding, figure, date, source link, qualifier or credit moved. The gate's style scan reports nothing on these lines.

| Page | Change |
| --- | --- |
| Research index | Metadata description: "…original research from the Strategic Materials Policy Tracker." became "…original research from Stratellar." No visible text changed |
| China | Sidebar heading and its `aria-label`: "SMPT records" became "Stratellar records" |
| Escondida | "SMPT calculations." became "Stratellar calculations." (exhibit source line); "This is independent SMPT research." became "This is independent Stratellar research."; "Explore all SMPT research" became "Explore all Stratellar research"; in the scenario exhibit (`components/research/fi002-screen.tsx`), "Source: SMPT reverse appraisal" became "Source: Stratellar reverse appraisal" |
| Hemerdon | Open Graph title suffix "\| SMPT" became "\| Stratellar"; "SMPT calculations" became "Stratellar calculations" inside the reworded standfirst (section 2) |
| Antimony | Open Graph title suffix; "The case uses SMPT's antimony records" became "The case uses Stratellar's antimony records" |
| Tungsten | Open Graph title suffix; "SMPT's frozen project data" became "Stratellar's frozen project data"; "draws on SMPT data frozen at commit `4fc59c7…`" became "draws on Stratellar data frozen at commit `4fc59c7…`"; "uses the SMPT dataset frozen at GitHub commit 4fc59c7" became "uses the Stratellar dataset frozen at GitHub commit 4fc59c7" |

Two points worth a deliberate look even though they are name swaps:

- Tungsten's three sentences describe a dataset frozen at a commit made under the earlier name. The commit hash, link and counts are unchanged. If you would rather these dated references keep "SMPT", say so and they revert.
- Hemerdon, Antimony and Tungsten each lost one unused import and constant (`researchCoverPhoto`, `coverPhoto`) when the preview stopped using the cover photograph. That is code only; the cover on the page is unchanged.

Not changed anywhere: suggested citations, BibTeX files and keys, SHA-pinned download links, `SMPT_FI001_*` file names, the repository address in links, bylines, the research contribution credit, cutoff dates and every source link.

## 5. Completing each record

One record per page, in this folder. Current fingerprints (each matches `node scripts/editorial-style-gate.mjs --hash <page>` on this branch):

| Record | Page | `contentSha256` |
| --- | --- | --- |
| `antimony-supply-resilience.json` | `app/research/antimony-supply-resilience/page.tsx` | `e6f788347f46e2a82dbac4018fcb6dadbe96498ec7dc82ecd65e5de08410dca5` |
| `china-export-control-suspension-extension.json` | `app/research/china-export-control-suspension-extension/page.tsx` | `73559687dfe0ad2b96033194472396e831bacd20f742be4c0d6373aa844a3369` |
| `escondida-copper.json` | `app/research/escondida-copper/page.tsx` | `e0aa0c08f25cbb2c9b1db41f96032f087e23317fa470a4e50a4f88baee053f39` |
| `hemerdon-financing.json` | `app/research/hemerdon-financing/page.tsx` | `51caf68a7d1c7b2cc526fe1e9d3fb03a904328209ae9fedbad0ac7940774450f` |
| `research-index.json` | `app/research/page.tsx` | `3d082cbafe9cbb95958eaec927a44171b8e3ed6352a9e712605c1078f4729640` |
| `tungsten-supply-security.json` | `app/research/tungsten-supply-security/page.tsx` | `d102ca44e1c6b3df046163f27b9d917d620b7e8213de20b8d1e7c8744b731a63` |

For each record, after you have done the check yourself:

1. `readAllCopy`: read the page. Use the diff in section 6 and the captures to find the changed lines. Replace the draft note with what you read and concluded, and set `verified: true`.
2. `desktopPreview` and `mobilePreview`: open the page at desktop and phone width. To serve this branch locally, run `npm run build` and then `npm run start -- -p 3100`. The captures in `brand/screenshots/editorial/` show the changed lines at 1440 and 390 px and can support the note, but the gate asks that a person looked.
3. `sourceLinksAndFacts`: confirm links, dates, authorship and credits are unchanged, the card facts in section 3.2, and for Hemerdon the two facts in section 2.
4. Fill `reviewer` with your name and `reviewDate` as `YYYY-MM-DD`. The gate rejects a reviewer named as an AI tool and notes shorter than 16 characters.
5. If the page text changed after this packet (for example a different Hemerdon sentence), regenerate the fingerprint with the hash command above and paste it into `contentSha256`.
6. Run `EDITORIAL_BASE_SHA=177d583a0ed1bebeec228c212a0498d92734e6b9 npm run editorial:check`. It should pass once all six are complete.

What the captures show, per page:

| Page | Changed lines to look at | Captures (`brand/screenshots/editorial/`, each as `-desktop.png` and `-mobile.png`) |
| --- | --- | --- |
| Research index | None visible (metadata description only) | `brand/screenshots/desktop-research.png`, `brand/screenshots/mobile-research.png` |
| China | "Stratellar records" heading | `china-export-control-suspension-extension-records` |
| Escondida | Exhibit source lines, independence statement, earlier-name sentence, footer link | `escondida-copper-calculations`, `-exhibit-source`, `-independence` (desktop only: the page's side column, which holds this statement, is hidden below 1024 px in the existing layout), `-provenance`, `-footer-link` |
| Hemerdon | Standfirst, earlier-name sentence | `hemerdon-financing-standfirst`, `-provenance` |
| Antimony | Records sentence, earlier-name sentence | `antimony-supply-resilience-records`, `-provenance` |
| Tungsten | Japan funding sentence, frozen-data sentence, Research record | `tungsten-supply-security-japan`, `-frozen-data`, `-record` |

Automated checks already run on this branch, for reference only: the gate's style scan reports no finding on any changed paragraph of the six pages; the six fingerprints match; `tests/research-navigation.test.ts` confirms each preview route serves its generated card. None of these stands in for your review.

## 6. Exact diffs against the last reviewed text

`git diff 177d583..HEAD` for each gated page, then the one shared component that prints on the Escondida page. Lines starting `-` are the last reviewed text; lines starting `+` are this branch.

### 6.1 Research index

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

### 6.2 China suspension analysis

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

### 6.3 Escondida (FI002)

`app/research/escondida-copper/page.tsx`

```diff
diff --git a/app/research/escondida-copper/page.tsx b/app/research/escondida-copper/page.tsx
index ad0f5d1..d40be73 100644
--- a/app/research/escondida-copper/page.tsx
+++ b/app/research/escondida-copper/page.tsx
@@ -31,10 +31,10 @@ export const metadata: Metadata = {
     siteName: site.name,
     images: [
       {
-        url: "/opengraph-image",
+        url: "/research/escondida-copper/opengraph-image",
         width: 1200,
         height: 630,
-        alt: "Strategic Materials Policy Tracker — Policy. Capital. Industry. Architectural research studio with a topographic illustration.",
+        alt: "Stratellar Strategy & Finance: Goldman Sachs’ Copper Outlook and BHP’s $6 Billion Escondida Decision",
       },
     ],
   },
@@ -42,7 +42,7 @@ export const metadata: Metadata = {
     card: "summary_large_image",
     title: fi002.title,
     description: fi002.description,
-    images: ["/opengraph-image"],
+    images: ["/research/escondida-copper/opengraph-image"],
   },
 };
 const sections = [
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
@@ -426,6 +426,11 @@ export default function EscondidaCopper() {
               <a href={`${fi002.assets}/citation.bib`} download>
                 Download BibTeX citation ↓
               </a>
+              <p className="fi-note">
+                Stratellar published as Strategic Materials Policy Tracker when
+                this study was released. The study&rsquo;s files and citation
+                keep that name.
+              </p>
               <p className="fi-note">
                 Independent financial and corporate strategy research for
                 general information. Investment decisions require individual
@@ -442,7 +447,7 @@ export default function EscondidaCopper() {
                 Inside Tungsten West’s £71 Million Restart Financing →
               </strong>
             </Link>
-            <Link href="/research">Explore all SMPT research →</Link>
+            <Link href="/research">Explore all Stratellar research →</Link>
           </nav>
         </Container>
       </div>
```

### 6.4 Hemerdon (FI001)

`app/research/hemerdon-financing/page.tsx`

```diff
diff --git a/app/research/hemerdon-financing/page.tsx b/app/research/hemerdon-financing/page.tsx
index 1d8abaa..487f429 100644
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
@@ -225,6 +222,9 @@ export default function HemerdonFinancing() {
             ))}
           </ul>
           <p className="mt-8 max-w-3xl font-display text-sm leading-7 text-muted">
+                  Stratellar published as Strategic Materials Policy Tracker when this study was released. The memo, deck and model keep that name.
+                </p>
+          <p className="mt-4 max-w-3xl font-display text-sm leading-7 text-muted">
                   This research reflects the stated evidence cutoff. Financial checking was internal, and external review remains outstanding. Investment decisions require an independent assessment.
                 </p>
           <Link href="/research/tungsten-supply-security" className="mt-6 inline-block font-display text-sm text-accent underline underline-offset-4 hover:text-foreground">
```

### 6.5 Antimony

`app/research/antimony-supply-resilience/page.tsx`

```diff
diff --git a/app/research/antimony-supply-resilience/page.tsx b/app/research/antimony-supply-resilience/page.tsx
index b81fb27..8080981 100644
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
@@ -205,6 +202,9 @@ export default function AntimonySupplyResilience() {
                   “U.S. Antimony Supply Resilience, 2027–2031.” Strategic Materials Policy Tracker,
                   Applied Strategy 001 (November 2026).
                 </p>
+                <p className="mt-4 font-display text-sm leading-7 text-paper-muted">
+                  Stratellar published as Strategic Materials Policy Tracker when this study was released. The study&rsquo;s files and citation keep that name.
+                </p>
               </section>
             </article>
 
```

### 6.6 Tungsten

`app/research/tungsten-supply-security/page.tsx`

```diff
diff --git a/app/research/tungsten-supply-security/page.tsx b/app/research/tungsten-supply-security/page.tsx
index 511fe5d..f8d136d 100644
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
 
@@ -79,7 +76,7 @@ const sections = [
     id: "section-4",
     paragraphs: [
       "Japan's supported projects focus on turning tungsten inputs into materials manufacturers can use. Allied Material plans new powder and tungsten-carbide equipment and a plant intended to lift capacity to roughly 1.5 times the existing level, with operations targeted for the first half of fiscal 2028. Japan New Metals plans to expand its Akita operation to process scrap into ammonium paratungstate (APT).",
-      "JOGMEC lists grant decisions of approximately ¥7.5 billion for Allied Material and ¥2 billion for Japan New Metals. The latter is a more advanced funding status than the earlier announcement captured in SMPT's frozen project data. Still, an award decision and a paid grant are different events; neither by itself establishes that equipment has been installed or additional tungsten has been produced.",
+      "JOGMEC lists grant decisions of approximately ¥7.5 billion for Allied Material and ¥2 billion for Japan New Metals. The latter is a more advanced funding status than the earlier announcement captured in Stratellar's frozen project data. Still, an award decision and a paid grant are different events; neither by itself establishes that equipment has been installed or additional tungsten has been produced.",
       "Mitsubishi Materials reports about ¥8 billion in planned investment for the Japan New Metals programme and a target of 2,400 tonnes of annual APT capacity, expressed as WO3 equivalent, with operations scheduled for April 2029. The figure is planned total capacity in a specified chemical equivalent, which matters when comparing it with production targets for other tungsten products.",
     ],
     sources: [
@@ -104,7 +101,7 @@ const sections = [
     id: "section-6",
     paragraphs: [
       "For Hemerdon, the test is sustained production and accepted deliveries alongside the loan's repayment schedule. For Japan's conversion plants, grant awards will need to be followed by spending, installation and saleable output. EU designations will matter most when projects obtain permits, finance and construction progress. China's licensing system needs to be assessed through actual transactions.",
-      "This comparison draws on SMPT data frozen at commit `4fc59c7ea38ca788eb7537353274a953c90e13eb` and official and corporate disclosures available through 3 November 2026. The selected records cover 11 events, eight projects, eight designations, six financing rows and two control clauses. Several refer to the same underlying projects or interventions, so the record counts are not counts of independent outcomes.",
+      "This comparison draws on Stratellar data frozen at commit `4fc59c7ea38ca788eb7537353274a953c90e13eb` and official and corporate disclosures available through 3 November 2026. The selected records cover 11 events, eight projects, eight designations, six financing rows and two control clauses. Several refer to the same underlying projects or interventions, so the record counts are not counts of independent outcomes.",
       "Across the four markets, the point at which a policy becomes useful to a buyer varies. A licence decision, a loan drawdown and a plant opening each show a different stage of implementation. Ultimately, reliable supply will depend on whether the relevant material reaches customers in a usable form and on workable commercial terms.",
     ],
     sources: [
@@ -210,8 +207,9 @@ export default function TungstenResearchDossier() {
               ))}
               <section aria-labelledby="research-record-heading" className="pt-10">
                 <h2 id="research-record-heading" className="font-display text-base font-semibold">Research record</h2>
-                <p className="mt-3 font-display text-sm leading-7 text-paper-muted">Research cutoff: 3 November 2026. The comparison uses the SMPT dataset frozen at GitHub commit <a href="https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/commit/4fc59c7ea38ca788eb7537353274a953c90e13eb" target="_blank" rel="noopener noreferrer" className="font-semibold underline decoration-2 underline-offset-4">4fc59c7</a>, supplemented by the original sources linked above. The complete dossier contains the supporting exhibits, original-source register and methodology.</p>
+                <p className="mt-3 font-display text-sm leading-7 text-paper-muted">Research cutoff: 3 November 2026. The comparison uses the Stratellar dataset frozen at GitHub commit <a href="https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/commit/4fc59c7ea38ca788eb7537353274a953c90e13eb" target="_blank" rel="noopener noreferrer" className="font-semibold underline decoration-2 underline-offset-4">4fc59c7</a>, supplemented by the original sources linked above. The complete dossier contains the supporting exhibits, original-source register and methodology.</p>
                 <p className="mt-4 font-display text-sm text-paper-muted">Suggested citation: Yang, Benjamin. “Tungsten Supply Security.” Strategic Materials Policy Tracker, Research Dossier 001 (November 2026).</p>
+                <p className="mt-4 font-display text-sm leading-7 text-paper-muted">Stratellar published as Strategic Materials Policy Tracker when this study was released. The study&rsquo;s files and citation keep that name.</p>
               </section>
             </article>
             <aside className="lg:sticky lg:top-32">
```

### 6.7 Shared component printed on the Escondida page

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
