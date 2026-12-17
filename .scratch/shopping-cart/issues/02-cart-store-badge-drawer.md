# 02: Add-to-cart flow with total-quantity badge and cart drawer

**What to build:** A cart store that owns cart lines and the header cart trigger plus a slide-in cart drawer. Adding a product creates a line at quantity 1, or increments the existing line for that product. The header badge shows the total quantity across all lines (the sum of quantities, not the number of distinct products). The drawer lists each line with its unit price, quantity, and line subtotal, plus `總計（共 N 件）` and total price; an empty cart shows `購物車是空的` and a disabled checkout button. The drawer opens from the cart trigger and closes via its close button, the backdrop, or Escape.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] Adding the same product twice produces one cart line at quantity 2 and badge `2`.
- [ ] Adding two different products at quantities 2 and 3 shows badge `5` (total quantity).
- [ ] Each cart line shows unit price and line subtotal; totals show `總計（共 N 件）` and the summed price.
- [ ] `setQuantity` ignores non-finite values; finite values are truncated then clamped to 1..99; selectors return primitive numbers.
- [ ] The cart drawer opens from the header trigger and closes via the close button, backdrop click, and Escape.
- [ ] The drawer uses a `<dialog>` with an accessible name (`aria-labelledby`), and closing returns focus to the cart trigger.
- [ ] An empty cart shows `購物車是空的` and the checkout button is disabled.
- [ ] `npm run typecheck`, `npm test`, and `npm run build` pass.
