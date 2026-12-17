# 05: Search box with debounced filtering and empty state

**What to build:** A labelled search box above the product grid, styled to match the legacy page. Typing filters products by name or category (trimmed, case-insensitive) after a short debounce; a clear button resets the query; a result count shows how many products are displayed; when nothing matches, an empty state explains that no products matched and offers a clear-search action. Clearing the search restores the full grid.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] Typing `usb` (any case) shows only `USB隨身碟`; typing a category such as `周邊` shows the matching category products.
- [ ] Filtering waits for the debounce delay before updating results.
- [ ] The result count reflects the filtered count, and the empty state appears when nothing matches.
- [ ] The clear button (or the empty-state clear action) resets the query and restores all eight products.
- [ ] The search input has a programmatic label and the clear button has an accessible name.
- [ ] `npm run typecheck`, `npm test`, and `npm run build` pass.
