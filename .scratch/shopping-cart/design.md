# Design: shopping-cart

**Status:** designed 2026-12-17
**Spec:** .scratch/shopping-cart/spec.md (user stories referenced as US-n)
**UI source of truth:** `legacy/index.html` — the legacy storefront look and
feel is kept as-is (dark header bar, coral cart/checkout accents, green
add-to-cart buttons, white product cards on a light grey page, slide-in cart
drawer). Every new element (search box, remove button, confirm dialog, toast,
quantity input) is styled to match that legacy visual language. No new design
file is authored.

## User flows

### Browse, search, and add to cart (US-1 – US-9)

```mermaid
flowchart TD
  A[Storefront / pending] -->|fetch resolves| B[Storefront / loaded]
  A -->|fetch rejects| C[Storefront / error: 載入商品失敗，請稍後再試。 + 重試]
  C -->|Retry| A
  B -->|type in search| D[Storefront / filtered]
  D -->|no matches| E[Storefront / empty search state]
  E -->|clear search| B
  D -->|matches| B
  B -->|click 加入購物車| F[Toast: 已加入購物車 + badge increments]
  F -->|existing line| G[Line quantity +1]
  F -->|new line| H[New cart line at quantity 1]
```

### Edit quantity and remove a line (US-10 – US-15)

```mermaid
flowchart TD
  A[Cart drawer / open] -->|+ or - clicked| B[setQuantity clamped 1..99]
  A -->|type multiple, valid integer| B
  A -->|type invalid, blur| C[Restore last valid quantity]
  B --> D[Badge, line subtotal, total quantity and total price update]
  A -->|click 移除| E[Confirm dialog / remove]
  E -->|取消 or Esc| A
  E -->|確認移除| F[Line removed + toast]
  F -->|cart now empty| G[Cart drawer / empty state]
  F -->|lines remain| A
```

### Checkout (US-16 – US-21)

```mermaid
flowchart TD
  A[Cart drawer with lines] -->|click 結帳| B[Confirm dialog / checkout summary]
  B -->|取消 or Esc| A
  B -->|確認結帳| C[Confirm dialog / pending: 處理中…]
  C -->|submitCheckout resolves| D[Confirm dialog / success: 結帳成功！]
  D -->|click 完成| E[Cart cleared + drawer closed + toast]
  C -->|submitCheckout rejects| F[Confirm dialog / error message]
  F -->|重試| C
  F -->|取消| A
```

## Page inventory

Single route. Overlays are dialog states on the same route.

| Route | Overlay / region | Purpose | Actor(s) | Key stories | States |
| ----- | ---------------- | ------- | -------- | ----------- | ------ |
| `/` | Header bar | Brand `精品商店`, cart trigger with total-quantity badge | Shopper | US-6, US-8, US-20 | badge 0 (cart button still opens drawer), badge ≥ 1 |
| `/` | Search toolbar (new, legacy-styled) | Search input, clear button, result count | Shopper | US-4, US-5 | idle, typing (debounced), results, empty |
| `/` | Product grid | `ProductCard` list | Shopper | US-1 – US-5 | loading, loaded, empty search (找不到符合的商品 / 請嘗試其他關鍵字，或清除搜尋條件。 / 清除搜尋), error (載入商品失敗，請稍後再試。 + 重試) |
| `/` | Toast live region (new, legacy-styled) | Temporary notifications | Shopper | US-7, US-18, removal feedback (spec Notifications) | none, one or more toasts (auto-dismiss 3 s) |
| `/` | Cart drawer (`<dialog>` slide-over) | Cart lines, quantity editor, remove, totals, checkout trigger | Shopper | US-8 – US-13, US-16, US-20, US-21 | empty, populated, pending-checkout lock |
| `/` | Remove confirm dialog (new, legacy-styled) | Confirm cart-line removal | Shopper | US-14, US-15 | open, closing |
| `/` | Checkout confirm dialog (new, legacy-styled) | Summary, confirm, progress, outcome | Shopper | US-16 – US-19 | confirm, pending, error, success |

No route is permission-gated; there is no authentication in scope.

## Wireframes

### Desktop — Storefront (legacy layout, responsive container)

