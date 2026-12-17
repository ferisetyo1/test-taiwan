# 01: Scaffold the React app and render the legacy catalog with loading and error states

**What to build:** A runnable Vite + React + TypeScript storefront that keeps the legacy look (dark header with brand and cart trigger, search toolbar placeholder, responsive product grid, legacy-styled product cards) and loads the eight legacy products through a simulated catalog service. While loading, the grid shows a loading state; if loading fails, an error message with a retry button appears and retrying loads the catalog. The pure `filterProducts` and `formatPrice` helpers are added here for later use.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] The app starts and shows a loading indicator, then eight products with the legacy names and TWD prices (nt$ formatted via `Intl.NumberFormat("zh-TW")`).
- [ ] The grid is responsive with explicit columns: four columns on desktop, two columns at ≤ 768px, one column at ≤ 360px, with no horizontal scrolling at 320px.
- [ ] `filterProducts(products, query)` (pure seam) trims and lowercases the query, matches name or category, and returns all products for an empty query.
- [ ] A failed catalog load (module mock of `fetchProducts` rejecting once, then resolving) shows `載入商品失敗，請稍後再試。` and a `重試` button; retrying loads the catalog successfully.
- [ ] Aborting an in-flight catalog load rejects with an `AbortError` at the service seam, and `useProducts` ignores aborts (no pending state update after unmount).
- [ ] The page uses `lang="zh-Hant"`, one `h1`, a `main` landmark, and a list for the product grid.
- [ ] `styles/base.css` contains a `@media (prefers-reduced-motion: reduce)` rule that disables transitions/animations, and a static test asserts the rule exists.
- [ ] `npm run typecheck`, `npm test`, and `npm run build` pass.
