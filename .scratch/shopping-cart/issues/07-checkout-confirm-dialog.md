# 07: Checkout confirmation with pending, success, and error states

**What to build:** Clicking `結帳` with a non-empty cart opens the confirm dialog summarizing total quantity and total price. Confirming runs `submitCheckout` (single-flight: concurrent calls share one in-flight promise; the UI also guards with a ref) with pending state (`處理中…`, confirm and cancel disabled, Escape/backdrop/close blocked). On success the dialog shows `結帳成功！` and `感謝您的購買，訂單已成立。訂單編號：<orderId>`; pressing `完成` clears the cart, closes the drawer, raises `結帳成功！感謝您的購買`, and returns focus to the cart trigger. On failure it shows `結帳失敗：<reason>` using the mapped reason (`offline` → `目前無法連線，請檢查網路後重試`, `empty_cart` → `購物車是空的`, other → `發生未知錯誤，請稍後再試`) with `重試` and `取消`. Cancelling leaves the cart unchanged. Checkout cannot be submitted with an empty cart.

**Blocked by:** 02, 04, 06

**Status:** ready-for-agent

- [ ] Clicking `結帳` opens a confirmation dialog showing total quantity and total price; cancelling leaves the cart unchanged.
- [ ] While pending the confirm action reads `處理中…` and both confirm and cancel are disabled; Escape/backdrop do not dismiss it; focus moves to the dialog heading while pending, then to `完成` on success or `重試` on error, and the dialog description is a polite live region.
- [ ] Two confirm activations in the same tick start only one checkout and yield one order id.
- [ ] On success the dialog shows `結帳成功！` with `訂單編號：ORD-…`; pressing `完成` clears the cart, closes the drawer, resets the badge to `0`, shows `結帳成功！感謝您的購買`, and returns focus to the cart trigger.
- [ ] With `navigator.onLine` stubbed false, confirming shows `結帳失敗：目前無法連線，請檢查網路後重試`; `重試` returns to pending and succeeds after the stub is restored to true; `取消` closes the dialog with the cart intact.
- [ ] Submitting with an empty cart is rejected by `submitCheckout` with code `empty_cart`, and the disabled checkout button prevents it in the UI.
- [ ] `npm run typecheck`, `npm test`, and `npm run build` pass.
