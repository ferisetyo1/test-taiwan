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
| Domain types | `src/types.ts` | `Product`, `CartLine`, `Quantity`, `Toast`, `CheckoutSummary` | shape vocabulary shared across modules |
| Catalog data/service | `src/services/products.ts` | `fetchProducts(signal?)`, `filterProducts(products, query)`, `MAX_QUANTITY`, `formatPrice` | simulated latency, abort wiring, legacy product fixtures, normalization + clamping helpers |
| Checkout service | `src/services/checkout.ts` | `submitCheckout(summary, signal?)` | simulated latency, offline detection, abort handling |
| Cart state | `src/store/cartStore.ts` | `useCartStore` (state + actions `addItem`, `setQuantity`, `removeItem`, `reset`), selectors `selectTotalQuantity`, `selectTotalPrice`, `selectLineCount` | immutable line updates, integer clamping, dedupe/merge rule |
| Notification state | `src/store/notificationStore.ts` | `useNotificationStore` (`toasts`, `notify`, `dismiss`), `TOAST_DURATION_MS` | toast ids, auto-dismiss timers, max stack (5) |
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
- `setQuantity(productId, value)`: coerces to an integer, clamps to `1..MAX_QUANTITY`,
  updates the matching line only. Non-finite input is ignored.
- `removeItem(productId)`: drops the line.
- `reset()`: empties the cart after successful checkout.
- Initial state is always empty (no persistence).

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
- Production callers (`useProducts`) surface any rejection as the error state
  with a retry action; tests can force rejection by spying on the module or
  aborting.

### `filterProducts(products: Product[], query: string): Product[]`

- Pure. Trims and lowercases `query`; empty query returns the input list.
- Matches when normalized `query` is a substring of normalized `name` or
  `category`.

### `submitCheckout(summary: CheckoutSummary, signal?: AbortSignal): Promise<{ orderId: string }>`

- Rejects with `CheckoutError("empty_cart")` when `totalQuantity <= 0`.
- Rejects with `CheckoutError("offline")` when `navigator.onLine === false`.
- Rejects with `AbortError` when `signal` aborts.
- Otherwise resolves after `CHECKOUT_DELAY_MS` (1200 ms) with an order id
  (`ORD-<timestamp36>`); idempotency is UI-side: the confirm button is disabled
  while pending so only one call can be in flight.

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
- Toast timers are cleared when a toast is dismissed early; a toast id is never
  reused, so late timers cannot remove a newer toast.
- Checkout confirmation guards against double submit in the UI (disabled button
  while pending) and resets pending state in `finally`.
- `<dialog>` close is synchronous; pending checkout prevents dismissal via
  `onCancel` preventDefault.

## Legacy issue resolution map

| Legacy comment | Resolution |
| -------------- | ---------- |
| 問題1 fixed 1200px container | `max-width: 1200px; width: 100%`, fluid padding |
| 問題2 floated cart icon | flex header; badge positioned in flow (`position: relative`) |
| 問題3 fixed 4-column grid | `grid-template-columns: repeat(auto-fill, minmax(250px, 1fr))` + 2 columns under 640px |
| 問題4 missing mobile media query | mobile breakpoints at 640px and 360px, fluid drawer width |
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

## Open questions

- None. The legacy UI is the design source; no external design file is maintained.