```
┌──────────────────────────────────────────────────────────────────────┐
│ 精品商店                                      [ 🛒 購物車  (3) ]   │  header #333, h~72, container max 1200
├──────────────────────────────────────────────────────────────────────┤
│ [ 🔍 搜尋商品名稱或分類…                  ]        顯示 8 件商品    │  new search box, legacy input look
│                                                                      │
│ ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐        │
│ │   🎧 tile  │ │   ⌚ tile  │ │   🔋 tile  │ │   🖱️ tile  │        │  grey #eee tile, 200px tall
│ │ 音訊        │ │ 穿戴        │ │ 電源        │ │ 周邊        │        │
│ │ 無線藍牙耳機 │ │ 智慧手錶    │ │ 便攜式充電器 │ │ 無線滑鼠    │        │  title 18 bold
│ │ NT$ 2,999  │ │ NT$ 8,999  │ │ NT$ 1,299  │ │ NT$ 899    │        │  price 20 bold coral
│ │ [加入購物車] │ │ [加入購物車] │ │ [加入購物車] │ │ [加入購物車] │        │  green full-width button
│ └────────────┘ └────────────┘ └────────────┘ └────────────┘        │
│ ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐        │
│ │ ⌨️ 機械鍵盤 │ │ 📷 網路攝影機│ │ 💾 USB隨身碟│ │ 🔊 桌面擴音器│        │
│ └────────────┘ └────────────┘ └────────────┘ └────────────┘        │
│                  ● 已加入購物車：「無線藍牙耳機」  (toast)            │
└──────────────────────────────────────────────────────────────────────┘
Grid: 4 columns desktop, 2 columns ≤ 768px, 1 column ≤ 360px (legacy 4 → 2 rule, plus fluid fallback).
```

### Mobile — Storefront (≤ 768px, legacy 2-column rule)

```
┌──────────────────────────────┐
│ 精品商店        [ 🛒 購物車 ③ ]│  flex header (no float), badge in flow
├──────────────────────────────┤
│ [ 🔍 搜尋商品名稱或分類…    ] │
│ 顯示 8 件商品                 │
│ ┌──────────┐ ┌──────────┐    │
│ │  🎧 tile │ │  ⌚ tile  │    │
│ │ 音訊  …   │ │ 穿戴  …   │    │
│ │ [加入購物車]│ │ [加入購物車]│    │
│ └──────────┘ └──────────┘    │
│ ┌──────────┐ ┌──────────┐    │
│ │  🔋 tile │ │  🖱️ tile  │    │
│ └──────────┘ └──────────┘    │
│ ● 已加入購物車：「智慧手錶」     │
└──────────────────────────────┘
```

### Cart drawer (legacy slide-in from right, width `min(400px, 100vw)`)

```
                              ┌────────────────────────────┐
                              │ 購物車                   × │  header with bottom border
                              ├────────────────────────────┤
                              │ [🎧] 無線藍牙耳機      移除 │  new text button 「移除」
                              │      NT$ 2,999 / 件        │
                              │      [−] [ 2 ] [+] NT$5,998│  new numeric input for multiples
                              ├────────────────────────────┤
                              │ [⌚] 智慧手錶          移除 │
                              │      NT$ 8,999 / 件        │
                              │      [−] [ 1 ] [+] NT$8,999│
                              ├────────────────────────────┤
                              │ [🖱️] 無線滑鼠          移除 │
                              │      NT$ 899 / 件          │
                              │      [−] [ 4 ] [+] NT$3,596│
                              │                            │
                              │ ────────────────────────── │
                              │ 總計（共 7 件）              │  new total quantity line
                              │ NT$ 18,593                 │  legacy 總計: NT$ x styling
                              │ [          結帳          ] │  coral button
                              └────────────────────────────┘
Empty state (legacy copy): centered 「購物車是空的」; 結帳 button disabled.
Backdrop: dark scrim closes the drawer on click; Escape closes it.
```

### Confirm dialogs (centered modal, legacy palette)

