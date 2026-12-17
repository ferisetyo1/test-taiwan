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
18. As a shopper, I want a success message after checkout and an emptied cart, so I know the order completed.
19. As a shopper, I want checkout failures explained in the dialog with a way to retry or cancel, so I can recover.
20. As a shopper, I want the cart drawer to close via its close button, the backdrop, or Escape, so I can get back to shopping.
21. As a shopper, I want the checkout button disabled or rejected when the cart is empty, so I cannot submit an empty order.
22. As a keyboard or screen-reader shopper, I want toasts announced politely, dialogs to trap focus and close on Escape, and every control to have an accessible name.
23. As a shopper with reduced-motion preference, I want non-essential animation suppressed.

## Implementation Decisions

- **Framework and build:** React 19 + TypeScript on Vite. Client-only SPA; no router and no server rendering.
- **State management:** Zustand stores. A cart store owns cart lines and exposes actions (`addItem`, `setQuantity`, `removeItem`, `clearCart`) plus selectors for total quantity and total price. A notification store owns toasts with `notify` and `dismiss`; each toast auto-dismisses after a fixed timeout.
- **Domain shape:** `Product { id, name, category, price, glyph }`; `CartLine { product, quantity }`. Quantity is an integer clamped to `1..MAX_QUANTITY` (99). Setting a non-finite or non-integer value falls back to a clamped integer; setting a value ≤ 0 is not allowed through `setQuantity` (removal is its own action).
- **Product service:** an async `fetchProducts(signal?)` simulates latency and resolves the eight legacy products (names and TWD prices preserved), rejecting on abort or simulated failure; supports an injectable failure flag for tests.
- **Hooks:** `useProducts()` handles pending/error/data with retry; `useDebouncedValue(value, delayMs)` debounces the search query.
- **Search:** `filterProducts(products, query)` is a pure function matching trimmed, case-insensitive query against name and category. Filtering happens in a memoized selector; the grid renders the filtered list, a result count, and an empty state.
- **Cart drawer:** a modal `<dialog>`-based slide-over containing cart lines, empty state, totals, and the checkout action. Line quantity uses a stepper (`−`/`+`) plus a numeric input that commits valid integers on change/blur and restores the last valid value on invalid blur.
- **Confirm dialog:** one reusable modal component built on native `<dialog>` (`showModal`/`close`) with title, description, optional pending state, and cancel/confirm actions. Used for both remove and checkout. Cancel and Escape close without side effects; pending state prevents dismissal.
- **Checkout service:** async `submitCheckout({ totalQuantity, totalPrice }, signal?)` simulates latency; rejects when the browser reports offline or when aborted. The dialog shows pending, error, and success content.
- **Notifications:** toasts rendered in a fixed live region (`role="status"`, `aria-live="polite"`), stacking, dismissible, auto-expiring; used for add-to-cart, removal, and checkout success.
- **Styling:** the legacy UI look and feel from `legacy/index.html` is kept as the visual design (dark `#333` header, coral cart/checkout accents, green add-to-cart buttons, white cards on `#f5f5f5`, slide-in cart sidebar). Accent hues are darkened minimally where white text or normal-size text needs WCAG AA contrast. Implemented with CSS Modules per component plus shared tokens in `styles/tokens.css` and reset/base typography in `styles/base.css`. Layout uses CSS Grid (`auto-fill`/`minmax`, 4 columns desktop, 2 columns ≤ 768px, 1 column ≤ 360px) and a flex header; no floats, no fixed 1200px width.
- **Accessibility:** native buttons and inputs, labelled search and quantity inputs, native `<dialog>` focus management, focus-visible outlines, `prefers-reduced-motion` support, AA-contrast palette.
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
3. **App UI seam** (render `<App />` with Testing Library + user-event):
   catches search filtering, add-to-cart notification and badge totals,
   quantity updates by multiples, remove/checkout confirmation dialogs, and
   pending/success/error states.

Test tooling: Vitest + jsdom + Testing Library (`@testing-library/react`,
`@testing-library/user-event`, `@testing-library/jest-dom`). A test setup file
shims `HTMLDialogElement.showModal`/`close` for jsdom and resets stores between
tests. `npm test`, `npm run typecheck`, and `npm run build` must pass.

## Out of Scope

- Real payments, inventory, shipping, taxes, discounts, or any backend API.
- User accounts, authentication, and order history.
- Cart persistence across reloads (session-only in memory).
- Product detail pages, routing, and image assets for products.
- Localization beyond Traditional Chinese, and currencies other than TWD.
- Authoring a separate design-tool mockup: the legacy page is the visual design source.

## Open Questions

- None blocking. The legacy UI is the design reference; contrast-safety adjustments to accent hues are recorded in the design doc.
