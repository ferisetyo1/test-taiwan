# 精品商店 — Shopping Cart Storefront

Greenfield rebuild of `legacy/index.html` (a static Traditional Chinese boutique
storefront) as a typed React single-page app. The legacy page is kept untouched
under `legacy/` as the visual reference; the new app preserves its look, zh-TW
copy, TWD pricing, and eight-product catalog while replacing the fragile inline
JavaScript and CSS with componentized code, predictable state, and automated
tests.

## Features

- **Cart confirmation dialogs** — native `<dialog>` modals for removing a cart
  line (`移除商品`) and submitting checkout (`確認結帳`), with Escape/cancel,
  pending lock, error retry, and success states.
- **Add-to-cart notifications** — a polite live region (`role="status"`) shows
  `已加入購物車：「<name>」`, removal, and checkout-success toasts; stacked up to
  five, dismissible, auto-expiring after 3 s (expiry deferred while a dismiss
  button holds focus). While a modal dialog is open the region is portaled into
  the topmost open dialog so toasts (e.g. line removal) stay above the drawer
  and remain interactive.
- **Total-quantity badge** — the header cart button always shows the summed
  quantity of all cart lines and exposes it in its accessible name
  (`購物車，共 N 件商品`).
- **Search box** — 250 ms debounced, case-insensitive filtering by product name
  or category (`useMemo`), result count (`顯示 N 件商品`), clear button, and an
  empty state with its own clear action.
- **Quantity updates by multiples** — `−` / numeric input / `+` per cart line;
  finite quantities are truncated then clamped to `1..99`, invalid drafts revert
  on blur, and totals/subtotals/badge stay in sync.

Catalog (ids 1–8, TWD):

| id | Product | Category | Price |
| -- | ------- | -------- | ----- |
| 1 | 無線藍牙耳機 | 音訊 | NT$ 2,999 |
| 2 | 智慧手錶 | 穿戴 | NT$ 8,999 |
| 3 | 便攜式充電器 | 電源 | NT$ 1,299 |
| 4 | 無線滑鼠 | 周邊 | NT$ 899 |
| 5 | 機械鍵盤 | 周邊 | NT$ 3,999 |
| 6 | 網路攝影機 | 周邊 | NT$ 2,199 |
| 7 | USB隨身碟 | 儲存 | NT$ 599 |
| 8 | 桌面擴音器 | 音訊 | NT$ 1,599 |

## Tech stack

React 19 · TypeScript 7 (`strict`) · Vite 8 · Zustand 5 · CSS Modules with
design tokens · native `<dialog>` · Vitest 5 + Testing Library + jsdom 31.

## Scripts

```bash
npm install
npm run dev        # Vite dev server
npm run typecheck  # tsc --noEmit
npm test           # Vitest (8 files, 49 tests; fake timers — no real sleeps)
npm run build      # typecheck + production build to dist/
npm run preview    # serve dist/ locally
```

## Architecture

```
src/
  main.tsx                  entry: imports tokens/base styles, mounts <App />
  App.tsx                   composition root: query/debounce, drawer + confirm state, focus orchestration
  types.ts                  Product, CartLine, Toast types
  services/
    products.ts             catalog + 600 ms simulated fetch (abortable), filterProducts,
                            formatPrice, quantity helpers, SEARCH_DEBOUNCE_MS
    checkout.ts             submitCheckout (1200 ms simulated, single-flight), CheckoutError codes
  store/
    cartStore.ts            Zustand: lines, addItem, setQuantity, removeItem, reset;
                            primitive selectors selectTotalQuantity/selectTotalPrice
    notificationStore.ts    Zustand: toasts, notify, dismiss, reset (timer cleanup, 5-cap, 3 s TTL)
  hooks/
    useProducts.ts          loading/success/error + abort cleanup + retry
    useDebouncedValue.ts    generic debounce
  components/               Header, SearchBar, ProductGrid, ProductCard, QuantityStepper,
                            CartDrawer, Modal, ConfirmDialog, CheckoutConfirm, ToastRegion
  styles/                   tokens.css (legacy-derived palette/spacing/type), base.css (reset,
                            sr-only, focus ring, reduced-motion)
  test/                     setup (jest-dom, dialog shim, store resets), escape helper
```

- **State boundary:** cart and toasts live in Zustand stores; catalog loading and
  UI state stay in `App` hooks. Selectors return primitive numbers so components
  re-render only when the computed total changes.