```
┌──────────────────────────────────────────┐
│ 確認結帳                                  │
│ 購物車共 7 件商品，總計 NT$ 18,593。        │
│ 送出後將完成模擬訂單，購物車會清空。         │
│                                          │
│              [ 取消 ]  [ 確認結帳 ]        │
└──────────────────────────────────────────┘

Remove variant: title 「移除商品」,
body 「確定要從購物車移除「無線藍牙耳機」嗎？」, confirm 「確認移除」 (coral).
Cancel is a neutral outline button.

Checkout states in the same dialog:
- pending: confirm button disabled, label 「處理中…」, cancel disabled
- error:   status line 「結帳失敗：<reason>」 in red, actions 取消 / 重試
- success: title 「結帳成功！」，body 「感謝您的購買，訂單已成立。」，action 完成
```

## Design-system notes

The token set is derived from the legacy `<style>` block. Legacy values are
kept exactly where they already pass WCAG AA; the two accent hues are darkened
minimally where white text or normal-size text sits on them (same hue family,
visually consistent with the legacy page). Implemented as CSS custom properties
in `src/styles/tokens.css`.

| Token | Value | Legacy origin | Use |
| ----- | ----- | ------------- | --- |
| `--color-ink` | `#333333` | `.header`, `.product-price` text base | Headings, body, toast surface |
| `--color-ink-soft` | `#595959` | `#999` hints/icons, darkened for AA (7.0:1 on white) | Secondary text, categories, helper copy |
| `--color-bg` | `#F5F5F5` | `body` background | Page background |
| `--color-surface` | `#FFFFFF` | `.container`, `.product-card`, `.cart-drawer` | Cards, dialog, drawer, inputs |
| `--color-border` | `#DDDDDD` | `.product-card`, `.cart-total` borders | Decorative card borders, dividers |
| `--color-border-strong` | `#8A8A8A` | new (stage 8 a11y) | Functional control boundaries: search field, cancel button, stepper (≥3:1 on white and `#F5F5F5`) |
| `--color-divider` | `#EEEEEE` | `.cart-item` border | Row dividers |
| `--color-tile` | `#EEEEEE` | `.product-image`, `.cart-item-image` | Product image tiles, stepper buttons |
| `--color-accent` | `#FF6B6B` | `.cart-icon`, `.checkout-btn`, `.product-price` | Decorative accents only (no text on top) |
| `--color-primary` | `#C92A2A` | darkened `#ff6b6b` for AA (5.46:1 with white) | Prices, cart/checkout buttons, danger confirm |
| `--color-primary-hover` | `#A82020` | darker shade | Primary hover/active |
| `--color-success` | `#2E7D32` | darkened `#4CAF50` for AA (5.13:1 with white) | Add-to-cart buttons |
| `--color-success-hover` | `#256628` | darker shade | Success hover/active |
| `--color-focus` | `#2563EB` | new | 3px focus-visible outline (offset 2px) on light surfaces |
| `--color-focus-on-dark` | `#8AB4FF` | new (stage 8 a11y) | Focus ring on dark `#333333` surfaces (header cart trigger, toast dismiss); 6.0:1 on `#333333` |
| `--color-scrim` | `rgb(16 24 40 / 0.55)` | new | Dialog `::backdrop` |
| `--radius-sm/md/lg/pill` | `6px / 10px / 12px / 999px` | legacy 4–8px feel | Steppers & buttons / buttons & inputs / cards & dialogs / badges |
| `--space-1..8` | `4, 8, 12, 16, 20, 24, 32, 40px` | legacy 10/15/20/30 spacing | Spacing scale |
| `--shadow-card`, `--shadow-card-hover`, `--shadow-pop` | subtle elevation | legacy `0 2px 4px rgba(0,0,0,.1)` | Cards, card hover, drawer/dialog/toast |
| Type scale | 13, 14, 15, 16, 18, 20, 22, 26px | legacy Arial 12–24 → system CJK stack | Body 16, card title 18, price 20, section title 22, brand 26 |

Component inventory (one React component each):

