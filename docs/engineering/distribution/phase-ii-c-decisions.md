# Information-rights decisions for Phase II-C

Phase II-B built the machinery that keeps material in its lane. It deliberately left the meaning of the lanes to Phase II-C, because those meanings are legal and commercial choices rather than engineering ones. Each entry below names the decision, what the code does until it is made, and where the answer would be recorded. None of these entries creates a term, grant or obligation.

| Decision | Present behaviour | Where the answer goes |
| --- | --- | --- |
| What `public_evaluation` permits an evaluator to do, for how long and under which terms | The category exists and reaches the evaluation and licensee audiences. No evaluation package is issued. | A Phase II-C rights standard; the category's licence reference in `lib/distribution-contract.ts` |
| The legal meaning of each intellectual-property code (`stratellar_compilation`, `stratellar_analysis`, `third_party_source`, `not_assessed`) | Codes are recorded per private record and counted in the manifest. They carry no stated rights. | The rights standard, then the code list |
| The legal meaning of each source-terms code (`public_web`, `subscription_source`, `confidential_source`, `not_assessed`) and whether a confidential source may ever be cited in a package | Recorded per private source. A source is packaged only if its category reaches the audience. | The rights standard |
| The text behind `stratellar-written-agreement` | An opaque reference. No agreement or template exists in the repository. | Agreements kept outside the repository |
| Whether a licensee may redistribute, combine or derive from commercial material, and how attribution works when open and commercial material appear together | Every record in a package carries its own category, IP basis and licence reference, so mixed packages are labelled record by record. | The rights standard and agreements |
| Retention and withdrawal: what a recipient must do when Stratellar withdraws or corrects a record it already delivered | Lifecycle entries and change files tell the recipient what changed and why. No obligation is stated. | Agreements; `lifecycle.md` for the mechanics |
| Who may approve a private record for distribution, and whether approval needs a second person for some categories | One recorded approver, distinct from any AI or automated preparer. | An operating procedure for the private corpus |
| The convention for future `notes` text in the public seed | Unchanged. See "Editorial metadata in public responses" in the README. | The house style or the methodology page |
| Whether review bookkeeping (`reviewedAt`, `reviewedBy`, `lifecycleReview`) should stay public in future releases | Unchanged and public; recommended to stay. | Founder decision |
| Storage, access control and backup for the private corpus directory | The code requires only that it sit outside the repository. Where it lives and who can read it is an operating choice. | An operating procedure |
| How packages reach a recipient (transfer method, encryption, logging of deliveries) | Packages are directories on the operator's machine. No transfer mechanism is built. The builder prints the manifest digest, which the verifier and consumer accept as the delivery anchor, but nothing records it yet. | An operating procedure; no portal or hosted API is in scope |
| Whether packages should be signed, and where the delivered manifest digest is recorded | Unsigned. The manifest digest is the trust anchor; the recipient checks it with `--expect-manifest-digest`. | An operating procedure for deliveries |
