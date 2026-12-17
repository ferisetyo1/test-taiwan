# Glossary

Domain vocabulary for the shopping cart page. UI copy is Traditional Chinese
(zh-TW); terms below are the canonical names used in specs, tickets, code, and
tests.

| Term | UI label | Meaning |
| ---- | -------- | ------- |
| Product | 商品 | A catalog item with an id, name, category, price in TWD, and a placeholder glyph. |
| Cart | 購物車 | The set of cart lines the shopper intends to buy in this session. Not persisted. |
| Cart line | 購物車明細 | One product in the cart together with its quantity. A product appears in at most one cart line. |
| Quantity | 數量 | A positive integer (1–99) on a cart line. |
| Total quantity | 總計（共 N 件） | The sum of all cart line quantities; drives the header badge. |
| Notification | 通知 | A transient, auto-dismissing status message (toast) announcing add-to-cart, removal, or checkout outcomes. Announced via `aria-live`. |
| Cart drawer | 購物車 | Slide-in cart panel (legacy call site: cart sidebar). Canonical code name: `CartDrawer`. |
| Confirm dialog | 確認對話框 | A modal dialog that asks the shopper to confirm a destructive or committing action (remove a cart line, submit checkout). Cancel restores focus to the trigger. |
| Search query | 搜尋關鍵字 | The trimmed, case-insensitive text used to filter products by name or category. |
| Checkout | 結帳 | The simulated order submission. Requires a non-empty cart, shows a pending state, then succeeds (cart cleared) or reports an error in the dialog. |
| Add-to-cart button | 加入購物車 | Per-card button. Visible text stays 「加入購物車」; accessible name carries product context: `將「<name>」加入購物車`. |
| Toast dismiss button | 關閉通知 | Icon button on each toast; accessible name includes the toast message: `關閉通知：<message>`. |
