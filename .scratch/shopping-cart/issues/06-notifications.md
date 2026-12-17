# 06: Toast notifications for cart feedback

**What to build:** A notification store and toast region in the legacy palette. Adding a product shows `已加入購物車：「<product name>」` (tone success); removal and checkout success show their literal toasts per the spec. Up to five toasts are visible (a sixth drops the oldest and cancels its timer); each is dismissible and auto-dismisses after 3000 ms. `reset()` clears every pending timer. The toast region is a polite live region so assistive technology announces new notifications without stealing focus, and focus stays on the add-to-cart button.

**Blocked by:** 02

**Status:** done

- [x] Clicking `加入購物車` (accessible name `將「<name>」加入購物車`) shows `已加入購物車：「<name>」`; clicking it for two products shows two notifications.
- [x] A notification disappears after advancing 3000 ms (fake timers) and can be dismissed immediately via its close button (accessible name `關閉通知：<message>`).
- [x] The toast region exposes `role="status"` and `aria-live="polite"`; notifications do not move keyboard focus.
- [x] At most five toasts are visible at once; adding a sixth drops the oldest and leaves exactly five active timers.
- [x] Dismissing early clears that toast's timer; `reset()` leaves zero active timers, and advancing time after reset changes nothing.
- [x] Removal (`已從購物車移除：「<name>」`, info) and checkout success (`結帳成功！感謝您的購買`, success) toasts render with their literal copy.
- [x] `npm run typecheck`, `npm test`, and `npm run build` pass.
