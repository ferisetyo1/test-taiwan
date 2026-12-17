# Architecture: shopping-cart

**Status:** designed 2026-12-17
**Spec:** .scratch/shopping-cart/spec.md
**Design:** .scratch/shopping-cart/design.md (visual language inherited from
`legacy/index.html`)
**ADRs:** docs/adr/0001-vite-react-spa.md, 0002-zustand-store-boundary.md,
0003-native-dialog-and-css-modules.md

## Module structure

Small interfaces, deep implementation; every module is reachable only through
its entry file.

| Module | Entry | Public interface | Hides |
| ------ | ----- | ---------------- | ----- |
| Domain types | `src/types.ts` | `Product`, `CartLine`, `Toast`, `ToastTone`, `CheckoutSummary`, `CheckoutErrorCode` | shape vocabulary shared across modules |
| Catalog data/service | `src/services/products.ts` | `fetchProducts(signal?)`, `filterProducts(products, query)`, `MAX_QUANTITY`, `SEARCH_DEBOUNCE_MS`, `PRODUCTS_DELAY_MS`, `formatPrice`, `parseQuantityInput` | simulated latency, abort wiring, legacy product fixtures, normalization + clamping helpers |
| Checkout service | `src/services/checkout.ts` | `submitCheckout(summary, signal?)`, `CheckoutError`, `CHECKOUT_DELAY_MS`, `checkoutErrorMessage(code)` | simulated latency, offline detection, abort handling, single-flight guard |
| Cart state | `src/store/cartStore.ts` | `useCartStore` (state + actions `addItem`, `setQuantity`, `removeItem`, `reset`), primitive selectors `selectTotalQuantity(state): number`, `selectTotalPrice(state): number` | immutable line updates, integer clamping, dedupe/merge rule |
| Notification state | `src/store/notificationStore.ts` | `useNotificationStore` (`toasts`, `notify`, `dismiss`, `reset`), `TOAST_DURATION_MS`, `MAX_TOASTS` | toast ids, auto-dismiss timers, eviction timer cleanup, max stack (5) |
| Hooks | `src/hooks/useProducts.ts`, `src/hooks/useDebouncedValue.ts` | `useProducts()` → `{ products, status, error, reload }`; `useDebouncedValue(value, delayMs)` | fetch lifecycle, abort on unmount, retry, timer cleanup |
| UI components | `src/components/*` | presentational + container components listed in design.md | markup, CSS Modules, local input state, dialog wiring |
| Composition root | `src/App.tsx` | `<App />` | orchestrating hooks, drawer/confirm state, toast emission |

### Component tree

```
main.tsx
└─ App
   ├─ Header (brand, cart trigger + badge)
   ├─ main
   │  ├─ SearchBar (input, clear, result count)
   │  └─ ProductGrid
   │     ├─ ProductGridSkeleton (loading)
   │     ├─ ErrorState (error + retry)
   │     ├─ EmptySearchState (no matches + clear)
   │     └─ ul > ProductCard (glyph tile, category, name, price, add button)
   ├─ CartDrawer (<dialog>)
   │  ├─ CartLineRow > QuantityStepper
   │  └─ totals + checkout button
   ├─ ConfirmDialog (<dialog>) — remove | checkout (confirm/pending/error/success)
   └─ ToastRegion (role="status")
```

### State transitions

- `addItem(product)`: if a line with `product.id` exists, its quantity becomes
  `clamp(quantity + 1, 1..MAX_QUANTITY)`; otherwise a line with quantity 1 is
  appended. A toast `已加入購物車：「<name>」` (tone `success`) is emitted by the UI.
- `setQuantity(productId, value)`: non-finite input (`NaN`, `Infinity`, `-Infinity`)
  is ignored; any other finite number is truncated toward zero then clamped to
  `1..MAX_QUANTITY`; updates the matching line only; unknown ids are ignored.
