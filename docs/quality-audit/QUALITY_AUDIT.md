# Quality Audit — Findings

## Stage 6 — `spec` checkpoint (2026-12-17)

Reviewers: two read-only subagents
(`spec-completeness-audit.md`, `architecture-and-risk-audit.md`). No
application code existed; findings concern the spec/design/architecture/ADR/
ticket contracts. Full reports were received by the orchestrator and condensed
below in the finding schema (fields: id, severity, category, classification,
description, files, evidence, reproduction, expected, actual, remediation,
verification).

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

## Stage 8 — `final` checkpoint (2026-12-17)

Reviewer: read-only final quality-audit subagent (`general`, session
`ses_d7d0fa019ffe5HRGw9fQ54DEUE`) reviewed `e4e7961` after stage-8 UI and
accessibility reviews; the orchestrator then fixed the remaining findings and
ran a second code review whose findings were also fixed (see
`.scratch/shopping-cart/reviews/code-review.md`).

### Final-audit findings and disposition

| ID | Severity | Category | Classification | Summary | Remediation | Status |
| -- | -------- | -------- | -------------- | ------- | ----------- | ------ |
| FQA-01 | High | Stage-8 verification / release traceability | Missing verification | No recorded code-review artifact while release docs referenced one; checklist item unchecked. | Produced `.scratch/shopping-cart/reviews/code-review.md` (both reviewer passes + fixes); release docs reference it; checklist checked. | Fixed |
| FQA-02 | Medium | Documentation freshness | Confirmed defect | Final audit/checklist/audit README still said pending. | Final sections completed here, in `QUALITY_CHECKLIST.md`, and `docs/quality-audit/README.md`. | Fixed |
| FQA-03 | Medium | Release accuracy | Confirmed defect | `AI_USAGE.md` claimed tag/push before they existed (`origin/main` behind 2 commits, no tag). | Stage-8/9 commits pushed to `origin/main`; annotated `v0.1.0` tag created on the release commit and pushed; wording reflects published state. | Fixed |
| FQA-04 | Low | Broken documentation reference | Confirmed defect | Cited nonexistent `references/finding-template.md`. | Reference removed; schema fields listed inline. | Fixed |
| FQA-05 | Low | Test rigor | Potential risk | Contrast assertions hard-coded hex values instead of reading `tokens.css`. | `base.test.ts` parses `--color-*` tokens from raw `tokens.css` and computes all contrast pairs from them; tokens also pinned by value. | Fixed |
| FQA-06 | Low | Documentation accuracy | Confirmed defect | Checklist said input clears "after debounce", but input clears immediately while results lag. | Checklists reworded; clear now also resets results/count immediately (see REV2-F-02). | Fixed |

### Post-audit code-review follow-ups

A second read-only code review (Standards + Spec) found one Medium and three
Low issues beyond the first review (quantity-draft overwrite, `userEvent`,
`useProducts` abort test). All are fixed in the release commit and recorded in
`.scratch/shopping-cart/reviews/code-review.md`:

- **REV2-F-01 (Medium):** removal toast painted under the modal cart drawer /
  backdrop and was inert. Fixed by portaling `ToastRegion` into the topmost open
  `<dialog>`; verified in Chromium at 360/768/1280 px (hit-testing, focus,
  dismissal, focus retention past 3000 ms).
- **REV2-S-01 (Low):** shared checkout ignored a second caller's abort signal.
  Fixed with per-caller abort race + pinned/active-signal tracking; service
  tests added.
- **REV2-F-02 (Low):** clearing search left stale results for 250 ms. Fixed by
  applying an empty query immediately; App test asserts immediate restore.
- **REV2-S-02 (Low):** auto-dismiss removed a focused toast dismiss button and
  dropped focus to `<body>`. Fixed by deferring expiry while focus is inside the
  toast; store test and Chromium check added.

### Verification on the release commit

| Check | Result |
| ----- | ------ |
| `npm run typecheck` | Pass (`tsc --noEmit`, no errors) |
| `npm test` | Pass — 8 files, 49 tests (Vitest 5.1.2) |
| `npm run build` | Pass — production bundle emitted: `dist/index.html` 0.50 kB, CSS 13.00 kB (gzip 3.12 kB), JS 236.91 kB (gzip 74.88 kB) |
| `<App />` end-to-end features | Confirm dialogs (remove + checkout), add/remove/checkout toasts, total-quantity badge, debounced search with immediate clear, quantity multiples + stepper draft rules — all covered in `src/App.test.tsx` and component/store/service suites |
| Legacy 問題1–16 | Traced in `README.md`, `architecture.md`, and `CHANGELOG.md`; CSS/service/store tests cover breakpoints, token discipline, abort/error, debounce, timers, single-flight |
| Stage-8 reviews | Code review (two reviewers), UI review (UI-01..06), accessibility review (A11Y-01..08) — all fixed; no open Critical/High/Medium |
| Manual browser checklist | Chromium at 320/360/768/1280 px (and 1905 px desktop) passed, including toast-over-dialog follow-up; Firefox and screen-reader runs **not executed** (unavailable) and recorded as residual risk |
| Repo hygiene | Tickets 01–07 done; `legacy/index.html` untouched; no FigCraft artifacts; no secrets/debug files; working tree clean after release commit |

**Stage 8 verdict: PASS (with recorded notes).** No open Critical, High, or
Medium findings. Accepted residual risks: simulated in-browser catalog/checkout
with no backend/persistence; Firefox and screen-reader manual checks not
executed in this environment; App-level tests use `fireEvent` under fake timers
because `userEvent` + fake timers hangs in React 19 / Vitest 5 / jsdom 31
(component-level `userEvent` tests cover keystroke typing).
