# 05: Search box with debounced filtering and empty state

**What to build:** A labelled search box above the product grid, styled to match the legacy page. Label `搜尋商品`, placeholder `搜尋商品名稱或分類…`, clear button `清除搜尋`. Typing filters products by name or category (trimmed, case-insensitive) after a 250 ms debounce; a result count shows `顯示 N 件商品`; when nothing matches, show `找不到符合的商品` / `請嘗試其他關鍵字，或清除搜尋條件。` and a `清除搜尋` action. Clearing the search restores the full grid.

**Blocked by:** 01

**Status:** done

- [x] Typing `usb` (any case) shows only `USB隨身碟`; typing a category such as `周邊` shows the matching category products.
- [x] Results do not change before the 250 ms debounce elapses (fake timers), and update after advancing 250 ms.
- [x] The result count reads `顯示 N 件商品` for the filtered count; the empty state shows both literal strings when nothing matches.
- [x] The clear button (and the empty-state `清除搜尋` action) resets the query and restores all eight products.
- [x] The search input has the programmatic label `搜尋商品` and the clear button has the accessible name `清除搜尋`.
- [x] Filtering is derived with `useMemo` (not a Zustand selector) and typing does not cause a `getSnapshot` warning.
- [x] `npm run typecheck`, `npm test`, and `npm run build` pass.