- Quantity input UI: local draft string; change commits only `/^\d+$/`; empty
  draft does not commit; on blur finite `Number(draft)` goes through
  `setQuantity` (`0`→1, `-3`→1, `100`→99, `2.5`→2), non-numeric/empty reverts
  to the line's current quantity.
- `removeItem(productId)`: drops the line.
- `reset()`: clears all lines; called by the UI when the shopper presses `完成`
  on the checkout success view (not automatically on resolve). Same action name
  in tests and code.
- Initial state is always empty (no persistence).
- Selector contract: `selectTotalQuantity` and `selectTotalPrice` return
  primitive numbers (no derived arrays/objects), safe for
  `useSyncExternalStore`. Filtered products are derived in `App` with `useMemo`
  over `products` and the debounced query — never in a Zustand selector.

## Data design

No database and no persistence. In-memory TypeScript shapes:

```ts
type Product = {
  id: number;          // 1..8, matches legacy catalog
  name: string;        // zh-TW display name
  category: string;    // zh-TW category used by search + chip
  price: number;       // integer TWD, no floats
  glyph: string;       // emoji placeholder for the image tile
};

type CartLine = { product: Product; quantity: number }; // quantity integer 1..99

type ToastTone = "success" | "info" | "error";
type Toast = { id: string; message: string; tone: ToastTone };

type CheckoutSummary = { totalQuantity: number; totalPrice: number };
```

Money is integer TWD; formatting uses `Intl.NumberFormat("zh-TW")` with `NT$`
prefix. Catalog mirrors the legacy eight products exactly (names and prices).

## API contracts

All services are client-side simulations; shapes mirror what a real HTTP API
would use so swapping in `fetch` later does not change callers.

### `fetchProducts(signal?: AbortSignal): Promise<Product[]>`

- Resolves after `PRODUCTS_DELAY_MS` (600 ms) with a fresh copy of the catalog.
- Rejects with `DOMException("Aborted", "AbortError")` if `signal` aborts
  before resolution (listener removed on settle).
- Production callers (`useProducts`) surface any non-abort rejection as the
  error state (`載入商品失敗，請稍後再試。` + `重試`); `useProducts` ignores
  aborts (unmount/reload). Tests inject a load failure by spying on the module
  export `fetchProducts` (reject once, then resolve), never via a production
  flag or `window` hook; abort is tested at the service seam separately.

### `filterProducts(products: Product[], query: string): Product[]`

- Pure. Trims and lowercases `query`; empty query returns the input list.
- Matches when normalized `query` is a substring of normalized `name` or
  `category`.

### `submitCheckout(summary: CheckoutSummary, signal?: AbortSignal): Promise<{ orderId: string }>`

- Rejects with `CheckoutError("empty_cart")` when `totalQuantity <= 0`.
- Rejects with `CheckoutError("offline")` when `navigator.onLine === false`.
- Rejects with `AbortError` when its own `signal` aborts. Each caller's signal
  governs only its returned promise: a signal-less concurrent caller pins the
  shared flight (aborting another caller cannot cancel it); the flight is
  cancelled only when no pinned caller remains and every signal-bound caller has
  aborted.
- Otherwise resolves after `CHECKOUT_DELAY_MS` (1200 ms) with `{ orderId }`
  (`ORD-<timestamp36>`). Single-flight: a module-scoped in-flight promise is
  returned for concurrent calls until it settles, and the UI confirm handler
  also checks a synchronous ref before starting, so double activation yields one
  order. Error reasons (zh-TW) come from `checkoutErrorMessage(code)`:
  `empty_cart` → `購物車是空的`; `offline` → `目前無法連線，請檢查網路後重試`;
  other → `發生未知錯誤，請稍後再試`.
- Success view displays `訂單編號：<orderId>`; pressing `完成` resets the cart,
  closes the drawer, raises the success toast, and returns focus to the cart
  trigger.

## Security boundaries

- **No backend, no auth, no secrets.** The page is static client code; there
  are no credentials or tokens in the repo.
- **Rendering:** all product/cart/query text renders through React text nodes;
  no `dangerouslySetInnerHTML`, no HTML string concatenation (removes the legacy
  XSS-prone `innerHTML` pattern).
