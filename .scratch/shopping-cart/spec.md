# Spec: shopping-cart

**Status:** ready-for-agent
**Source:** .scratch/shopping-cart/discovery.md

## Problem Statement

Shoppers on the existing product page cannot complete a purchase with
confidence: checking out and removing items happen without confirmation or
pending feedback, adding an item produces no acknowledgement, the cart badge
does not meaningfully communicate total item quantity, product search exists
only as dead code, and quantity editing is limited to single ±1 steps rendered
through full DOM rewrites. The layout breaks on small screens, and the
single-file inline implementation mixes global state, markup strings, and DOM
queries, making it hard to change or verify.

## Solution

A responsive, accessible single-page storefront built with React and
TypeScript. Shoppers see a loading state and then a searchable product grid;
adding a product raises a toast notification and increments a header badge
showing total quantity. The cart drawer lists each cart line with an editable
quantity (stepper and direct numeric entry, so any multiple can be set),
line subtotal, total quantity, and total price. Removing a line and submitting
checkout both require confirming in a modal dialog; checkout shows a pending
state and a success or error outcome in the dialog. Search filters products as
the shopper types, without re-rendering the grid per keystroke.

## User Stories

1. As a shopper, I want a responsive product grid so I can browse comfortably on a phone, tablet, or desktop.
2. As a shopper, I want to see a loading indicator while products are being fetched so I know the page is working.
3. As a shopper, I want a clear error message with a retry action if products fail to load, so I am not stuck on a blank page.
4. As a shopper, I want a search box that filters products by name or category as I type, so I can find a product quickly.
5. As a shopper, I want to clear my search easily, and see an explanatory empty state when nothing matches, so I understand why the list is empty.
6. As a shopper, I want to add a product to the cart from its card, so I can collect items to buy.
7. As a shopper, I want a notification confirming each add-to-cart action, so I know the click worked.
8. As a shopper, I want the header cart badge to show the total quantity of all items in my cart, so I know how many units I am buying.
9. As a shopper, I want adding a product already in the cart to increase its quantity rather than create a duplicate line, so my cart stays clean.
10. As a shopper, I want to change a cart line's quantity with stepper buttons, including repeating the action multiple times, so I can buy several units.
11. As a shopper, I want to type a quantity directly (for example 12) so I can update quantity by multiples without many clicks.
12. As a shopper, I want quantities constrained to whole numbers between 1 and 99, with invalid input ignored or corrected, so totals never become invalid.
13. As a shopper, I want each cart line to show its unit price and line subtotal, so I can verify the math.
14. As a shopper, I want a confirmation dialog before removing an item from the cart, so I do not delete it by accident.
15. As a shopper, I want cancelling a remove dialog to leave the cart untouched and return focus to where I was.
16. As a shopper, I want a confirmation dialog before checkout that summarizes total quantity and total price.
17. As a shopper, I want the checkout button to show a pending state while the simulated order is processing, so I do not submit twice.
18. As a shopper, I want a success message after checkout (shown with an order id) and, once I press 完成, an emptied cart, so I know the order completed.
19. As a shopper, I want checkout failures explained in the dialog with a way to retry or cancel, so I can recover.
20. As a shopper, I want the cart drawer to close via its close button, the backdrop, or Escape, so I can get back to shopping.
21. As a shopper, I want the checkout button disabled or rejected when the cart is empty, so I cannot submit an empty order.
22. As a keyboard or screen-reader shopper, I want toasts announced politely, dialogs to trap focus and close on Escape, and every control to have an accessible name.
23. As a shopper with reduced-motion preference, I want non-essential animation suppressed.

## Implementation Decisions

- **Framework and build:** React 19 + TypeScript on Vite. Client-only SPA; no router and no server rendering.
- **State management:** Zustand stores. A cart store owns cart lines and exposes actions (`addItem`, `setQuantity`, `removeItem`, `reset`) plus primitive selectors `selectTotalQuantity(state): number` and `selectTotalPrice(state): number` (integer TWD). A notification store owns toasts with `notify`, `dismiss`, and `reset` (clears every pending timer and empties toasts).
- **Domain shape:** `Product { id, name, category, price, glyph }`; `CartLine { product, quantity }`. Quantity is an integer clamped to `1..MAX_QUANTITY` (99). `addItem` clamps `quantity + 1` to `1..99`.
- **Quantity contract (single source of truth):**
  - `setQuantity(productId, value)`: non-finite input (`NaN`, `Infinity`, `-Infinity`) is ignored (line unchanged); any other finite number is truncated toward zero (`Math.trunc`) then clamped to `1..99`; only the matching line changes; unknown ids are ignored.
  - Numeric input: the field keeps a local draft string. On change, the draft commits only when it matches `/^\d+$/` (so typing `12` commits `1` then `12`). The empty draft never commits while typing. On blur: if the draft parses to a finite number (`Number(draft)`), the parsed value goes through `setQuantity` (so `0` → 1, `-3` → 1, `100` → 99, `2.5` → 2) and the field shows the committed value; otherwise (`abc`, empty) the field reverts to the line's last valid quantity.
  - `−` at 1 stays 1; `+` at 99 stays 99; add-to-cart at 99 stays 99.
