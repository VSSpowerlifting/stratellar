# Stratellar research publication house style — v4

**Adopted on 4 November 2026; typography updated on 6 November 2026; aligned with the Architectural Research Studio identity on 11 November 2026.** Applies to the website, social research editions, executive memos, long-form research dossiers, and reader-facing research pages. Existing publication binaries remain frozen until a separately reviewed and verified replacement is authorized. The v4 voice revision, adopted on 1 December 2026 with the founder's authorization to release FI003 version 1.1, governs new and re-issued publications; it does not restyle any frozen binary.

The formal publication tokens in `docs/design/publication-tokens.json` specify palette, chart series, type and geometry. The web and formal formats share palette and series colours. `docs/design/PUBLICATION_DESIGN_SYSTEM.md` explains how decks, memos, covers and exhibits apply it. `tests/publication-tokens.test.ts` fails when the tokens drift from the website.

## Publication identity

- Use the Studio palette: plaster (#F6F5F1) as page and slide ground, chalk (#FBFAF7) for quiet panels, graphite (#1B1E21) for text, rules and primary marks, slate (#555B61) and faint (#61666C) for secondary text and captions, hairlines (#DBD8CF, #B5B1A5), and malachite (#1F5C4D) as the single emphasised mark and for links. Hematite (#9A3324) means declines, controls or ended status; ochre (#9A6A12) marks designations and cautions and is never used for small text. Colour carries meaning or nothing: no gradients, tinted cards or drop shadows. Data series may add the accessible categorical set in the token file, with dash patterns distinguishing series.
- **Web research** is set in Newsreader throughout: light and regular weights for titles, regular for reading text, medium for headings and emphasis, italic for dates and kickers. **New social editions** use Boska 500 for large display, Boska 600 for editorial titles and substantial headings, and Switzer 400–600 for reading text, small headings, exhibits, captions and supporting copy. Apply the [brand system’s roles and licensing](../brand/STRATELLAR_BRAND_SYSTEM.md#4-typography) and check the smallest intended reading size.
- **Formal research PDFs, executive memos and analytical presentations** use Spectral for covers, dividers and large editorial statements, and Archivo for reading text, analytical titles, tables, chart labels and sources. The formal build requires both faces. Its font-embedded PDF is canonical alongside the editable PPTX. Verify the PDF with `pdffonts`.
- Use JetBrains Mono for source identifiers, codes, literal URLs and programming notation. Use tabular numerals for dates and aligned figures, in Newsreader on the web and in Archivo where supported in formal output.

## Public research categories

The public research index and article headers use **two categories only**:

- **Policy Research** — original research dossiers and shorter policy analyses grounded in policy instruments, source records, implementation and industrial effects.
- **Strategy & Finance** — financial intelligence, capital-allocation studies and applied strategy cases involving explicit assumptions, scenarios and decision models.

Use these reader-facing labels consistently in article headers, the research index and metadata. Titles, bylines and publication dates do the rest of the explanatory work. Avoid promoting internal project numbers (R001, FI001, FI002, Applied Strategy 001, Policy Analysis 001) into public category headings. **Keep existing report and model identifiers in filenames, evidence registers, archival records and suggested citations** so that references to published research remain stable. Descriptions such as *report*, *dossier*, *financial model* and *strategy deck* remain appropriate when they accurately name a downloadable format.

This is an editorial grouping, not a change in method. Legal-status research, forecast-based financial modeling and hypothetical strategy cases retain their separate evidence, scenario and publication standards.

## Institutional authorship (web editions)

Use Stratellar as the institutional byline for corporate research listings, article headers and web-edition author metadata, including Open Graph and structured data. Use Stratellar LLC as the publisher. Individual opinion pieces may use named authors. Maintain accurate named contributor and reviewer records; honor agreed credit and obtain consent before removing previously promised or published credit. Make contributor confirmation available on request. Preserve original editions, their citations, imprints, source attributions, and audit records; distinguish citations of the web edition from citations of issued artifacts. This policy does not authorize a research release or override review gates.

## Language and evidence

### Institutional voice

Write with the cultivated, commercially literate precision of an experienced financial journalist and institutional research analyst. Lead with a specific supported finding, then explain the mechanism and commercial consequence. Financial Times long-form financial journalism is a quality reference, not a style to imitate mechanically.

- Prefer affirmative propositions and integrate material qualifications where they change interpretation. Retain necessary negative facts, legal distinctions, and evidence limits.
- Develop narrative paragraphs through relationships and consequences. Replace numbered prose, repeated “whether” clauses, and semicolon-separated checklists with an argument when the sequence is not itself meaningful. Preserve functional tables, navigation, timelines, source registers, and enumerated contract clauses.
- Use fronted adverbial or participial clauses where natural, varying longer analytical sentences with shorter consequential ones. Avoid repetitive bold paragraph leads, fragments, and mechanical transitions.
- Use precise financial, industrial, and commercial vocabulary, the Oxford comma, and occasional familiar expressions such as vis-à-vis, de facto, or du jour only where idiomatic. Complexity and foreign expressions are not requirements for every paragraph.
- Write concise, commercially meaningful headlines that accurately reflect the scope of evidence. Avoid exaggerated contrast, unsupported causality, generic stakes, and repeated defensive qualifications.
- Establish the industrial and commercial stakes before introducing technical mechanics. A reader should know what is being built, financed, or contested, and why it matters commercially, before meeting a covenant, a draw condition, or an accounting treatment.
- Present companies, governments, and financial institutions as active participants that negotiate, commit, draw, defer, and decide. Name the actor and the action in the subject and verb rather than describing transactions in the passive voice.
- Build narrative momentum through decisions, mechanisms, and consequences: what a participant chose, how the instrument works, and what follows for cash, risk, or execution. Each paragraph should advance that sequence rather than restate it.
- Explain complex financial arrangements in accessible yet sophisticated professional prose. Define the instrument through what it does for the parties, then give the precise legal or accounting term and its source.
- Keep analytical independence from the institutions being studied. Narrative clarity never licenses adopting a participant's framing, promotional vocabulary, or silence about costs and risks; attribute self-descriptions to their speaker and test them against filings.

J.P. Morgan's account of its role in MP Materials' July 2025 Defense transaction (["MP Materials", J.P. Morgan Insights, 2 October 2025](https://www.jpmorgan.com/insights/banking/investment-banking/mp-materials)) is a reference for the first four principles. It opens with industrial stakes, keeps the government and the company in motion, and explains the price floor, offtake, and financing in plain professional language. It is a reference for structure only. As the bank's own marketing of a mandate, it omits risks and costs and is not internally consistent on every figure; Stratellar research must supply both the narrative clarity and the independence that piece lacks.

### Founder-approved Stratellar editorial voice

**Cultivated, commercially literate, analytically rigorous, intellectually independent, and accessible.** The founder approved this consolidated voice direction on 1 December 2026 (Eastern time). Apply it to new and substantially revised reader-facing work across research, presentations, advisory, intelligence documentation, and public communications. This section complements the existing evidence and release requirements and does not authorize replacement of frozen editions.

Stratellar should read like an experienced financial journalist with a background in corporate strategy, industrial economics, and geopolitical analysis. The writer should possess considerable technical knowledge but exercise restraint in displaying it. Assume readers are intelligent, professionally accomplished, and curious, but may lack specialized knowledge of the particular industry being discussed.

#### Institutional influences

| Reference | What to learn |
| --- | --- |
| Financial Times — editorial sophistication | Cultivated prose, narrative momentum, historical context, intellectual curiosity, varied sentence construction, and the ability to make obscure commercial developments interesting. |
| J.P. Morgan — commercial accessibility | Explain complex financial arrangements through their practical functions, the institutions involved, and the business objectives they serve. |
| McKinsey — analytical structure | Clear governing arguments, disciplined reasoning, consequential findings, and evidence organized around business decisions. |
| BCG — strategic interpretation | Explain why developments matter to companies, how competitive conditions are changing, and which strategic alternatives remain available. |
| Bain — commercial pragmatism | Concentrate on economics, business outcomes, decisions, and what management actually needs to understand. |

These institutions are influences, not affiliations or sources of authority for Stratellar's findings. Stratellar's identity combines their communicative strengths with original research, source-linked intelligence, and independent judgment. The J.P. Morgan article linked above is a structural reference, not independent evidence of the transaction.

#### Characteristics to embody

| Characteristic | Application |
| --- | --- |
| Cultivated | Elegant, mature prose with a strong command of English. |
| Accessible | Complex subjects explained through familiar commercial concepts. |
| Authoritative | Confidence earned through evidence and reasoning. |
| Commercially oriented | Explain consequences for costs, revenue, financing, supply, and strategic decisions. |
| Narrative-driven | Companies, governments, and individuals take actions that lead to consequences. |
| Analytical | Examine mechanisms, alternatives, dependencies, and trade-offs. |
| Independent | Maintain sufficient distance from corporate and government narratives. |
| Precise | Use exact figures, dates, definitions, and qualifications where relevant. |
| Understated | Allow the significance of the findings to emerge from the evidence. |
| Intellectually engaging | Give readers something substantive to think about beyond the immediate facts. |

#### Preferred prose mechanics

- **Fronted adverbial and participial clauses.** Use them to establish context, timing, or analytical relationships before introducing the main proposition.
- **Longer, carefully constructed sentences.** Embrace syntactic complexity when it allows an argument to develop naturally. A long sentence can be highly readable when its ideas follow logically.
- **Varied sentence rhythm.** Longer analytical sentences should coexist with shorter, consequential statements. Avoid making every sentence the same length.
- **Active institutional subjects.** Governments announce measures, banks extend credit, companies commit capital, manufacturers qualify suppliers, and customers purchase products. Abstract concepts should rarely displace actual actors.
- **Connected paragraphs.** Each paragraph should develop an argument through evidence and interpretation, with natural transitions into the next.
- **Cultivated vocabulary.** Consequently, notwithstanding, prevailing, underlying, prospective, and commensurate are appropriate when used naturally. Familiar expressions such as vis-à-vis, de facto, and du jour may occasionally add character, provided they serve the sentence. They are optional, never quotas.
- **Oxford commas and restrained punctuation.** Prefer natural grammatical connections over an abundance of em dashes, colons, semicolons, and parenthetical interruptions.

#### What to avoid

| Avoid | Illustrative example or pattern |
| --- | --- |
| Artificial contrast | “This is not merely a financing decision; it is a strategic imperative.” |
| Rhetorical negations | “This is not about building another mine.” |
| Manufactured profundity | “Capital is only one piece of a much larger puzzle.” |
| Generic AI vocabulary | Landscape, multifaceted, pivotal, transformative, underscores, paradigm shift. |
| Excessive jargon | “Capital deployment conditionality creates execution-stage liquidity constraints.” |
| Abstract noun stacking | “Industrial capacity realization dependency assessment.” |
| Mechanical enumerations | Repeatedly structuring paragraphs around firstly, secondly, and finally. |
| Excessive lists | Turning an interconnected analytical argument into a series of bullet points. |
| Formulaic triplets | Forcing every conclusion into three neatly packaged concepts. |
| Process narration | “This section examines the implications of these developments.” |
| Empty significance | “This development has important implications for the industry.” |
| Performative caveats | Repeatedly explaining what the analysis does not establish when one precise qualification would suffice. |
| Excessive hedging | “This could potentially suggest that there may be…” |
| Marketing language | Revolutionary, unparalleled, cutting-edge, actionable insights. |
| Artificial dramatic rhythm | A succession of short sentences and isolated punchlines. |
| Academic detachment | Writing about mechanisms without explaining their real-world consequences. |
| Excessive simplification | Removing meaningful financial or legal distinctions merely to shorten the text. |
| Forced sophistication | Using obscure vocabulary when an ordinary word communicates the same meaning. |

None of these is an absolute word ban. A necessary legal negation must remain, and a genuine economic contrast deserves explanation. The objection is to unnecessary and formulaic use. Preserve material uncertainty; neither understatement nor fluent prose substitutes for evidence.

#### Calibrating sophistication

The following stylized examples illustrate register, not additional findings or approval to change issued FI003:

**Overly simplistic:** MP Materials needs money to build a factory. It raised money by selling shares instead of borrowing from banks.

**Overly technical:** MP Materials' equity issuance mitigated pre-commercial debt-service exposure while introducing shareholder dilution and altering the conditionality of corporate liquidity.

**Desired Stratellar voice:** By raising $724.2 million through its July 2025 share offering, MP Materials secured capital for a period in which its new magnet plant would generate little or no operating income. For existing shareholders, the benefit of avoiding scheduled debt repayments during construction came at the cost of a smaller ownership stake.

The third version retains the financial reasoning, introduces the transaction, and explains its consequences. In actual research, verify amounts, project scope, and any allocation claims against the original evidence. The equity proceeds carried no scheduled debt service; the example does not imply that MP had no other obligations or that all proceeds were earmarked for 10X.

#### How the analysis should unfold

Move from **context** (what is happening and why the reader should care) to **development** (what the institution actually did), **mechanism** (how the arrangement works and what the evidence establishes), **commercial consequence** (how it changes economics, risk, industrial capacity, or available decisions), and **independent judgment** (what can be concluded, under which conditions, and what remains unresolved). This guides the argument rather than imposing a mechanical template on every paragraph.

#### Adapt the voice to the medium

| Medium | Preferred register |
| --- | --- |
| Website research | Financial journalism with original analytical depth. |
| Flagship reports | Institutional financial and industrial research. |
| Executive summaries | Accessible, concise, and commercially consequential. |
| Strategy presentations | Conclusion-led headlines and readable analytical exhibits. |
| Advisory memoranda | Decision-oriented, pragmatic, and specific to the reader's circumstances. |
| Technical appendices | Specialist terminology, precise definitions, contractual references, and reproducible calculations. |
| LinkedIn publications | Engaging editorial storytelling with substantive findings. |
| Intelligence documentation | Exact, consistent, functional, and technically unambiguous. |

Maintain one institutional personality while adjusting density and presentation to the reader.

#### Editorial acceptance criteria

In the existing qualitative reread and review handoff, assess all ten questions. Record concrete observations and unresolved issues; do not create a parallel approval process or substitute a numerical score for human judgment.

1. Does the prose sound like an experienced financial journalist or commercial analyst?
2. Can an informed reader outside the industry follow the argument?
3. Does technical vocabulary earn its place, and is it explained when necessary?
4. Are sentence structures varied, cultivated, and natural?
5. Do paragraphs develop connected arguments rather than enumerate observations?
6. Are commercial stakes and consequences tangible?
7. Are unnecessary negations, artificial contrasts, and generic AI constructions absent?
8. Does every material figure, qualification, attribution, and evidence distinction remain intact?
9. Do conclusions demonstrate independent analytical judgment?
10. Is the publication genuinely interesting to read?

Stratellar should be as enjoyable to read as it is useful to consult. Publications should reward both the executive who spends five minutes reading and the specialist who spends an hour examining the underlying research.

### Editorial accessibility — required at every reading depth

Write for an informed business reader who may know finance, policy or industry, but not all three. The opening must identify the actor, decision, stakes and supported answer in ordinary professional language. Introduce specialist vocabulary after the reader understands what the instrument, process or metric does. Use the exact term where precision requires it; define unfamiliar acronyms and material-specific terms on first use, and do not stack unexplained specialist terms. Familiar audience-specific terminology need not be laboriously defined.

Organize the work by reading depth rather than by internal analytical workflow:

- **Executive:** the decision, principal finding, commercial consequence and material conditions; understandable without consulting the model or glossary.
- **Analytical:** evidence, mechanisms, alternatives, risks and scenarios; explain how each supports or qualifies the finding.
- **Technical:** exact contractual wording, definitions, calculation basis, assumptions, source locators and reproducible methods; use notes, linked models or appendices where appropriate.

Adapt these layers to the format; a short note need not have three separate sections. Keep decision-critical conditions in the main text rather than burying them in an appendix. Simplifying language must not change the evidence, financing status, units, uncertainty or scope.

| Technical-first wording (illustrative) | Reader-first wording |
| --- | --- |
| Capital-recovery threshold | How much the investment must earn to recover its cost on the stated assumptions |
| Undrawn financing commitment | Financing committed subject to its terms, but not yet borrowed |
| Nameplate capacity | The plant's designed production capacity |
| Offtake agreement | An agreement governing future purchases of output |
| Issuer-reported qualification | The company reports that its product has passed qualification; identify the scope and evidence |

Use these as examples, not automatic substitutions. Preserve the actual legal and economic meaning in context. The J.P. Morgan reference above is a useful model for explaining a complex deal through actors and consequences, not for adopting a transaction participant's conclusions.

### Language and evidence boundaries

- Write descriptive headings that identify the company, jurisdiction, instrument, financing status, industrial project, or documented activity.
- Avoid two-sentence punchlines, rhetorical negations, repeated disclaimers, AI-style framing, and standalone asides explaining what the research is supposedly not.
- Explain substantive uncertainty within the analytical paragraph where it changes interpretation. Keep approved facts and financial/status distinctions: legal action, designation, approval, obligation, drawdown, disbursement, construction, commissioning, achieved output, and shipments are different observations.
- Preserve units, original amounts, dates, source identifiers, and frozen research cutoff. Editorial and presentation work must never silently become a source/data release or factual revision.

## Natural-language review — mandatory for reader-facing copy

**Before drafting:** Read this guide directly. Identify the concrete development, the reader's reason to care, and the primary-source facts that support each paragraph. Begin with the action and its consequence; introduce document numbers and methodological qualifications where they clarify the story. Write as a knowledgeable reporter or analyst explaining something to another person, rather than as a validator describing a database row.

**While writing:** Prefer complete paragraphs with specific actors, verbs, dates and cause-and-effect explanations that the evidence supports. Vary sentence rhythm naturally. Make analytical implications tangible: which contract term, regulatory date, financing condition or production constraint changes for the reader? Use tables when detailed comparison helps, but avoid repeating the same deadline or disclaimer in every row. A legal instrument can be described once in full and then referred to clearly by year and number where ambiguity remains.

**Remove on the editorial pass:**
- Repeated self-references such as “this article examines,” “the analysis does not estimate,” and “our framework shows,” when the paragraph can directly state the finding.
- Standalone disclaimers, rhetorical negations, manufactured three-part takeaways, generic “important implications” claims, and headings that merely label the writing process (“Commercial interpretation,” “Analysis: procurement”).
- Sentences that sound authoritative without identifying what the source actually establishes; avoid claiming certainty, causality, material supply effects or negotiation motives from an instrument that states only legal dates.
- Bloated chronology in prose when a timeline already supplies the dates. Keep the paragraph that explains what makes the dates consequential.

**Preserve:** Material negative facts, unknowns and boundaries when they determine interpretation. “Announcement X does not include the April rules” can be an indispensable legal distinction. The aim is precise, readable prose, never a mechanical ban on particular words. Keep every relevant source link, original-language nuance, quantitative condition, effective date, uncertainty and status distinction. Do not replace uncertainty with confident-sounding guesses.

**Examples of the desired adjustment:**

| Labored drafting | More natural, equally careful |
| --- | --- |
| “Commercial interpretation. This section does not estimate effects on prices, supply or individual firms.” | “For buyers planning deliveries into 2027, the stated suspension end date is the relevant deadline.” |
| “The instrument offers two months of stated certainty, with post-expiry standing undetermined.” | “The suspension runs through 10 January 2027. The announcement gives no date beyond that.” |
| “This analysis examines the implications of these developments for procurement stakeholders.” | “Manufacturers relying on the affected inputs need to check which provisions govern their orders after the suspension ends.” |

**Before handing off a publication**, perform one focused editorial read of the rendered text, not just the source code. Check: Is the opening worth reading? Does each paragraph contribute a fact or meaningful interpretation? Do readers understand the commercial stakes without being told that they are “significant”? Does the conclusion add a real point rather than repeat the lead? Are any negations legally necessary? Are uncertainty, quotation, dates, instrument scope and links unchanged? Read at mobile and desktop widths. Note unresolved editorial questions in the review handoff; an automated checker cannot certify natural voice.

### FI003 teaching examples

The following examples adapt the issued FI003 manuscript at its original evidence cutoff. They illustrate editorial direction, not new research or a revised financing conclusion.

| Labored drafting | Preferred direction |
| --- | --- |
| “Stratellar’s assessment rests on the absence of fixed charges before 10X earns operating receipts, not on equity being the cheaper source of capital.” | “During the years preceding 10X’s first operating receipts, equity offered MP the advantage of capital without scheduled debt service. A comparison of financing costs would require the terms of the alternative facility, which remain undisclosed.” |
| “These are company-wide figures. They cannot be read as 10X spending, and they do not establish a 10X funding gap.” | “As consolidated figures covering MP’s entire business, they inform an assessment of corporate liquidity; 10X expenditure and any project-level funding gap remain unquantified by these figures.” |
| “A chief financial officer with the missing terms in hand would test four things: whether principal repayment begins …” | Develop the relationship between the timing of offtake receipts and principal repayments, then explain how draw conditions and lender recourse affect the comparison with equity dilution. Preserve all four tests without an artificial numbered sequence. |
| “The joint commitment … never funded. It supported the closing.” | “Having supported the Defense transaction’s closing, the joint commitment was reduced dollar for dollar by the offering and subsequent revolver before expiring undrawn.” |

**Required qualitative reread:** Before handoff, reread the complete candidate as a publication, not as a sequence of isolated paragraphs. Assess voice, opening, paragraph rhythm, argument continuity, headline accuracy, repetitive lists and negations, and whether qualifications remain intact. Check whether an informed reader outside the subsector can understand the opening and commercial implications, whether jargon and acronyms are explained when needed, whether technical depth is placed appropriately, and whether a deck's headlines alone convey a coherent argument. Record specific readability observations in the same review notes. The actual human reviewer must describe the result of this reread in the existing copy-review notes (or the applicable formal-artifact review record). Include concrete examples of improvements or remaining issues. This applies to web editions, research reports, presentations, data notes, advisory deliverables, and public analytical copy. Zero automated findings cannot establish editorial quality. Use the existing review workflow for each format; do not create parallel approval systems.

## Editorial release gate for public research pages

**Every PR changing the research content of `app/research/page.tsx` or `app/research/<slug>/page.tsx` must pass the editorial gate in GitHub CI.** This is a publication review in addition to data validation, typechecking, linting, tests, and build. The check is scoped to public research pages for now; PDF, memo, slide, and other website publication workflows still require an explicit editorial review under this guide.

1. **Run the screening:** `npm run editorial:check` in CI (with `EDITORIAL_BASE_SHA` set to the PR's merge base with `main`) checks newly edited JSX paragraphs/headings for rhetorical negations, artificial contrasts, process narration, empty claims of significance, and narrow patterns of mechanical enumeration or repeated rhetorical negation. It specifically catches semicolon-led language such as “; it does not” and contrast-led omissions such as “but offers no explanation.” Warnings are actionable errors until fixed or justified.
2. **Read the entire candidate as published:** Before signoff, read all article copy including metadata and tables, then inspect the rendered page at both desktop and mobile widths. Check link spacing, captions, table overflow, publication dates, opening, conclusion, source links and factual/legal/financial status boundaries. A passing code build or a Vercel deployment status is not evidence of a visual read.
3. **Add a fresh review record:** Create or update `docs/editorial/reviews/<slug>.json` (or `research-index.json` for the index) **in the same PR** using `docs/editorial/REVIEW_TEMPLATE.json` as the schema. Generate the content fingerprint after the final article edit with `npm run editorial:check -- --hash app/research/<slug>/page.tsx` and record it as `contentSha256`. The fingerprint covers the page's research content: visible text, metadata, tables and data arrays, numbers, links, image sources and alt text, and the page's own logic. Any change to those invalidates a prior signoff, and the CI check then requires a record changed in the same PR. Class names, inline styles, element and component names, wrapper elements, layout props and imports used only for markup are outside the fingerprint, so a layout, typography or styling change keeps the existing signoff and needs no new record. Earlier records that carry an exact-source `pageSha256` remain valid while the file is byte-identical.
4. **Document judgment, not mechanical censorship:** A legally necessary negation or distinction may be retained by specifying the rule ID, a concrete excerpt from that paragraph, and a substantive reason in the record's `exceptions` array. A generic exception, blanket waiver or rewritten phrasing with an obsolete review hash fails.
5. **Only record completed work:** `reviewer` must identify the actual human reader, `reviewDate` must be real, and each of `readAllCopy`, `desktopPreview`, `mobilePreview` and `sourceLinksAndFacts` must have `verified: true` and specific notes. An assistant/agent may draft the review record or perform a preliminary audit but must leave unchecked fields false and identify outstanding human inspection. Never certify a review on another person's behalf.

**Scope and limits:** This is a deterministic regression screen and evidence gate, not an AI writing-quality score. It intentionally does not ban all negative constructions: facts such as “Announcement No. 18 does not apply” can be essential. The scanner approximates visible text in JSX paragraphs/headings, and a review attestation remains necessary for data-driven table strings, metadata, long-form coherence and nuanced prose. The check cannot prove the author read the preview or that the final prose is natural. GitHub repository branch rules must require the CI status check for it to prevent a deliberate manual merge that ignores failures.

## Sources and link treatment

- Primary-source hyperlinks must be **real, visible, underlined links**, set in malachite (7.1:1 on plaster) and medium or bold weight. Do not rely on color alone.
- The dossier should provide source URLs or fully resolved bibliography hyperlinks; figures should retain nearby original-source IDs or concrete source notes.
- PDFs require tested link annotations. The web research article should use a clearly underlined evidence-links treatment with adequate contrast.
- The LinkedIn edition should offer a clear route to the full publication and its evidence workbook.

## Formats

**LinkedIn research edition:** Eight pages, portrait 4:5, with a cover, jurisdictional mechanisms, finance, chronology, project comparison, industrial support, evidence matrix, and research-access page. Use the [LinkedIn carousel template](../institution/templates.md#linkedin-research-carousel) and check labels, figures and source notes at phone size.

**Executive memo:** Two letter-size pages, strong central findings, evidence table, and full report link. Spectral title, a hairline rule, Archivo body at 0.9 in margins; generated by `scripts/publication/memo.py`.

**Long-form dossier:** Letter-size, two-column research prose, typically 9.5–10.5 pt body with 14–15 pt leading, full-width complex tables/figures, an appendix with source register and methods. Let length be determined by editorial content rather than a target page count.

## R001 publication integrity

The author-approved R001 public release was published from main commit `10f70abc35484c8c0d1582af9e183d750793575c` on 4 November 2026, using the research corpus frozen at `4fc59c7ea38ca788eb7537353274a953c90e13eb` and a 3 November 2026 source cutoff.

The newly approved editorial-design candidates have the following **local** SHA-256 digests; those digests do not attest to GitHub deployment:

| Intended public file | Candidate source filename | Pages | Candidate SHA-256 |
| --- | --- | ---: | --- |
| `public/research/r001/tungsten-supply-security.pdf` | `SMPT_R001_Dossier_Editorial_Final.pdf` | 23 | `31ca303c95940776508cc071e32295f3fefa45f832dab252a0842d51d2370d8a` |
| `public/research/r001/tungsten-supply-security-memo.pdf` | `SMPT_R001_Executive_Memo_Editorial_Final.pdf` | 2 | `a2e642908f9829d17cbfc360b33c2c92c31204d76894b26cb5e069ffc9ba27fb` |
| `public/research/r001/tungsten-supply-security-slides.pdf` | `SMPT_R001_LinkedIn_Editorial_Final.pdf` | 8 | `1cd5895ea12ebe6a8963117c26fa9b4fcd93f6d252a76684c3e2107dae4303c6` |

**Release gate:** Keep the original public PDF binaries, links, and their original checksums in `docs/research/r001-tungsten-publication-2026-11-04.md` until the three approved candidate assets are installed. The replacement must compare source facts and exhibit fidelity against the exact author-approved public files, render and inspect all pages, validate the new file hashes and link annotations, update publication manifest and 26-page UI label to 23-page, run repo checks, and verify the exact production deployment. Preserve the evidence workbook unchanged and record this as a format revision rather than a newer research cutoff. No user-facing claim of an updated PDF release until the new assets are live.
