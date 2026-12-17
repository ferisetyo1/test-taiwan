# Stage 8 accessibility review

- Reviewer: read-only subagent (`general`), WCAG 2.x AA source review + computed sRGB contrast ratios + `npm test`.
- Commit reviewed: `b6e7966`; fixes landed in `644c806`.
- Coverage: `index.html`, `src/App.tsx`, `src/components/*`, `src/styles/*`, `src/test/setup.ts`, `src/App.test.tsx`, `src/styles/base.test.ts`. No screen reader run.

## Findings and disposition

| ID | Severity | Description | Status | Fix / evidence |
| --- | --- | --- | --- | --- |
| A11Y-01 | High | Focus ring `#2563EB` on dark `#333333` header/toast surfaces measured 2.44:1 (<3:1 for focus indicators). | Fixed | New token `--color-focus-on-dark: #8AB4FF` (≈6.0:1 on `#333333`), applied to `.cartButton:focus-visible` and toast `.close:focus-visible`. Browser-verified computed outline `rgb(138, 180, 255)`, 3px. Covered in `base.test.ts`. |
| A11Y-02 | Medium | Search input removed the outline (1px border swap only); stepper buttons' offset outline was clipped by `overflow: hidden`. | Fixed | Removed `outline: none` from `.input` (browser-verified 3px solid `rgb(37, 99, 235)`); stepper buttons/input use `outline-offset: -3px` inset ring inside the rounded container. |
| A11Y-03 | Medium | After confirming a line removal, focus restoration targeted the removed line's button (disconnected), leaving focus on `<body>`. | Fixed | `App` tracks `focusDrawerAfterRemove` and focuses the drawer's `關閉購物車` button via `closeButtonRef`; jsdom test asserts it; browser-verified. |
| A11Y-04 | Medium | On checkout pending the focused button becomes disabled and focus can drop to body; success title change is not announced; no focus on `完成`. | Fixed | `CheckoutConfirm` effect: pending → focus dialog heading (`tabIndex={-1}`), success/error → focus `完成` / `重試`; `ConfirmDialog` description is `aria-live="polite"` so confirm → success text changes announce. Asserted in `App.test.tsx`. |
| A11Y-05 | Low | Control boundaries `#DDDDDD` (search field, cancel button, stepper) were 1.25–1.36:1 (<3:1 non-text contrast). | Fixed | New `--color-border-strong: #8A8A8A` (3.45:1 on white, 3.16:1 on `#F5F5F5`) applied to search field, cancel button, stepper. `#DDDDDD` kept for decorative card borders/dividers. |
| A11Y-06 | Low | `aria-controls="cart-drawer"` pointed at an inner div (dangling when closed); dialog used `<header>`/`<footer>` mapping to duplicate landmarks; `h1` jumped to card `h3`. | Fixed | `Modal` accepts `id`; `<dialog id="cart-drawer">` verified in Chromium. Drawer header/footer are `div`s (no `header`/`footer` inside dialog). Loaded grid has sr-only `h2` `商品列表` → `h3` cards. |
| A11Y-07 | Low | Repeated actions had identical accessible names (8× `加入購物車`, stacked `關閉通知`). | Fixed | Add-to-cart accessible name `將「<name>」加入購物車` (visible text unchanged); toast dismiss `關閉通知：<message>`. Tests and GLOSSARY/design/spec updated. |
| A11Y-08 | Medium | Manual browser checklist not recorded; static contrast test missed several pairs. | Fixed | This document records the checklist. `base.test.ts` now covers text/button, hover, focus-on-dark, and boundary pairs, plus scans CSS modules for raw colour literals. |

## Contrast table (computed, WCAG 2.x relative luminance)

| Foreground | Background | Ratio | Use | Result |
|---|---|---|---|---|
| `#333333` | `#ffffff` | 12.63 | body, card text | Pass AA/AAA |
| `#333333` | `#f5f5f5` | 11.59 | page text | Pass AA/AAA |
| `#333333` | `#eeeeee` | 10.89 | stepper buttons | Pass AA/AAA |
| `#595959` | `#ffffff` | 7.00 | secondary, placeholder | Pass AA/AAA |
| `#595959` | `#f5f5f5` | 6.42 | result count | Pass AA |
| `#ffffff` | `#333333` | 12.63 | header, toast text | Pass AA/AAA |
| `#ff6b6b` | `#333333` | 4.55 | cart hover text/border | Pass AA |
| `#ffffff` | `#c92a2a` | 5.46 | checkout/confirm/retry/badge | Pass AA |
| `#c92a2a` | `#ffffff` | 5.46 | price, remove, dialog error | Pass AA |
| `#ffffff` | `#a82020` | 7.26 | primary hover | Pass AA/AAA |
| `#ffffff` | `#2e7d32` | 5.13 | add-to-cart | Pass AA |
| `#ffffff` | `#256628` | 6.98 | add-to-cart hover | Pass AA/AAA |
| `#2563eb` | `#ffffff` | 5.17 | focus ring on light surfaces | Pass (≥3) |
| `#2563eb` | `#f5f5f5` | 4.74 | focus ring on page bg | Pass (≥3) |
| `#2563eb` | `#eeeeee` | 4.45 | focus ring over tile | Pass (≥3) |
| `#8ab4ff` | `#333333` | 6.00 | focus ring on header/toast | Pass (≥3) — was 2.44:1 |
| `#8a8a8a` | `#ffffff` | 3.45 | search/cancel/stepper boundary | Pass (≥3) — was 1.36:1 |
| `#8a8a8a` | `#f5f5f5` | 3.16 | search field boundary | Pass (≥3) — was 1.25:1 |
| `#dddddd` | `#ffffff` / `#f5f5f5` | 1.36 / 1.25 | decorative card borders only | Not a control boundary; OK |

