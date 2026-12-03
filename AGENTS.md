<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Name

The public name is **Stratellar**, with the descriptor **Strategic Materials Intelligence**. Use it in all new public copy, metadata, documents and templates; `lib/site.ts` is the source for the name, descriptor and tagline, and `docs/brand/STRATELLAR_BRAND_SYSTEM.md` documents the identity. The company is **Stratellar LLC** (`site.legalName`); use the legal name in the footer, About, contact and publisher metadata, and "Stratellar" everywhere else. Stratellar has three capabilities under one name: Intelligence (source-linked records, with Controls the first dataset available under a commercial licence), Research (published studies) and Advisory (selective, individually scoped research and advisory engagements). Use institutional language; retain accurate leadership identification on About and individual attribution where required. Name a customer or describe a commercial engagement only when the founder has cleared the exact public claims and the applicable agreement or written permission permits disclosure. Distinguish commercial engagements from independent research and illustrative work. Do not imply partnerships, endorsements, successful integration, customer outcomes or staff the company does not have; do not disclose confidential commercial terms or use customer marks without written permission. Do not state prices or licence terms without separate authorization, or present Stratellar as a licensed or regulated adviser: it provides no legal, investment, engineering, lobbying or transaction services. Label illustrative questions and representative work products as such. Public data remains free under its stated licence; commercial licensing is a separate written arrangement.

The project published as Strategic Materials Policy Tracker (SMPT) until the Stratellar launch. That name stays wherever changing it would break a reference or misstate a record: file and skill names (`SMPT_*`, `smpt-*`), environment variables, citation keys, dataset versions, schema identifiers, workflow names, historical repository and deployment references, dated review records, and the files of research released under the earlier imprint (`public/research/**`). Name the earlier imprint only where provenance or compatibility needs it; do not add "formerly" lines elsewhere. `docs/brand/STRATELLAR_CUTOVER.md` documents production addresses and historical compatibility.

## Institutional research authorship

Corporate research web editions use Stratellar as the byline and institutional author in public listings and metadata. Keep accurate individual research and review records and honor agreed credits; obtain contributor consent before removing existing public credit. Preserve original editions, bibliographic provenance, source authorship, and the founder's About-page identification. Apply the research house style and existing human release gates.

## Mandatory publication writing guide

For every new or substantially revised public-facing research article, policy analysis, report, executive memo, social research edition or publication landing page, **read [Stratellar Research Publication House Style](docs/research/SMPT_RESEARCH_PUBLICATION_HOUSE_STYLE.md) before drafting and revisit its natural-language review checklist before delivery**. This requirement applies to narrative articles and website copy, not just decks. It complements the legal/source and publication gates below; a fluent rewrite must never erase a material qualifier, source or legal-status distinction. Automated adherence checks can verify the guide is routed and files compile, but human editorial judgment is still required to approve the writing. For every candidate, explicitly complete the guide’s qualitative reread of voice, paragraph rhythm, argument continuity, headlines, enumerations and unnecessary negations, then record concrete observations in the existing review handoff. This applies to reports, presentations, data notes and advisory writing as well as web copy; zero flags are not editorial approval.

Read and apply the house style's [founder-approved Stratellar editorial voice](docs/research/SMPT_RESEARCH_PUBLICATION_HOUSE_STYLE.md#founder-approved-stratellar-editorial-voice) for all new or revised reader-facing institutional writing, including commercial communications and outreach, subject to their specific format and compliance rules. Use its ten acceptance criteria in the existing editorial review; record qualitative observations rather than a score. Preserve factual and legal precision, and adapt technical density to the audience.

For future and substantially revised reader-facing reports, decks, memos, articles, data notes, social editions and advisory outputs, apply the house style's [editorial accessibility requirement](docs/research/SMPT_RESEARCH_PUBLICATION_HOUSE_STYLE.md#editorial-accessibility--required-at-every-reading-depth): lead with an understandable commercial question and supported finding, explain specialist terms through their function, and separate executive, analytical and technical depth as the format permits. Check the opening, jargon and acronym load, commercial relevance, and (for decks) the headline-only sequence in the existing qualitative review. Preserve exact evidence, material qualifications and specialist verification. Do not rewrite frozen issued editions without separate authorization.

## Automatic research covers (presentation-only)

Every new `app/research/<slug>/page.tsx` publication must include `<ResearchCover data-cover={slug} />` in its hero, and the research-index card must use the same component. The cover resolver in `lib/photography.ts` automatically chooses a provenance-registered documentary image when the subject is a precise match, and otherwise renders a branded material or general-research plate. A new publication needs no manually selected cover. Do not use image searches, synthetic documentary imagery, or geographically misleading photographs as automatic fallbacks.

