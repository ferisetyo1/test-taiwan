# Changelog

All notable changes to this project are documented here. Format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
[Semantic Versioning](https://semver.org/).

## [0.1.0] — 2026-12-17

### Added

- React 19 + TypeScript + Vite + Zustand rebuild of the legacy `精品商店` page,
  keeping the legacy visual language via CSS Modules and legacy-derived tokens.
- Catalog grid with loading skeleton, error + retry, empty-search state and the
  original eight products with zh-TW names and TWD prices.
- Cart store and slide-over cart drawer built on native `<dialog>`, with unit
  prices, line subtotals, `總計（共 N 件）`, total price, and empty state.
- Header total-quantity badge and accessible cart trigger (`購物車，共 N 件商品`).
- Quantity stepper (`−` / numeric input / `+`) with truncation/clamping to
  `1..99`, validated drafts and blur revert rules.
- Remove-line confirmation dialog with Escape/cancel, focus restoration and
  removal toast.
- Checkout confirmation dialog with single-flight simulated submission, pending
  lock, offline/empty/unknown error mapping, retry, success view with order id,
  cart clear on `完成`, focus return and success toast.
- Debounced (250 ms) search by product name or category with result count, clear
  button and empty-search action.
- Toast notification store and polite live region: add/remove/checkout copy,
  3 s auto-dismiss, dismiss button, maximum five toasts with oldest eviction and
  timer cleanup.
- Full test suite (8 files, 49 tests across services, stores, hooks,
  components, styles, and `<App />`), strict typechecking and production build.
- Lifecycle artifacts: discovery, spec, design, architecture, ADRs, tickets,
  stage 6 quality audit, stage 8 code/UI/accessibility reviews, release notes
  and AI usage record.

### Fixed (legacy 問題1–16)

- Fluid responsive layout and explicit 4 / 2 / 1 column breakpoints (768 px,
  360 px), no horizontal overflow at 320 px; removed floats and fixed grid.
- Component-scoped styling and ES modules instead of global CSS/JS.
- API loading/error handling with retry, checkout pending/error states, and
  cleanup of timers and abort controllers.
- Debounced, memoized search; declarative rendering instead of manual DOM
  updates and duplicate queries.
- User feedback via toasts and badge instead of silent cart actions.
- Accessibility pass: AA contrast tokens, visible focus rings on light and dark
  surfaces, control boundary contrast, accessible names with item context,
  focus management across dialogs and search clear, reduced-motion support.
- Stage-8 review fixes: removal toasts portaled into the open cart dialog (were
  hidden/inert behind the modal top layer), toast expiry deferred while its
  dismiss button holds focus, search clear applies immediately, per-caller
  checkout abort signals, quantity raw-draft preservation while typing,
  `useProducts` abort/unmount tests and `userEvent` keystroke tests, and
  token-derived contrast assertions.

### Notes

- Catalog and checkout are simulated in-browser; no backend or persistence.
- Firefox and screen-reader manual checks were not executed in the build
  environment; Chromium manual browser checklist is recorded in
  `.scratch/shopping-cart/reviews/accessibility-review.md`.

[0.1.0]: https://github.com/ferisetyo1/test-taiwan/releases/tag/v0.1.0
