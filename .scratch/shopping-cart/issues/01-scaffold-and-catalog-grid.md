# 01: Scaffold the React app and render the legacy catalog with loading and error states

**What to build:** A runnable Vite + React + TypeScript storefront that keeps the legacy look (dark header with brand and cart trigger, search toolbar placeholder, responsive product grid, legacy-styled product cards) and loads the eight legacy products through a simulated catalog service. While loading, the grid shows a loading state; if loading fails, an error message with a retry button appears and retrying loads the catalog.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] The app starts and shows a loading indicator, then eight products with the legacy names and TWD prices.
- [ ] The grid is responsive: four columns on desktop, two columns at ≤ 768px, one column at ≤ 360px, with no horizontal scrolling.
- [ ] Filtering products by a trimmed, case-insensitive query matches name or category and ignores surrounding whitespace.
- [ ] A failed catalog load shows an error state with a retry button, and retrying loads the catalog successfully.
- [ ] Aborting an in-flight catalog load rejects with an abort error and leaves no pending state update.
- [ ] The page uses `lang="zh-Hant"`, one `h1`, a `main` landmark, and a list for the product grid.
- [ ] `npm run typecheck`, `npm test`, and `npm run build` pass.