Cover assignment, cropping and image-registry updates are **exempt from human editorial approval** when they are purely presentation changes; automated provenance, copyright, accessibility, build and visual checks still apply. Adding or changing research prose, figures, legal classifications, citations, substantive metadata, or a new publication remains under the existing human review and release gates. Do not exempt an entire page or broad metadata fields just to bypass approval. See `docs/research/AUTOMATIC_COVER_POLICY.md`.

## Website editorial and interface standard

Use concise, specific, natural editorial copy. A visible sentence must provide a fact, clarify a material distinction, or help the reader navigate. Remove duplicate introductions, ornamental microcopy, question-shaped labels, generic slogans, and repeated platform self-explanations. Prefer publication titles, authors, dates, record fields and source links to promotional prose. Keep navigation labels short and place technical explanations in methodology, contextual disclosures, or accessible detail views.

Do not remove source attribution, legal/financial status distinctions, uncertainty, methodological qualifications or accessibility information to achieve shorter copy. Check the resulting page at mobile and desktop widths; compare before/after reading time, navigation clarity and content availability. This standard applies to all new public pages and future revisions.

## Institutional typography

Apply the [Stratellar brand system](docs/brand/STRATELLAR_BRAND_SYSTEM.md#4-typography) to web pages, intelligence interfaces, web research, commercial and marketing materials, and new social editions. Use Boska 500 for large display and 600 for substantial editorial headings. Use Switzer 400–600 for reading, UI and compact analytical type, and JetBrains Mono for identifiers and code. Use the repository’s pinned [Fontshare acquisition](docs/brand/fonts/README.md) and check the actual render at the smallest intended reading size. Preserve the official lockup.

Formal PDFs and memos, financial intelligence decks, advisory and consulting presentations, and formal analytical templates follow the [formal publication type policy](docs/design/PUBLICATION_DESIGN_SYSTEM.md#type). Use the [social template](docs/institution/templates.md#linkedin-research-carousel) for new LinkedIn research editions. Preserve issued research and historical social files.

## Stratellar editorial positioning

Treat Stratellar as a comparative economic-security and industrial-policy research platform, not as a China- or Mandarin-centered project. Apply these principles to all public-facing copy, metadata and project documentation:

- **Geographically neutral:** Organize comparisons by policy instrument, material, jurisdiction and evidence. Do not cast China as the default subject and other jurisdictions as reactions; retain country-specific facts where supported. Coverage is selective and uneven, not equivalent across countries.
- **Economically substantive:** Explain trade and legal controls, industrial policy, public financing, investment, stockpiling and implementation with precise status distinctions. Do not confuse announcements, commitments, disbursements and physical operations.
- **Evidence-driven:** Connect policy measures, official rationales, financing, projects and reported industrial observations to attributable primary sources. Preserve unknowns and distinguish government claims, issuer reports and independent verification; shared dates or materials do not prove causality.

For **Applied Strategy** and **Financial Intelligence** research products, read [the permanent Four-Layer Analytical Framework & Applied Strategy Standard](docs/research/SMPT_APPLIED_STRATEGY_STANDARD.md) before drafting a deck, model or recommendation. Treat these as separate analytical products: test policy → capital allocation → execution → commercial implications; label evidence versus assumptions and scenarios; preserve original-source traceability and keep projections out of the source-linked tracker.

For every new or revised Stratellar research deck, also read [Presentation Standard v2](docs/design/presentations/SMPT_PRESENTATION_STANDARD_V2.md), [Exhibit and Chart Rules](docs/design/presentations/EXHIBIT_AND_CHART_RULES.md), and the mandatory [Editorial Authenticity & Visual Integrity Standard](docs/design/presentations/EDITORIAL_AUTHENTICITY_AND_VISUAL_INTEGRITY.md). Record the five review gates in the publication QC handoff. Prefer affirmative, specific analytical prose; preserve material factual negations and evidence distinctions. Do not infer human approval from automated review.

Also apply the [Visual Repertoire & Consulting References](docs/design/presentations/VISUAL_REPERTOIRE_AND_REFERENCES.md): plan exhibit families in the existing slide manifest, actively consider graphics for timing/change/state questions, and review the contact sheet for purposeful visual variety. Keep the formal deck type policy and Stratellar’s visual identity consistent; retain tables where precise comparison warrants them. External examples are linked and discussed, while Stratellar graphics remain original and editable.

Preserve the existing schema, source rights, reviewer authority and publication gates when changing language. Do not rewrite historically or country-specific sourced records merely to make aggregate messaging geographically neutral.

## Institutional knowledge

Use the [Stratellar institutional library](docs/institution/README.md), approved for internal pilot use, for task-specific routing across research, financial modeling, editorial work, visuals, imagery, advisory, commercial materials and review. Open the relevant route on demand. Existing data, brand, publication and human-approval rules govern their respective work.