- **Product service:** an async `fetchProducts(signal?: AbortSignal)` simulates latency (`PRODUCTS_DELAY_MS` 600 ms) and resolves the eight legacy products (names and TWD prices preserved), rejecting only with `DOMException("Aborted", "AbortError")` when the signal aborts. There is no production failure flag or test affordance in the bundle. Tests inject a load failure by mocking the module (`vi.spyOn(productsModule, "fetchProducts")` rejects once, then resolves) — abort is a separate service-level contract and is not the error-UI trigger. Error state copy: `載入商品失敗，請稍後再試。`; retry button: `重試`.
- **Hooks:** `useProducts()` handles pending/error/data with retry, aborts in-flight loads on reload/unmount, ignores post-abort settlements; `useDebouncedValue(value, delayMs)` debounces the search query.
- **Search:** `filterProducts(products, query)` is a pure function matching trimmed, case-insensitive query against name and category; it is an agreed unit seam and is also covered through the UI. `SEARCH_DEBOUNCE_MS = 250`. Filtering runs in a `useMemo` over products and the debounced query (never inside a Zustand selector). Literal copy: search label `搜尋商品`, placeholder `搜尋商品名稱或分類…`, clear button `清除搜尋`, result count `顯示 N 件商品`, empty-search heading `找不到符合的商品`, empty-search message `請嘗試其他關鍵字，或清除搜尋條件。`, empty-search action `清除搜尋`.
- **Cart drawer:** a modal `<dialog>`-based slide-over (canonical name "cart drawer"; legacy call site "sidebar") containing cart lines, empty state (`購物車是空的`), `總計（共 N 件）`, total price, and the checkout action. Focus moves into the drawer on open and returns to the cart trigger on close.
- **Confirm dialog:** one reusable modal component built on native `<dialog>` (`showModal`/`close`) with title, description, optional pending/error/success states, and cancel/confirm actions. Used for both remove and checkout. Cancel and Escape close without side effects. While checkout is pending, cancel is disabled and Escape, backdrop click, and close are blocked.
- **Remove flow:** `移除` opens `移除商品` / `確定要從購物車移除「<name>」嗎？` with `取消` and `確認移除`; confirming removes the line and raises toast `已從購物車移除：「<name>」` (tone `info`).
- **Checkout service:** async `submitCheckout({ totalQuantity, totalPrice }, signal?)` simulates latency (`CHECKOUT_DELAY_MS` 1200 ms), returns `{ orderId }` (`ORD-<timestamp36>`), and rejects with `CheckoutError` code `empty_cart` when `totalQuantity <= 0`, `offline` when `navigator.onLine === false`, or `AbortError` when its own `signal` aborts (a per-caller signal rejects only that caller; the shared flight is cancelled only when no signal-less caller is pinned and all signal-bound callers have aborted). Concurrent calls share one in-flight promise (single order id). Dialog copy: confirm `確認結帳`, pending label `處理中…`, error line `結帳失敗：<reason>` with reasons `empty_cart` → `購物車是空的`, `offline` → `目前無法連線，請檢查網路後重試`, other → `發生未知錯誤，請稍後再試`; success title `結帳成功！`, body `感謝您的購買，訂單已成立。訂單編號：<orderId>`, action `完成`. Pressing `完成` clears the cart, closes the drawer, raises toast `結帳成功！感謝您的購買` (tone `success`), and returns focus to the cart trigger.
- **Notifications:** toasts rendered in a fixed live region (`role="status"`, `aria-live="polite"`, `aria-atomic="false"`), dismissible, auto-expiring after `TOAST_DURATION_MS = 3000` ms, stacking up to 5 visible toasts (a sixth drops the oldest and cancels its timer). Auto-dismiss is deferred while a toast's dismiss button holds keyboard focus (the timer rechecks after another 3000 ms). When a modal `<dialog>` is open, the toast region is portaled inside the topmost open dialog so toasts paint above the dialog/backdrop and remain interactive instead of being inert behind it. Copy/tone: add-to-cart `已加入購物車：「<name>」` (`success`), removal `已從購物車移除：「<name>」` (`info`), checkout success `結帳成功！感謝您的購買` (`success`).
- **Styling:** the legacy UI look and feel from `legacy/index.html` is kept as the visual design (dark `#333` header, coral cart/checkout accents, green add-to-cart buttons, white cards on `#f5f5f5`, slide-in cart drawer). Accent hues are darkened minimally where white text or normal-size text needs WCAG AA contrast. Implemented with CSS Modules per component plus shared tokens in `styles/tokens.css` and reset/base typography in `styles/base.css`. Layout uses CSS Grid with explicit columns: 4 columns desktop, 2 columns at `≤ 768px`, 1 column at `≤ 360px` (no `auto-fill`), and a flex header; no floats, no fixed 1200px container.
- **Accessibility:** native buttons and inputs, labelled search and quantity inputs, native `<dialog>` focus management, focus-visible outlines (3px `#2563EB` on light surfaces, `#8AB4FF` on the dark `#333333` header/toast surfaces; inset ring for stepper controls), control boundaries `#8A8A8A` for search/cancel/stepper, `prefers-reduced-motion` suppression of slide/pop transitions, AA-contrast palette. Add-to-cart buttons use visible text `加入購物車` with accessible name `將「<name>」加入購物車`; toast dismiss buttons use `關閉通知：<message>`. Clearing search returns focus to the search input. After confirming a removal focus moves to the drawer close button; during checkout pending focus moves to the dialog heading, then to `完成` on success or `重試` on error. The cart drawer's `<dialog>` carries `id="cart-drawer"` and loaded products sit under a visually hidden `h2` `商品列表`. Accessibility claims that need real layout (contrast, reduced motion, 320px reflow, native focus trap/inertness) are verified by a documented browser/manual checklist in stage 8, not by jsdom.
- **Legacy reference:** `legacy/index.html` stays untouched for comparison and is not served.

