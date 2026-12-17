# 06: Toast notifications for cart feedback

**What to build:** A notification store and toast region in the legacy palette. Adding a product shows a `已加入購物車：「<product name>」` notification, stacking up to five visible toasts, each dismissible by its close button and auto-dismissed after three seconds. The toast region is a polite live region so assistive technology announces new notifications without stealing focus, and the focus stays on the add-to-cart button.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] Clicking `加入購物車` shows a notification naming the product; clicking it for two products shows two notifications.
- [ ] A notification disappears automatically after its timeout and can be dismissed immediately via its close button.
- [ ] The toast region exposes `role="status"` and `aria-live="polite"`; notifications do not move keyboard focus.
- [ ] At most five toasts are visible at once (oldest dropped when a sixth arrives).
- [ ] Timers are cleaned up so a dismissed toast cannot remove a newer toast.
- [ ] `npm run typecheck`, `npm test`, and `npm run build` pass.
