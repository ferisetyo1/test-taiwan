# Stage 8 UI review

- Reviewer: read-only subagent (`general`), source + CSS inspection against `.scratch/shopping-cart/design.md`, `spec.md`, `architecture.md`, tickets 01–07, and `legacy/index.html`.
- Commit reviewed: `b6e7966` (implementation before stage-8 fixes); fixes landed in `644c806`.
- Coverage: static review of `src/App.tsx`, `src/components/*`, `src/styles/*`, `index.html`; rendered verification was done separately in Chromium via the stage-8 manual browser checklist (below).

## Findings and disposition

| ID | Severity | Description | Status | Fix |
| --- | --- | --- | --- | --- |
| UI-01 | Medium | Search result count rendered `顯示 0 件商品` while the catalog was loading or failed, and announced it via `role="status"`. | Fixed | `SearchBar` accepts `resultCount: number \| null`; `App` passes `null` unless `status === "success"`. Tests assert the count is absent during loading and after a rejected load. |
| UI-02 | Medium | Clearing the search (inline `✕` or empty-state `清除搜尋`) unmounted the focused control and dropped focus to `<body>`. | Fixed | `App` owns `searchInputRef`; `handleClearSearch` clears the query and refocuses `#product-search` for both clear paths. Browser-verified in Chromium. |
| UI-03 | Low | Raw colour literals outside `tokens.css` (success toast `#4caf50`, header border `rgb(255 255 255 / .35)`, card hover shadow). | Fixed | Added `--color-on-dark-border` and `--shadow-card-hover`; success toast uses `var(--color-success)`. `base.test.ts` scans every CSS module except `tokens.css` for raw `#hex` / `rgb()` values. |
| UI-04 | Low | Product image tile was 180px desktop vs legacy/design 200px. | Fixed | Desktop tile set to 200px (200px skeleton tile too; mobile remains 130px). |
| UI-05 | Low | Loading state was a text panel instead of a grid skeleton. | Fixed | `ProductGrid` loading renders 8 skeleton cards in the same 4/2/1 grid (`aria-hidden`), with `role="status"` + visually hidden `載入商品中…`. |
| UI-06 | Low | `type="search"` showed the native WebKit cancel button alongside the custom `清除搜尋` button. | Fixed | `SearchBar.module.css` suppresses `::-webkit-search-cancel-button` / `::-webkit-search-decoration`. |

## Page/overlay inventory check

| Surface | States | Copy/behaviour |
| --- | --- | --- |
| Header | default, badge `0..N`, drawer open/closed | `精品商店`, cart trigger accessible name `購物車，共 N 件商品`, `aria-expanded`/`aria-controls` → `<dialog id="cart-drawer">`. |
| Search toolbar | idle, typing, results, empty query, loading/error (count hidden) | Label `搜尋商品`, placeholder `搜尋商品名稱或分類…`, clear `清除搜尋`, count `顯示 N 件商品`. |
| Product grid | loading skeleton, loaded 8 cards, empty search, error + retry | 4 / 2 / 1 columns at `>768` / `≤768` / `≤360`; copy `找不到符合的商品`, `請嘗試其他關鍵字，或清除搜尋條件。`, `載入商品失敗，請稍後再試。`, `重試`. |
| Cart drawer | empty, populated, pending lock (under checkout dialog) | `總計（共 N 件）`, `購物車是空的`, `結帳` disabled when empty, footer pinned under scrollable lines. |
| Remove confirm | confirm, cancel/Escape | `移除商品` / `確定要從購物車移除「<name>」嗎？`, `取消`, `確認移除`. |
| Checkout dialog | confirm, pending, error, success | `確認結帳`, `處理中…` (disabled), `結帳失敗：<reason>`, `結帳成功！`, `訂單編號：ORD-…`, `完成`. |
| Toasts | success/info, stacked ≤5, dismiss, 3 s auto-dismiss | `已加入購物車：「<name>」`, `已從購物車移除：「<name>」`, `結帳成功！感謝您的購買`. |

## Rendered browser verification (stage-8 manual checklist)

Environment: Chromium (browse extension), production build served by `vite preview` at `http://localhost:4173/`, viewport emulated per row.

| Check | Result |
| --- | --- |
| Grid columns at 1905px / 768px / 360px / 320px | 4 (`275px × 4`) / 2 (`352.5px × 2`) / 1 (`313px`) / 1 (`273px`). |
| Horizontal overflow at 1905 / 768 / 360 / 320 | `scrollWidth <= clientWidth` (only scrollbar delta) at every width. |
| Tile height desktop | 200px. |
| Loading state | 8 skeleton cards, live text `載入商品中…`, result count absent. |
| Loaded heading outline | `H1:精品商店` → `H2:商品列表` (sr-only) → `H3:<product>`. |
| Add to cart ×2 | Badge `購物車，共 2 件商品`; two toasts `已加入購物車：「無線藍牙耳機」`; focus stays on the add button. |
| Drawer geometry | `<dialog id="cart-drawer">`, width 400px, right edge at client width (no overflow). |
| Drawer Tab cycle | Focus stays inside the dialog for all focusable controls; one Tab lands on browser chrome/`BODY` at the native wrap point, next Tab returns inside (expected native dialog behaviour, no trap). |
| Drawer Escape | Closes; focus returns to cart trigger. |
| Remove confirm cancel / Escape | Drawer stays open, line stays, focus returns to the remove button. |
| Remove confirm remove | Only that line removed; drawer still open; focus moves to `關閉購物車`; toast `已從購物車移除：「無線藍牙耳機」`; badge `1`. |
| Checkout pending | `處理中…` and `取消` disabled; Escape and backdrop click do not dismiss. |
| Checkout success | `結帳成功！` + `訂單編號：ORD-…`; `完成` clears cart, closes drawer + dialog, badge `0`, toast `結帳成功！感謝您的購買`, focus returns to cart trigger. |
| Search debounce | Typing `usb` leaves 8 cards/count 8 immediately; after 250 ms → 1 card `USB隨身碟`, `顯示 1 件商品`. `zzz` → `顯示 0 件商品` + empty-search heading/copy/button. |
| Search clear | Inline clear refocuses `#product-search` and empties the input immediately (filtered results/count revert after the 250 ms debounce); empty-state clear also refocuses the input. |
| Reduced motion (`prefers-reduced-motion: reduce`) | Card transition and toast animation computed durations `1e-05s` (`0.01ms`). |
| Toast above open drawer (stage-8 follow-up) | Removal toast is portaled inside `dialog#cart-drawer` (`parentElement.id === "cart-drawer"`), `elementFromPoint` at its centre hits the toast (`SPAN`), and its dismiss button is clickable at 360px, 768px and 1280px. Geometry measured with dialog/toast animation disabled because the automated browser tab paused CSS animations at time 0. |
| Quantity typing regression | In Chromium with store clamping, typing `05` keeps raw draft `05` while line subtotal/total show quantity 5; blur normalizes to `5` and badge reads `購物車，共 5 件商品`. |

## Verdict

No Critical/High findings. All six findings (2 Medium, 4 Low) remediated in `644c806` and covered by tests or browser checks. Visual fidelity to the legacy page is preserved; no remaining UI blockers for stage 9.