## Testing Decisions

Good tests assert observable behavior through public seams and independent
expected values (worked totals, literal strings, DOM roles), not internal
implementation details or call counts.

Agreed seams:

1. **Cart store seam** (`useCartStore` public actions/selectors): catches
   quantity merging, clamping, totals, and removal regressions; misses UI
   wiring.
2. **Service seam** (`fetchProducts`, `submitCheckout`): catches abort/error
   behavior; misses rendering.
3. **Pure function seams** (`filterProducts`, `formatPrice`, quantity draft
   normalization): catch trimmed/case-insensitive search matching, TWD
   formatting, and the quantity decision table without DOM.
4. **Notification store seam** (`useNotificationStore`): catches the 3000 ms
   auto-dismiss, 5-toast cap with oldest-dropped, early-dismiss timer cleanup,
   and `reset()` clearing all timers.
5. **App UI seam** (render `<App />` with Testing Library + user-event):
   catches search filtering, add-to-cart notification and badge totals,
   quantity updates by multiples, remove/checkout confirmation dialogs, and
   pending/success/error states.

Test tooling and conventions: Vitest + jsdom + Testing Library
(`@testing-library/react`, `@testing-library/user-event`,
`@testing-library/jest-dom`). Timing/async conventions: use Vitest fake timers
(`vi.useFakeTimers()` with `userEvent.setup({ advanceTimers: vi.advanceTimersByTime })`)
and explicit advances for the 250 ms debounce, 600 ms catalog load, 1200 ms
checkout, and 3000 ms toast expiry; restore real timers in `afterEach`. Offline
checkout tests stub `navigator.onLine` with `vi.spyOn(navigator, "onLine", "get")`.
Catalog failure tests spy on the `fetchProducts` module export (reject once,
then resolve). No real sleeps.

**Dialog test contract:** the setup shims
`HTMLDialogElement.prototype.showModal` (sets the `open` attribute and stores
the previously focused element) and `close` (removes `open` and dispatches a
`close` event), plus a `cancel` helper. jsdom tests may assert dialog presence,
accessible names/descriptions, wired close/cancel/backdrop handlers, and focus
return implemented by app code; jsdom does **not** prove native top-layer
focus trapping, background inertness, Escape-cancel behavior from the browser,
rendered contrast, reduced-motion CSS, or 320px reflow. Those are verified by a
stage-8 manual browser checklist (Chromium + Firefox at 320/360/768/1280px)
recorded in `.scratch/shopping-cart/reviews/accessibility-review.md`, plus a
static CSS check that `prefers-reduced-motion` rules exist.

Test setup resets stores between tests in order: `useNotificationStore.reset()`
(clears all timers), `useCartStore.getState().reset()`, then `vi.useRealTimers()`
and `cleanup()`. `npm test`, `npm run typecheck`, and `npm run build` must pass.

## Out of Scope

- Real payments, inventory, shipping, taxes, discounts, or any backend API.
- User accounts, authentication, and order history.
- Cart persistence across reloads (session-only in memory).
- Product detail pages, routing, and image assets for products.
- Localization beyond Traditional Chinese, and currencies other than TWD.
- Authoring a separate design-tool mockup: the legacy page is the visual design source.

## Open Questions

- None blocking. The legacy UI is the design reference; contrast-safety adjustments to accent hues are recorded in the design doc.