- **Input trust boundary:** search query and quantity input are user-controlled;
  search only affects in-memory filtering, quantity is coerced/clamped to an
  integer `1..99` inside the store before use.
- **External surface:** no network requests, no third-party scripts, no
  `window.open`; checkout is a local simulation and is clearly labelled as such
  in the dialog copy.
- **Test-only affordance:** none exposed on `window` or in production bundles.

## Reliability notes

- `useProducts` creates an `AbortController` per load, aborts on unmount/reload,
  and ignores post-abort settlements.
- Debounced search (`useDebouncedValue`, 250 ms) clears its timeout on change
  and unmount.
- Notification store keeps a `Map<toastId, timerId>`; `dismiss(id)` clears the
  matching timer; the cap (5) evicts the oldest toast and clears its timer;
  `reset()` clears every timer and empties toasts (called by test setup).
- Checkout single-flight is synchronous (ref guard in the click handler plus an
  in-flight promise inside `submitCheckout`), not only the disabled button.
  Pending state resets in `finally`.
- `<dialog>` pending guards: while checkout is pending, `onCancel` calls
  `preventDefault()`, backdrop clicks are ignored, the close button and cancel
  button are disabled. After success, `完成` closes the dialog and drawer and
  restores focus to the cart trigger (the drawer's close handler restores focus).
- **Dialog test contract:** the jsdom shim only toggles `open`, dispatches
  `close`, and records the previously focused element; tests assert dialog
  presence/names/handlers and app-level focus return. Native focus trap,
  inertness, and real Escape behavior are checked manually in stage 8.

## Legacy issue resolution map

| Legacy comment | Resolution |
| -------------- | ---------- |
| 問題1 fixed 1200px container | `max-width: 1200px; width: 100%`, fluid padding |
| 問題2 floated cart icon | flex header; badge positioned in flow (`position: relative`) |
| 問題3 fixed 4-column grid | explicit CSS Grid: `repeat(4, minmax(0, 1fr))` desktop; `repeat(2, minmax(0, 1fr))` at `@media (max-width: 768px)`; `1fr` at `@media (max-width: 360px)` |
| 問題4 missing mobile media query | media queries at 768px and 360px, fluid drawer width `min(400px, 100vw)`, no horizontal scroll at 320px |
| 問題5 over-nested selector | replaced by CSS Modules per component + token sheet |
| 問題6 global variable pollution | ES modules, Zustand stores, local component state |
| 問題7 API call without error handling | `fetchProducts` abort surface + `useProducts` error state with retry |
| 問題8 inefficient DOM operations | React declarative rendering; no manual DOM queries |
| 問題9 unthrottled search | search box wired with 250 ms debounce and memoized filtering |
| 問題10 no add-to-cart feedback | toast notification + badge update |
| 問題11 duplicate DOM queries | single selectors in store; React subscriptions |
| 問題12 no loading/error state in checkout | pending/error/success states in confirm dialog |
| 問題13 no event delegation | React synthetic events per element; no per-render inline handlers in HTML strings |
| 問題14 resize handler without debounce | handler removed entirely (CSS handles responsiveness) |
| 問題15 no load error handling | error state + retry button in product grid |
| 問題16 no listener cleanup | effects clean up abort, timers; no global listeners left behind |

## Prefactoring opportunities

None required — the directory starts empty apart from `legacy/index.html`, which
is reference-only and never imported.

## Manual browser verification (stage 8)

jsdom with the dialog shim cannot prove: native focus trap/inertness, real
Escape cancel, rendered contrast, `prefers-reduced-motion` effect, or reflow at
320px. Stage 8 records a manual/browser checklist result for Chromium and
Firefox at 320, 360, 768, and 1280px in
`.scratch/shopping-cart/reviews/accessibility-review.md`; CSS static tests
assert the reduced-motion rule and token values exist.

## Open questions

- None. The legacy UI is the design source; no external design file is maintained.
