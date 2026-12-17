# Quality Audit — Findings

## Stage 6 — `spec` checkpoint (2026-12-17)

Reviewers: two read-only subagents
(`spec-completeness-audit.md`, `architecture-and-risk-audit.md`). No
application code existed; findings concern the spec/design/architecture/ADR/
ticket contracts. Full reports were received by the orchestrator and condensed
below in the finding schema (`docs/quality-audit/references/finding-template.md`
fields: id, severity, category, classification, description, files, evidence,
reproduction, expected, actual, remediation, verification).

### Spec-completeness reviewer

| ID | Severity | Category | Classification | Summary | Remediation | Status |
| -- | -------- | -------- | -------------- | ------- | ----------- | ------ |
| SPEC-01 | High | Error-state contract / testability | Confirmed defect | `fetchProducts` failure mechanism contradictory (injectable flag vs spy/abort); error/retry copy missing | One contract: abort-only rejection, module-spy failure in tests, literal `載入商品失敗，請稍後再試。` / `重試` | Remediated in spec/architecture/ticket 01 |
| SPEC-02 | High | Responsive contract | Confirmed defect | Architecture cites 640px breakpoints vs 768px elsewhere | Unified explicit 4 / 2 (≤768) / 1 (≤360) columns across artifacts | Remediated |
| SPEC-03 | Medium | Input validation contract | Confirmed defect | Quantity rules differ across spec/architecture/design/ticket; empty-typing undefined | Single decision table (non-finite ignored, finite trunc+clamp; change vs blur rules) | Remediated |
| SPEC-04 | Medium | Notification contract | Confirmed defect | 3000 ms/5 cap outside spec; removal & success toast copy missing; removal toast untraced | Spec states duration, cap, drop policy, all three literal messages/tones; design mapping fixed | Remediated |
| SPEC-05 | Medium | Checkout outcome contract | Confirmed defect | Success clear timing ambiguous, unused `orderId`, unmapped error reasons, missing focus outcome & cancel-disabled | `完成`-step sequence, order id displayed, reason map, pending guards, focus to cart trigger | Remediated |
| SPEC-06 | Medium | Requirements traceability | Missing verification | US-23 reduced motion had no ticket criterion; focus trap unassigned | Ticket 01 reduced-motion criterion; dialog test contract + stage-8 manual check | Remediated |
| SPEC-07 | Low | Terminology / identifier drift | Confirmed defect | `clearCart` vs `reset`; sidebar/drawer; glossary gaps; `Quantity` type listed but undefined | Canonical names, glossary rows added, type list cleaned | Remediated |
| SPEC-08 | Medium | Testability / unspecified copy | Missing verification | Debounce value and empty-search copy unpinned; ticket 01 duplicate filter AC | `SEARCH_DEBOUNCE_MS = 250`, literal empty-search/result-count copy, `filterProducts` declared pure seam | Remediated |

### Architecture-and-risk reviewer

| ID | Severity | Category | Classification | Summary | Remediation | Status |
| -- | -------- | -------- | -------------- | ------- | ----------- | ------ |
| ARCH-01 | High | Responsive-layout contract | Confirmed defect | `auto-fill/minmax` + 640px contradicts 4/2/1 breakpoints | Explicit columns + 768/360 media queries | Remediated |
| ARCH-02 | High | Accessibility / testability | Missing verification | jsdom dialog shim cannot prove focus trap/inertness; no browser/manual check for contrast, motion, reflow | Dialog test contract + documented stage-8 manual browser checklist | Remediated in docs; executed stage 8 |
| ARCH-03 | High | Domain input contract | Confirmed defect | Quantity normalization differs (see SPEC-03) | Single decision table | Remediated |
| ARCH-04 | Medium | Reliability / checkout concurrency | Potential risk | UI-only idempotency; pending backdrop guard unspecified | Synchronous ref guard + service single-flight promise; pending blocks cancel/Escape/backdrop/close | Remediated |
| ARCH-05 | Medium | State/service API contract | Potential risk | Selector shape/names drift; failure flag; snapshot stability | Primitive selectors, `reset` canonical, filtered list via `useMemo`, no production flag | Remediated |
| ARCH-06 | Medium | Reliability / test isolation | Missing verification | Toast timers not cleared on reset/eviction; no fake-timer plan | `reset()` clears timers, eviction cancels timer, fake-timer + teardown recipe | Remediated |
| ARCH-07 | Medium | Concurrency / idempotency | Potential risk | Double-activation window & pending backdrop (overlaps ARCH-04) | Same as ARCH-04 | Remediated |
| ARCH-08 | Medium | Test plan coverage / tooling | Missing verification | Missing seams, fake timers, offline stub recipe | Added pure-function & notification seams, fake timers, `navigator.onLine` spy, reset order | Remediated |

**Stage 6 verdict:** PASS after remediation. No Critical findings; all High and
Medium findings resolved in artifacts before implementation. Risk accepted:
real-browser dialog/a11y behaviors are verified manually at stage 8 (jsdom
shim limitations documented).

## Stage 8 — `final` checkpoint

_Pending implementation and stage-8 reviews._
