# 03: Quantity editing by multiples (stepper and numeric input)

**What to build:** Quantity controls on every cart line: a minus button, a numeric input, and a plus button. Clicking plus or minus repeatedly updates the line by one each time; typing a whole number such as `12` updates the quantity to that multiple. Quantities are always whole numbers between 1 and 99, following the spec decision table: on change a draft commits only when it matches `/^\d+$/`; on blur a finite number is truncated and clamped (`0`→1, `-3`→1, `100`→99, `2.5`→2), while `abc` or empty reverts to the last valid quantity. Every successful change immediately updates line subtotal, total quantity, total price, and header badge.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] Clicking `+` three times from quantity 1 yields quantity 4 and the matching subtotal and badge.
- [ ] Clicking `−` from quantity 1 does not go below 1 (no removal, no negative quantity).
- [ ] Typing `12` into the quantity input sets quantity 12 with correct subtotal, total quantity, and total price.
- [ ] Typing `0` then blurring shows 1; `-3` → 1; `100` → 99; `2.5` → 2; `abc` and empty revert to the last valid quantity; typing never produces an invalid stored quantity.
- [ ] Each quantity input has an accessible name including the product name; `+`/`−` buttons are labelled buttons.
- [ ] Repeated updates across multiple cart lines affect only the targeted line.
- [ ] `npm run typecheck`, `npm test`, and `npm run build` pass.
