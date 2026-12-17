# 04: Remove a cart line behind a reusable confirm dialog

**What to build:** A reusable confirm dialog (native modal dialog with title, description, cancel, and confirm actions) and a `移除` button on each cart line. Clicking `移除` opens `移除商品` / `確定要從購物車移除「<name>」嗎？` with `取消` and `確認移除`; confirming removes only that line and shows toast `已從購物車移除：「<name>」` (tone info); cancelling (button or Escape) leaves the cart unchanged and returns focus to the invoking remove button. When the last line is removed, the drawer shows the empty state and the badge reads `0`.

**Blocked by:** 02

**Status:** done

- [ ] Clicking `移除` opens a modal dialog naming the product and does not remove anything yet.
- [ ] Choosing `取消` or pressing Escape closes the dialog with the cart unchanged.
- [ ] Choosing `確認移除` removes only that line, updates totals and badge, and shows the removal toast with the literal copy above.
- [ ] Removing the last line shows `購物車是空的` and badge `0`.
- [ ] The dialog has an accessible name and description (`aria-labelledby`/`aria-describedby`); cancel returns focus to the remove button that opened it; confirming moves focus to the drawer's `關閉購物車` button (the removed line's button is gone).
- [ ] `npm run typecheck`, `npm test`, and `npm run build` pass.
