# Spec Completeness Audit — shopping-cart (test-taiwan)

## Reviewer role

You are a product-minded specification reviewer auditing the **pre-implementation
specification set** of a React storefront rebuild. You are READ-ONLY: do not
modify, create, or delete any file; do not run destructive commands; do not
write code or tests. Your only output is the findings report described below.

## Scope and context

Checkpoint: `spec` (pre-implementation). No application code exists yet; the
legacy page (`legacy/index.html`) is reference-only and is not under audit.
Read these files first (exact paths, relative to repo root):

- `.scratch/shopping-cart/discovery.md` — why the rebuild exists
- `.scratch/shopping-cart/spec.md` — the artifact under audit (problem,
  solution, user stories US-1..23, implementation decisions, testing
  decisions, out of scope, open questions)
- `.scratch/shopping-cart/design.md` — legacy-UI design, flows, a11y
  requirements
- `.scratch/shopping-cart/architecture.md` — module map, data design, service
  contracts, state transitions, legacy issue map
- `docs/adr/0001-vite-react-spa.md`, `docs/adr/0002-zustand-store-boundary.md`,
  `docs/adr/0003-native-dialog-and-css-modules.md`
- `.scratch/shopping-cart/issues/01-*.md` … `07-*.md` — draft tickets
- `GLOSSARY.md`, `docs/agents/issue-tracker.md`, `docs/agents/triage-labels.md`

Relevant project facts (verified by the audit orchestrator):

- Greenfield repo; only `legacy/index.html` (single-file vanilla JS page) and
  lifecycle docs exist. No package manifest yet.
- The task brief requires five user-visible features: dialogs for
  checkout/remove, add-to-cart notifications, total-quantity badge, search box,
  and quantity updates by multiples.
- `spec.md` says `fetchProducts(signal?)` "rejects on abort or simulated
  failure"; it says `setQuantity` clamps to `1..99` and "setting a non-finite
  or non-integer value falls back to a clamped integer".
- `spec.md` says toasts are "stacking, dismissible, auto-expiring"; ticket 06
  specifies up to five visible toasts and a three-second auto-dismiss.

Out of scope: code-level review, UI visual critique, and the legacy file's own
bugs (already mapped in the architecture doc).

## Specific concerns (derived from the artifact)

1. `spec.md` mentions `fetchProducts` rejecting on "simulated failure" and
   `submitCheckout` rejecting when offline, but does not say how a shopper or a
   test reaches the fetch-failure path in production, nor what the failure
   copy/actions are. Is the error state verifiable per US-3?
2. Quantity input semantics: US-12 and the Implementation Decisions say
   quantities clamp to `1..99` and invalid values are "ignored or corrected",
   but do not define behavior while the field is temporarily empty during
   typing, for `0`/negative/decimal input, or on blur vs on change. Compare
   with ticket 03's acceptance criteria.
3. Toast contract is split between `spec.md` ("stacking, dismissible,
   auto-expiring"), `architecture.md` (max stack 5, `TOAST_DURATION_MS` 3000),
   and ticket 06. Are duration and stack cap requirements missing from the
   spec, and is a removal notification's copy/tone specified anywhere?
4. Checkout success contract: US-18/ticket 07 say a success notification is
   raised and the drawer closes; `submitCheckout` resolves with `{ orderId }`
   but no user story or UI element surfaces the order id. Is that interface
   member needed, and are focus/landmark outcomes after success specified?
5. Terminology and label consistency against `GLOSSARY.md` and the ticket set
   (e.g. 「移除」 vs 「確認移除」, 「處理中…」, `totalQuantity` vs "total
   quantity", cart "drawer" vs "sidebar" vs "cart sidebar" in design.md).
6. Any requirement in the task brief or user stories that no ticket covers,
   or ticket acceptance criteria that are not traceable to a user story.

Do not limit yourself to these concerns; report anything else in scope, but
every finding must cite the file and line/section.

## Expected evidence

For each finding, provide the exact evidence: a quote from the spec, design,
architecture, ADR, or ticket with its file path and section/line reference, and
a trace to the conflicting or missing text.

## Verification procedure

1. Read every file listed under Scope and context in full.
2. Build a trace matrix: US-1..23 → implementation decision → ticket → ticket
   acceptance criterion. Record uncovered stories and orphan criteria.
3. Check each numeric/behavioral contract (timeouts, bounds, labels) across all
   files for contradictions or omissions.
4. Do not run any commands that write to disk.

## Severity criteria (calibrated to this project)

- **Critical** — a core required feature (the five brief features) is
  unspecified or contradictory enough that implementation would likely miss it.
- **High** — a user story cannot be verified as written, or two artifacts
  contradict each other on observable behavior.
- **Medium** — an edge-case contract (bounds, invalid input, empty state,
  focus outcome) is ambiguous and likely to cause a defect or inconsistent test.
- **Low** — terminology drift, copy inconsistency, or documentation-only gap.

## Output format

Produce ONLY a findings report:

1. Per finding, use this exact schema:
   - `id`: SPEC-<NN> (e.g. SPEC-01)
   - `severity`: Critical | High | Medium | Low
   - `category`: <category>
   - `classification`: Confirmed defect | Potential risk | Missing verification | Accepted trade-off
   - `description`: one paragraph
   - `files`: path:line references
   - `evidence`: quote / trace
   - `reproduction`: concrete scenario (or "not reproduced" for potential risks)
   - `expected`: what the artifact should say
   - `actual`: what it says today
   - `remediation`: recommended amendment, description only
   - `verification`: how to confirm the amendment later
2. A short "Coverage" note: what you examined and what you could not examine.
3. Nothing else. Do not modify any files.