- **Native dialogs:** `Modal` wraps `<dialog>` (`showModal` on mount, focus
  restored on unmount). jsdom lacks native dialog methods, so `src/test/setup.ts`
  shims `showModal`/`close`; behaviour that depends on real layout (focus
  containment, Escape, backdrop hit-testing, contrast, reduced motion, 320 px
  reflow) is verified in a real Chromium browser and recorded in
  `.scratch/shopping-cart/reviews/accessibility-review.md`.
- **Checkout single-flight:** `submitCheckout` shares one in-flight promise and
  `CheckoutConfirm` adds a synchronous ref guard, so double activation yields one
  order id (`ORD-<timestamp36>`). Each caller's `AbortSignal` rejects only that
  caller; the shared flight is cancelled only when no signal-less caller pins it
  and every signal-bound caller has aborted.
- **Search clear:** typing is debounced 250 ms; clearing applies an empty query
  immediately so the full grid/count returns without waiting. `QuantityStepper`
  keeps the raw draft while focused so store clamping never rewrites mid-typing
  (`00` → blur `1`, `05` → blur `5`, `100` stays until blur → `99`).

## Legacy issues fixed (問題1–16)

| Legacy issue | Fix in the rebuild |
| ------------ | ------------------ |
| 問題1 fixed 1200px container | `max-width: 1200px; width: 100%` with fluid padding |
| 問題2 floated cart icon | flex header, badge in flow |
| 問題3 fixed 4-column grid | explicit CSS Grid 4 / 2 (≤768px) / 1 (≤360px), no floats |
| 問題4 missing mobile media query | 768px and 360px media queries; fluid drawer `min(400px, 100vw)`; no overflow at 320px |
| 問題5 over-nested selectors | per-component CSS Modules + token sheet |
| 問題6 global variable pollution | ES modules + Zustand stores + local state |
| 問題7 API call without error handling | `fetchProducts` abort surface, `useProducts` error state + retry |
| 問題8 inefficient DOM operations | React declarative rendering |
| 問題9 unthrottled search | 250 ms debounce + memoized filtering |
| 問題10 no add-to-cart feedback | toast notifications + badge update |
| 問題11 duplicate DOM queries | single store selectors + subscriptions |
| 問題12 no loading/error state in checkout | pending/error/success dialog states |
| 問題13 no event delegation | React event handlers per component |
| 問題14 resize handler without debounce | handler removed; responsive layout via CSS |
| 問題15 no load error handling | grid error state + `重試` button |
| 問題16 no listener cleanup | effects clean up aborts/timers; no leaked global listeners |

Full trace: `.scratch/shopping-cart/architecture.md`.

## Accessibility

- `lang="zh-Hant"`, single `h1`, visible `h2`/`h3` hierarchy (loaded grid has a
  visually hidden `h2` 商品列表).
- Every control has an accessible name; add-to-cart buttons include the product
  name (`將「<name>」加入購物車`), toast dismiss buttons include the message
  (`關閉通知：<message>`).
- 3 px focus rings: `#2563EB` on light surfaces, `#8AB4FF` on dark surfaces;
  stepper uses an inset ring. Control boundaries use `#8A8A8A` (≥3:1).
- Focus management: drawer close returns to the cart trigger; remove cancel
  returns to the remove button; confirmed removal moves focus to the drawer close
  button; checkout pending focuses the dialog heading, then `完成` (success) or
  `重試` (error); clearing search refocuses the input.
- `prefers-reduced-motion: reduce` suppresses the drawer/toast animations and
  card transition.
- AA contrast pairs are asserted in `src/styles/base.test.ts`.

## Legacy issues and known limits

- No backend, persistence, authentication, or real payment: catalog fetch and
  checkout are simulated in-browser (`600 ms` / `1200 ms`).
- jsdom cannot exercise native dialog focus containment/inertness, rendered
  contrast, CSS media queries, or reduced motion; Chromium manual browser
  checklist results are recorded in the accessibility review, while Firefox and
  screen-reader runs remain unexecuted in this environment.
- The legacy UI itself is the visual design source; no separate Figma/Figma
  design file is maintained.

## Lifecycle artifacts

- Discovery/spec/design/architecture/ADRs/tickets:
  `.scratch/shopping-cart/` and `docs/adr/`
- Stage 6 quality audit: `docs/quality-audit/`
- Stage 8 reviews: `.scratch/shopping-cart/reviews/`
- Release notes: `docs/releases/v0.1.0.md`, `CHANGELOG.md`
- AI usage record: `docs/AI_USAGE.md`
- Glossary: `GLOSSARY.md`
