# 07: Checkout confirmation with pending, success, and error states

**What to build:** Clicking `結帳` with a non-empty cart opens the confirm dialog summarizing total quantity and total price. Confirming runs the simulated checkout with a pending state (`處理中…`, confirm disabled, dialog cannot be dismissed) and then either succeeds — dialog shows `結帳成功！`, confirming clears the cart, closes the drawer, and raises a success notification — or fails (for example when the browser is offline), showing the failure reason in the dialog with `重試` and `取消` actions. Cancelling the confirm dialog leaves the cart unchanged. Checkout cannot be submitted with an empty cart.

**Blocked by:** 02, 04, 06

**Status:** ready-for-agent

- [ ] Clicking `結帳` opens a confirmation dialog showing total quantity and total price; cancelling leaves the cart unchanged.
- [ ] While checkout is pending the confirm action reads `處理中…` and is disabled; Escape/backdrop do not dismiss it.
- [ ] On success the dialog shows `結帳成功！`; pressing `完成` clears the cart, closes the drawer, resets the badge to `0`, and shows a success notification.
- [ ] On failure (offline) the dialog shows the error reason; `重試` retries and succeeds when back online; `取消` closes the dialog with the cart intact.
- [ ] Submitting with an empty cart is rejected by the checkout service and the disabled checkout button prevents it in the UI.
- [ ] `npm run typecheck`, `npm test`, and `npm run build` pass.
