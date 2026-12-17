# 03: Quantity editing by multiples (stepper and numeric input)

**What to build:** Quantity controls on every cart line: a minus button, a numeric input, and a plus button. Clicking plus or minus repeatedly updates the line by one each time; typing a whole number such as `12` updates the quantity to that multiple. Quantities are always whole numbers between 1 and 99: non-numeric input, decimals, and out-of-range values are corrected or rejected, and invalid typed text reverts to the last valid quantity when the field loses focus. Every successful change immediately updates the line subtotal, total quantity, total price, and header badge.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] Clicking `+` three times from quantity 1 yields quantity 4 and the matching subtotal and badge.
- [ ] Clicking `−` from quantity 1 does not go below 1 (no removal, no negative quantity).
- [ ] Typing `12` into the quantity input sets quantity 12 with correct subtotal, total quantity, and total price.
- [ ] Typing `0`, `-3`, `100`, `2.5`, or `abc` never produces an invalid quantity; on blur the field shows a valid clamped value or the last valid quantity.
- [ ] Each quantity input has an accessible name that includes the product name, and the `+`/`−` buttons are labelled buttons.
- [ ] Repeated updates across multiple cart lines affect only the targeted line.
- [ ] `npm run typecheck`, `npm test`, and `npm run build` pass.
