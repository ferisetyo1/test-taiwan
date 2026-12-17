# ADR 0002: Zustand stores own cart and notification state

**Status:** Accepted (2026-12-17)
**Deciders:** lifecycle run (automatic mode; owner may supersede)

## Context

The legacy page keeps `cart` and `products` as global `var`s mutated from inline
`onclick` handlers, which caused the state/UI coupling and missing feedback
documented in the discovery brief. The cart has two independent consumers (the
header badge and the cart drawer) plus transient notifications, and totals must
stay consistent under every quantity mutation.

## Decision

- A **cart store** (`useCartStore`, Zustand) is the single source of truth for
  cart lines. It exposes `addItem(product)`, `setQuantity(productId, quantity)`,
  `removeItem(productId)`, `reset()` and pure selectors `selectTotalQuantity`,
  `selectTotalPrice`. Quantity is clamped to an integer in `1..MAX_QUANTITY`
  (99) inside the store, so no caller can create an invalid line.
- A **notification store** (`useNotificationStore`, Zustand) owns toasts:
  `notify({ message, tone })` adds a toast and schedules its auto-dismiss after
  `TOAST_DURATION_MS` (3000 ms); `dismiss(id)` removes it immediately.
- Components read state through selector hooks and never mutate state directly.
  Stores are session-only (no persistence middleware) per the spec.

## Consequences

- Store logic is testable at a single seam without DOM; total quantity and
  quantity-by-multiple behavior are covered by unit tests.
- Adding persistence later is a contained change (Zustand `persist`
  middleware) but must be revisited against the glossary's "session-only" note.
- Timers created by `notify` live outside React; dismissal is idempotent and
  safe after unmount.
