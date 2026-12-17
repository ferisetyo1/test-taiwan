# Discovery: shopping-cart

**Status:** brainstormed 2026-12-17 (automatic run: interview questions answered from the task brief; defaults recorded below)

## Problem

The legacy product page (`legacy/index.html`, 533 lines) is a single file with
inline CSS, inline JavaScript, global variables, and `onclick` attributes. It
shows eight products and a slide-in cart, but the shopping flow is incomplete
and fragile:

- Checkout fires `alert()` with no confirmation and no pending state.
- Removing a cart line happens immediately, with no confirmation.
- Adding to cart gives no feedback at all (`問題10` in the source).
- The header badge only sums quantities — there is no visible line quantity
  editing beyond ±1 buttons that re-render the whole cart through `innerHTML`.
- There is a `searchProducts()` function that no control ever calls, and it
  re-renders the entire grid on every keystroke (`問題9`).
- The layout is a fixed 1200px container with a floated cart icon and a fixed
  4-column grid, so it breaks below tablet width (`問題1`–`問題4`).
- API-like calls (`setTimeout`) have no error, pending, or cancellation paths
  (`問題7`, `問題12`, `問題15`), and listeners are never cleaned up (`問題14`,
  `問題16`).

The task brief asks for a framework-based rebuild that delivers five features
(confirm dialogs for checkout/remove, add-to-cart notifications, total item
quantity badge, product search, and quantity updates by multiples) and scores
code structure (60%), problem solving (30%), and AI usage (10%).

## Users

- **Shopper** (primary): browses products in Traditional Chinese, searches the
  catalog, adds items, adjusts quantities, removes lines, and checks out.
  Today they have no confirmation, no feedback, and a page that breaks on
  phones.
- **Evaluator / reviewer** (secondary): reads the code, tests, and lifecycle
  artifacts to judge structure, correctness, and AI-assisted delivery.

## Solution direction

Rebuild the page as a client-side **React + TypeScript SPA built with Vite**,
using **Zustand** for cart and notification state, **CSS Modules + design
tokens** for styling, and native `<dialog>` for confirm dialogs. Logic sits in
pure, tested seams (cart store, product/checkout services, hooks) and the UI is
covered by Testing Library integration tests. The legacy file is kept under
`legacy/` as reference only.

## Alternatives considered

| Option | Why rejected |
| ------ | ------------ |
| Patch the single `index.html` in place | Fails the evaluation's framework/component/state-management criteria and keeps global mutable state; every fix is a patch on the same coupling that caused the defects. |
| Next.js App Router | No routing, SEO, server data, or deployment target needs; the page is entirely client-interactive. Adds SSR/hydration complexity to a cart simulation. (Vite SPA is the smaller tool.) |
| Vue 3 + Pinia | Equally viable; React was chosen because the evaluation names it first and the surrounding workspace already targets React/Next.js tooling. |
| Plain React state (Context + `useReducer`) with no library | Zero-dependency option, but Zustand gives selector-based subscriptions, a single store definition, and trivial store-level tests — a clearer answer to "use of state management tools". |

## Success measures

1. All five requested features work end-to-end and are covered by automated
   tests (`npm test` green) and a passing typecheck/build.
2. Layout has no horizontal scroll and remains usable at 360px, 768px, and
   1280px widths; every interactive control has a visible focus style.
3. `npm test` includes store tests for total quantity and quantity-by-multiple
   updates, plus UI tests for notification, search, both confirm dialogs, and
   checkout success/error states.
4. Every legacy `問題1`–`問題16` defect is addressed or explicitly recorded as
   out of scope in the architecture doc.
5. Lifecycle artifacts exist for stages 1–9 with real verification evidence.

## Open questions

- None blocking. Choices defaulted in automatic mode: catalog stays local and
  simulated (no backend), currency is TWD, UI copy stays Traditional Chinese,
  cart is session-only (no persistence), and the visual design is the legacy
  page itself (`legacy/index.html`) — no separate design-tool mockup.

## Domain notes

New terms flagged for `GLOSSARY.md`: **Cart line**, **Quantity**, **Total
quantity**, **Notification**, **Confirm dialog**, **Search query**, **Checkout**.
