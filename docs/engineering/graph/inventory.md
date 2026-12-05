# Relationship inventory and domain decisions

Brief §5 and §6. Every field in the published corpus that points at another record, or describes a link, is listed here with what the graph does with it. Counts are for corpus `7d37caae…`. File references: `T` is `lib/types.ts`, `M` is `lib/dataset-manifest.ts`, `V` is `scripts/validate-capital-control.ts`.

Classes: **1** structural reference (containment or citation); **2** a relationship a field states and evidence cites; **3** an association derived from shared values; **4** an analytical hypothesis. The graph emits classes 1 and 2 only.

## Families that become edges

| Family (field) | Graph type | Class | Evidence granularity |
| --- | --- | --- | --- |
| `events.jurisdiction` | `event_jurisdiction` | 1 | record: only the event's own `sourceIds` |
| `events.affectedMaterialIds` | `event_affects_material` | 2 | record |
| `events.supersededByEventId` | `event_superseded_by` | 2 | record: the successor event's `sourceIds`, since the superseded event's own documents predate the change. The builder now fails on a status mismatch, an older successor or a cycle. |
| `framing.eventId` | `framing_event` | 1 | link: the claim's own source |
| `framing.actor` | `framing_stated_by` | 2 | link |
| child-row `eventId` (finance, control, designation) | `event_finance`, `event_control`, `event_designation` | 1 | record. `eventId` has no `supports` key (V:97–106), so the edge cites the row's evidence as a whole. |
| `relationships[]` (`part_of`, `drawn_from`) | `finance_part_of`, `finance_drawn_from` | 2 | link: each entry has its own source and locator |
| `providerOrgIds`, `recipientOrgIds` | `finance_provided_by`, `finance_received_by` | 2 | field group: one source may back a list of names |
| `projectId` | `allocative_finance_project` | 2 | field group; money stays on the row |
| `associatedProjectIds` | `nonallocative_finance_project_association` | 2 | field group; never allocative |
| `programmeId` (finance) | `finance_under_programme` | 2 | field group |
| `materialIds` (finance, control, project) | `finance_covers_material`, `control_covers_material`, `project_covers_material` | 2 | field group |
| `legalBasisEventIds` | `control_legal_basis` | 2 | field group |
| `modifiesMeasureIds` | `control_modifies_control` | 2 | field group. One untyped verb (modify, suspend or replace); the modifier's `measureType` says which. |
| `organizations.parents[]` | `organization_part_of`, `organization_established_by` | 2 | link |
| `sponsorOrgIds` | `project_sponsored_by` | 2 | field group |
| `programme.administeringOrgIds`, `parentProgrammeId` | `programme_administered_by`, `programme_part_of` | 2 | field group |
| designation `projectId`, `programmeId`, `holderOrgIds` | `project_designation`, `designation_under_programme`, `designation_held_by` | 2 | field group. A designation is standing, never capital. |
| milestone `projectId` | `reviewed_project_milestone` | 2 | link: a reviewer read the publisher's statement |

## Families kept as attributes

These are read from `records[key]` and never become edges in Phase I.

- **Stages.** Four different meanings share one vocabulary: a commitment's `stages` (where the money goes), a clause's `controlledStages` (the stage the covered items belong to, not what the clause restricts), a project's `stages` and a designation's `stages` (the stage at which the project is recognised). They must never be merged into one predicate.
- **Designation materials.** A designation's `materialIds` (83 references across 59 designations) are resolved by the builder but not emitted as edges; the project's own `project_covers_material` edges carry material coverage.
- **Target scopes and free-text targets.** `targetScopes` (`all_jurisdictions` on 26 clauses) is not expanded into one edge per country (M:297). `targetEntities`, `targetEndUsersAsStated` and `targetEndUsesAsStated` are free text; mapping them to organizations would be new coding work.
- `targetJurisdictions` resolves only by country code and is used for CN and US. It is listed in the manifest but not yet an edge type; it would be a useful extension (see the roadmap).
- Status histories, `terms`, `outcomes` and `financialAmountHistory`: each entry carries its own source, and the slice reads them on its two clocks.
- Actor and jurisdiction codes: commitment `providerJurisdiction` and organization and programme `actor`. The validator checks that they agree; the graph keeps them as attributes.
- `jurisdictions.eventIds` and `materials.eventIds` restate exactly the links events already hold through `jurisdiction` and `affectedMaterialIds`. A material's or jurisdiction's own `sourceIds` cite its profile text. The builder resolves all four; they add no edges.
- `modifiesExternalInstruments` (instruments outside the corpus), `stageAllocation` and `materialAttribution` (structures on a commitment).
- Free text that names a body but is not joined to a record: `events.issuingBody`, commitment `legalAuthority`, `provider`, `recipient`, `facility` and `locations`.
- Labels: mechanisms, sectors, framing categories, `measureType`, `direction`, product codes, milestone `kind`, `scope` and `claimMode`.

## Derived views (class 3, never edges)

`stageResponseMap`, `stageLatticeGaps` and `controlsAtProjectStages` (`lib/capital-intelligence.ts`) show where capital, controls and designations meet on a material and stage. The module itself says an overlap does not mean a project is affected. Portfolios, flows, co-investment and the material ledger are aggregations over edges the graph already holds. They stay where they are, and money is totalled only in `totalCommitments`.

## Patterns that hold today but are not enforced

- A framing claim's actor equals its event's jurisdiction (60 of 60).
- A framing claim's source is among its event's sources (60 of 60).
- A designation's holders are among the project's sponsors (59 of 59).

The graph does not rely on any of them. Enforcing them belongs in `npm run validate`, which is a maintainer decision.

## Domain decisions (§6)

| Question | Decision for Phase I | Why |
| --- | --- | --- |
| Is a **facility** an entity? | No. The project is the asset entity. `facility` and `locations` stay as attributes on the row or project. | The corpus has no facility registry. A facility node would need its own id policy, evidence and duplicate review, and no workflow yet needs a level below the project. |
| Is **capacity** an entity or a figure? | Neither in the graph. Capacity appears as an attributed `outcome` (for example `annual_capacity`, stated by the recipient) or as a `capacity_covenant` term. It is shown with its speaker and never summed or treated as available supply. | Hard rule 6: a recipient's stated plan is not a government status or a measured output. Workflow C repeats this in its "does not mean" column. |
| Are **supply-chain stages** nodes? | No. Stages stay attributes with four distinct meanings. | A stage node would make "two records share a stage" a one-hop path, which is the co-occurrence the graph forbids. It would also merge four predicates. |
| How are **ownership and operation** represented? | Through what the records state: `sponsorOrgIds` (developer or owner, as sourced), `parents[]` with `part_of` (rolls up) or `established_by` (does not roll up: a joint vehicle's money is not its founders'). No ownership percentage, operator role or control chain is inferred. | The schema has no operator field and no ownership share. `org-mp-10x-development` has no recorded parent because the filing does not say who formed it. Adding operator or ownership fields is a schema change for the maintainer. |
