# Stage 8 code review (Standards + Spec)

Two independent read-only reviewer subagents (`general`) reviewed the code.
Neither modified files. Findings were re-verified and, where real, fixed in the
main session.

- Baseline: `git diff 149c0db` through implementation `b6e7966`, stage-8 UI/a11y
  fixes `644c806`, and docs `e4e7961`; post-review fixes in the final fix commit.
- Passes: A) Standards (repo/artifact conventions, module boundaries, cleanup,
  tokens, no XSS/test affordances) and B) Spec (US-1..US-23, tickets 01–07,
  literal zh-TW contracts, edge cases).

## Reviewer 1 (session `ses_d7d15f1a5ffeCXYOuUcH1I95tZ`)

Commands on `644c806`: `npm test` (40 tests) and `npm run typecheck` pass.

| ID | Pass | Severity | Classification | Description | Status | Fix |
| --- | --- | --- | --- | --- | --- | --- |
| REV-F-01 | Spec | Medium | Confirmed defect | `QuantityStepper` synced `draft` from `quantity` on every prop change, so when the store clamped a committed value mid-typing it rewrote the draft: typing `00` produced `10`, `05` produced `15`, and `100` was rewritten to `99` before blur (breaking backspace to `10`). | Fixed | Added `editingRef` (set on focus, cleared on blur); the sync effect only runs while the input is not being edited. Raw draft is preserved while focused (`00`, `05`, `100`), normalized on blur (`1`, `5`, `99`). |
| REV-S-01 | Standards | Low | Missing verification | `<App />` tests used `fireEvent` with a manual pre-focus click helper and full-value change events instead of the agreed `@testing-library/user-event` typing/click sequence. | Fixed at component level / accepted for App level | Added `src/components/QuantityStepper.test.tsx` using `userEvent.setup()` with `clear`/`type`/`keyboard`/`tab`/`click` on a stateful harness that reproduces store clamping, plus focus assertions on `+`/`−`. App-level tests keep `fireEvent` under fake timers because `userEvent` + fake timers hangs in this React 19 / Vitest 5 / jsdom 31 environment (reproduced with full and restricted `toFake` fake timers); observable behaviour (focus, dialogs, checkout, toasts) is still asserted directly. |
| REV-F-02 | Spec | Low | Missing verification | Ticket 01 marked `useProducts` abort/unmount coverage done, but only service-level abort was tested. | Fixed | Added `src/hooks/useProducts.test.tsx`: unmount aborts the in-flight signal and ignores the `AbortError` rejection without `console.error`; `reload()` aborts the previous request, starts a new one, and resolves products; unmount aborts the active request. |

Reviewer 1 also re-verified as resolved on `644c806` the issues found on
`b6e7966` — search input focus outline, raw colours outside tokens,
post-removal focus falling to `body`, non-unique add-to-cart/toast-dismiss
accessible names, and `顯示 0 件商品` during loading/error.

## Reviewer 2 (session `ses_d7d1085e5ffeqq2bVqoaS4Lxzw`)

Commands on `644c806`: `npm test` (40/40), `npm run typecheck`, `npm run build`
all pass. No Critical/High findings.

| ID | Pass | Severity | Classification | Description | Status | Fix |
| --- | --- | --- | --- | --- | --- | --- |
| REV2-F-01 | Spec / UI feedback | Medium | Confirmed defect | Toasts raised while the cart drawer was open (removal toast) rendered below the modal `<dialog>` and its `::backdrop`: `z-index` cannot beat the top layer. At ≤400px the drawer is full-width so the toast was invisible for its whole 3 s life; at desktop it was dimmed behind the scrim and inert. | Fixed | `ToastRegion` now portals into the topmost open `dialog[open]` via `createPortal` (chosen over the Popover API, which Chromium kept inert/hit-tested behind an open modal dialog in verification). It renders in place when no dialog is open. Browser-verified at 360/768/1280px: removal toast is inside `dialog#cart-drawer`, hit-testing lands on the toast, focus reaches its dismiss button, it survives past 3 s while focused, and pointer-click dismisses it. |
| REV2-S-01 | Service contract | Low | Confirmed defect | `submitCheckout` returned the shared `inFlight` promise before registering a second caller's `AbortSignal`; a second caller's abort was ignored and aborting the first rejected all callers. | Fixed | Flight now tracks `activeSignals` and `pinned`: each signal-bound caller gets a per-caller race that rejects only itself on abort; signal-less callers pin the shared flight and still receive the identical promise; the flight is cancelled when no pinned caller remains and all signal-bound callers abort. Service tests cover partial abort and sole-caller cancel. |
| REV2-F-02 | Search UX | Low | Confirmed defect | Clearing the search emptied/focused the input immediately, but the grid, result count and empty state stayed on the 250 ms debounced query. | Fixed | `App` applies an empty query immediately (`appliedQuery = query === "" ? "" : debouncedQuery`); typing keeps the 250 ms debounce. App test asserts full grid/count and removed empty state synchronously on clear. |
| REV2-S-02 | Accessibility | Low | Potential risk | Auto-dismissing a toast after 3000 ms while its dismiss button held focus removed the focused element and dropped focus to `<body>`. | Fixed | Notification store checks `[data-toast-id]` on expiry and reschedules (another 3000 ms) while focus is inside that toast. Store test covers focus retention and dismissal after blur; Chromium check confirms focus survives >3 s. |

## Final status

All findings from both reviewers are fixed or explicitly accepted with reason.
Final checks: `npm run typecheck` clean, `npm test` **49 tests / 8 files
passed**, `npm run build` succeeds. No open Critical/High/Medium findings.
