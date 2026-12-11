# Sample deliverables on the Advisory page

The Advisory page (`/advisory`) presents five commissioned research offerings. Beside each one it shows **Representative research**, which is Stratellar's independent published work. A **sample deliverable** is a different thing: a work product prepared specifically to show what an offering delivers, such as an executive memorandum, a market assessment, a presentation, a financial model, a project register, or a dataset.

No sample deliverable has been approved yet, so the page shows none and prints no heading, placeholder, or notice in their place. Adding one is a data change. The page needs no redesign.

## Before a file is added

1. **Founder approval of the file itself.** Approval of an offering's copy is not approval of a sample.
2. **Nothing confidential.** A sample is not client work. It carries no client name, commercial terms, or material from an engagement. A sample built on a hypothetical situation says so on its first page.
3. **Publication gates.** A sample that states research findings, figures, or legal classifications goes through the same evidence and editorial review as any other research release ([publication and review workflow](publication-and-review.md)). A human reviewer approves it; an automated check does not.
4. **No prices, turnaround commitments, or outcome claims** in the file, its title, or its note.

## Adding one

1. Commit the approved file under `public/samples/`, with a stable lowercase name, for example `public/samples/market-assessment-sample.pdf`.
2. Add one entry to `sampleDeliverables` in [`lib/commissioned-research.ts`](../../lib/commissioned-research.ts):

   ```ts
   export const sampleDeliverables: ReadonlyArray<SampleDeliverable> = [
     {
       offering: "bespoke-market-assessment",
       title: "Market assessment",
       format: "PDF",
       detail: "24 pages, with analytical exhibits",
       href: "/samples/market-assessment-sample.pdf",
     },
   ];
   ```

   | Field | What it holds |
   | --- | --- |
   | `offering` | The offering it represents: `targeted-intelligence-brief`, `bespoke-market-assessment`, `competitive-supply-chain-intelligence`, `financial-analysis-modelling`, or `regulatory-policy-assessment`. |
   | `title` | What the file is, in sentence case. |
   | `format` | `PDF`, `XLSX`, `PPTX`, `DOCX`, `CSV`, or `ZIP`. It must match the file's extension. |
   | `detail` | One short fact a reader can check against the file: its length, its tabs, what it holds. |
   | `href` | The file's path as served, beginning `/samples/`. |

3. Run `npm run test`, `npm run typecheck`, and `npm run build`, then check `/advisory` at desktop and mobile widths.

The heading **Sample deliverables** then appears under that offering, above **Representative research**, with the file listed in the same row style as the published documents. An offering with no entry is unchanged. Several entries for one offering are listed in the order they appear in the register.

## What the tests hold

`tests/commissioned-research.test.ts` fails if a registered file is missing from `public/`, if its extension differs from its `format`, if it names an unknown offering, if two entries share a path, or if the page prints the heading for an offering that has no entry.

## Removing or replacing one

Delete the entry and the file in the same change. To replace a file, keep the path only when the new file is a correction of the same document; a different document takes a new path, so an old link never opens something the reader did not expect.

## What this register does not cover

Published studies and their files belong to `studies` in the same module and must match what each study's own page publishes. A new format beyond the six listed needs an addition to `WorkProductFormat`. A sample that needs its own web page, a preview image, or gated access is a separate piece of work and should be scoped as one.