- `App` — composition root, owns `useProducts`, drawer/confirm state, toast emission.
- `Header` — brand + cart trigger with total-quantity badge (`aria-label` includes total quantity, `aria-expanded`/`aria-controls` for the drawer).
- `SearchBar` — labelled search input, clear button, result-count status.
- `ProductGrid` / `ProductCard` — responsive grid, loading skeleton, empty-search state, error state with retry, add-to-cart button.
- `CartDrawer` — native `<dialog>` slide-over with cart lines, empty state, totals, checkout button.
- `QuantityStepper` — `−` / numeric input / `+`, clamps 1–99.
- `ConfirmDialog` — reusable native `<dialog>` with title, description, pending, error, success slots.
- `ToastRegion` — stacked notifications in an `aria-live` region, dismiss button, 3 s auto-dismiss deferred while a dismiss button holds focus; portaled into the topmost open `<dialog>` so toasts raised while the cart drawer is open render above it and remain interactive.

## Accessibility requirements (verified in stage 8)

1. **Semantics:** one `h1` (品牌); `main` landmark; loaded product list has a visually hidden `h2` 「商品列表」 above the `ul`/`li` product headings (`h3`); `header` for top bar; dialogs use `<dialog>` with `aria-labelledby`/`aria-describedby`; the cart drawer `<dialog>` itself carries `id="cart-drawer"` so the trigger's `aria-controls` resolves to the dialog; drawer header/footer are plain `div`s so no duplicate `banner`/`contentinfo` landmarks appear.
2. **Names:** search input has a programmatic label (visually hidden 「搜尋商品」); clear button labelled 「清除搜尋」; cart trigger accessible name includes total quantity; each quantity input labelled with the product name; add-to-cart buttons keep visible text 「加入購物車」 with accessible name `將「<name>」加入購物車`; toast dismiss buttons use `關閉通知：<toast message>`; icon-only dialog/drawer close buttons have `aria-label`.
3. **Keyboard:** all controls are native `button`/`input`; tab order follows DOM order; native `<dialog>.showModal()` traps focus, closes on Escape, and restores focus to the invoking control; the legacy clickable `div` cart icon becomes a real `<button>`.
4. **Status messages:** toasts live in `role="status" aria-live="polite" aria-atomic="false"`; result count updates in a polite live region only once the catalog is loaded; dialog description is a polite live region so confirm → success text changes are announced; errors use `role="alert"`; dialog pending/error/success states are visible text, not color-only.
5. **Focus:** visible `:focus-visible` outline (3px, offset 2px) never removed: `#2563EB` on light surfaces and `#8AB4FF` on dark `#333333` surfaces (header cart trigger, toast dismiss); stepper controls use an inset 3px ring so the rounded container does not clip it; on add-to-cart, focus stays on the button; remove confirm cancel returns focus to the line's remove button, and confirming a removal moves focus to the drawer's close button (the removed line's button is gone); opening the cart moves focus into the drawer and closing returns it to the cart trigger; during checkout pending, focus moves to the dialog heading, then to `完成` on success or `重試` on error.
6. **Contrast (WCAG AA):** body text `#333333` on `#FFFFFF` (12.6:1); secondary `#595959` on `#FFFFFF` (7.0:1) and `#F5F5F5` (6.4:1); white on `#C92A2A` (5.46:1) and `#2E7D32` (5.13:1); focus ring `#2563EB` on `#FFFFFF` (5.17:1) and `#F5F5F5` (4.74:1); focus ring `#8AB4FF` on `#333333` (6.0:1); control boundary `#8A8A8A` on `#FFFFFF` (3.45:1) and `#F5F5F5` (3.16:1). Verified with computed ratios in the accessibility review and `src/styles/base.test.ts`.
7. **Forms & validation:** quantity input `inputMode="numeric"` with `aria-label`; invalid text reverts to the last valid quantity on blur; `+`/`−` are labelled buttons.
8. **Motion:** slide-in/pop animations are disabled under `@media (prefers-reduced-motion: reduce)`.
9. **Language:** `<html lang="zh-Hant">` (Traditional Chinese), matching the page copy.
10. **Reflow:** no horizontal scrolling at 320px width (minimum supported width 320px; single column at ≤ 360px); drawer width `min(400px, 100vw)`; header wraps without floats.

## Open questions

- None. Design is derived from `legacy/index.html`; no separate design tool file is maintained.