Disabled controls (`opacity: 0.55`) are exempt under WCAG 1.4.3 (inactive controls) — accepted trade-off.

## Manual browser checklist (Chromium, `vite preview` production build at 320/360/768/1280px)

JSDOM dialog shim limits are documented in `spec.md` (`Dialog test contract`): the shim toggles `open` only and does not prove native focus containment, inertness, hit-testing, or CSS media queries. The following were executed in a real Chromium browser (browse extension) against `http://localhost:4173/`; **Firefox and a screen reader were not available in this environment and remain unexecuted**.

| # | Check | Result |
|---|---|---|
| 1 | `lang="zh-Hant"`, title `精品商店 — 商品展示頁面`, single `h1` `精品商店` | Pass |
| 2 | Headings: `h1` → sr-only `h2 商品列表` → `h3` per product; empty-search `h2 找不到符合的商品` | Pass |
| 3 | Loading: `role="status"` live text `載入商品中…`, 8 aria-hidden skeleton cards, no result count | Pass |
| 4 | Grid/reflow 1905 / 768 / 360 / 320px → 4 / 2 / 1 / 1 columns, no horizontal overflow | Pass |
| 5 | Drawer width 400px inside viewport at 1280px; `<dialog id="cart-drawer">`; no `header`/`footer` landmarks inside dialog; `aria-controls` resolves to the dialog | Pass |
| 6 | Opening drawer with mouse puts focus on `關閉購物車`; Tab cycles through remove/stepper/checkout controls and stays inside the dialog (one Tab reaches browser chrome at native wrap, next returns) | Pass |
| 7 | Real Escape closes the drawer; focus returns to `購物車，共 N 件商品` trigger | Pass |
| 8 | Nested remove confirm: Escape/取消 closes only the confirm, leaves the drawer open and the line intact, returns focus to `移除「<name>」` | Pass |
| 9 | Confirming removal removes the line, keeps drawer open, moves focus to `關閉購物車`, raises info toast, updates badge | Pass |
| 10 | Add-to-cart: focus stays on the add button; region `role="status" aria-live="polite" aria-atomic="false" aria-label="通知"`; dismiss button names include the toast message | Pass |
| 11 | Checkout pending: `處理中…` and `取消` disabled, Escape and backdrop click blocked; success view shows `完成`, then clears cart, closes drawer + dialog, badge `0`, toast `結帳成功！感謝您的購買`, focus returns to cart trigger | Pass |
| 12 | Search: 250 ms debounce (8 cards until 250 ms, then 1 for `usb`); placeholder/label/count copy exact; inline clear returns focus to `#product-search` and empties the input immediately (filtered results/count revert after the 250 ms debounce); empty-state `清除搜尋` returns focus to the input | Pass |
| 13 | Focus rings: Tab to header cart trigger → computed `3px`, `rgb(138, 180, 255)` (`#8AB4FF`) on `#333333`; focused search input → computed `3px solid rgb(37, 99, 235)` | Pass |
| 14 | `prefers-reduced-motion: reduce` emulated → card transition and toast animation computed durations `1e-05s` | Pass |
| 15 | Toast raised with drawer open (stage-8 follow-up): region portaled inside `dialog#cart-drawer`; at 360/768/1280px hit-test at toast centre lands on the toast, not the drawer/scrim; dismiss button receives focus; with focus on its dismiss button the toast survives past 3000 ms; pointer click dismisses it | Pass |
| 16 | Firefox focus trap/Escape/backdrop + screen-reader announcement (NVDA/VoiceOver) | **Not executed** — Firefox and screen reader unavailable; Chromium covers native dialog mechanics, pending live announcements remain verified by source + jsdom only |

Stage-8 follow-up note: the automated tab paused CSS animations at `currentTime: 0`, so final-state toast/dialog geometry was measured with an injected `animation: none` rule; real browsers complete the 0.2 s drawer / 0.18 s toast animations. The dismissal timer is deferred while a toast dismiss button holds focus and rechecks every 3000 ms; clicking dismiss still removes the toast immediately.

## Verdict

All findings resolved (1 High, 4 Medium, 3 Low), plus the stage-8 follow-up toast top-layer/focus-retention fix (REV2-F-01, REV2-S-02 in `code-review.md`). No Critical/High issues remain. Static contrast, focus, and semantics checks pass; Chromium manual browser checks pass; Firefox/screen-reader checks are recorded as not executed with the residual risk noted.
