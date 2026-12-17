# Remediation Plan — stage 6 (spec checkpoint)

All stage-6 findings were raised against documentation contracts before any
application code existed. Each was remediated in the source artifacts (spec is
the source of truth; architecture/design/tickets/ADR aligned) before
implementation started.

| Finding | Severity | Issue | Amendment | Verification |
| ------- | -------- | ----- | --------- | ------------ |
| SPEC-01 / ARCH-05 | High / Medium | `fetchProducts` failure mechanism contradicted; no error copy; spec had an injectable failure flag | `spec.md`: `fetchProducts(signal?)` only, abort-only rejection, tests use module spy rejecting once then resolving; error copy `載入商品失敗，請稍後再試。` + `重試`; architecture matches | Service + UI tests for error/retry and abort; bundle has no test flag |
| SPEC-02 / ARCH-01 | High / High | Grid breakpoints contradicted (640px vs 768px, `auto-fill` vs explicit columns) | `spec.md`, `architecture.md`, `design.md`, ADR 0003, ticket 01: explicit 4 / 2 at ≤768px / 1 at ≤360px; `auto-fill` removed | CSS static test asserts the three column rules |
| SPEC-03 / ARCH-03 | Medium / High | Quantity normalization differed across artifacts; empty/typing behavior undefined | Single decision table in `spec.md`, restated in `architecture.md` and ticket 03: non-finite ignored; finite trunc+clamp; change commits `/^\d+$/`; blur `0`→1, `-3`→1, `100`→99, `2.5`→2, `abc`/empty reverts | Store + UI tests for every table row |
| SPEC-04 / ARCH-06 | Medium / Medium | Toast duration/cap outside spec; removal/success copy missing; no timer-clearing reset | `spec.md`: 3000 ms, max 5 oldest-dropped, `reset()` clears timers, literal copy/tone for add/remove/success; ADR 0002 + architecture updated | Notification store fake-timer tests (expiry, cap, eviction timers, reset → 0 timers) |
| SPEC-05 / ARCH-04 | Medium / Medium | Checkout success timing, unused `orderId`, unmapped error reason, pending guards, focus after 完成, double-submit | `spec.md`/architecture/ticket 07: `完成` clears cart/closes/raises toast/returns focus to cart trigger; success body displays `訂單編號：<orderId>`; reason map for `empty_cart`/`offline`/other; cancel disabled + Escape/backdrop blocked while pending; synchronous ref guard + single-flight promise in `submitCheckout` | Service concurrent-call test; UI tests for offline copy, retry, double activation, focus |
| SPEC-06 / ARCH-02 | Medium / High | US-23 reduced motion and dialog/accessibility real-browser behaviors had no ticket criterion or check | Ticket 01 adds reduced-motion static check; `spec.md` Testing Decisions adds dialog test contract + stage-8 manual browser checklist for focus trap/inertness/contrast/reflow; architecture adds same | Static CSS test; recorded manual checklist in accessibility review |
| SPEC-07 | Low | `clearCart` vs `reset`, cart drawer/sidebar, glossary gaps, `Quantity` type drift | Canonical `reset`, "cart drawer" (legacy alias in GLOSSARY); GLOSSARY adds Total quantity + Cart drawer rows; architecture types list cleaned | Grep artifacts/tests |
| SPEC-08 | Medium | Debounce value/empty-search copy unpinned; ticket 01 duplicated filter AC without seam | `spec.md` + ticket 05: `SEARCH_DEBOUNCE_MS = 250`, literal empty-search and result-count copy; `filterProducts` declared a pure seam and ticket 01 AC scoped to it | Pure-function test + fake-timer UI test |
| ARCH-08 | Medium | No fake-timer/offline-stub test recipe | `spec.md` Testing Decisions: fake timers with `advanceTimers`, restore real timers + store reset order in `afterEach`, `navigator.onLine` spy recipe, module-mock failure | Test suite runs without real sleeps and passes deterministically |

Status: **all remediated in artifacts (2026-12-17)**; implementation tests
verify each at the `final` checkpoint.
