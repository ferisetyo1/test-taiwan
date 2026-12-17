# ADR 0001: Vite + React + TypeScript SPA instead of Next.js

**Status:** Accepted (2026-12-17)
**Deciders:** lifecycle run (automatic mode; owner may supersede)

## Context

`legacy/index.html` is a single client-rendered page: product grid, search,
cart drawer, confirm dialogs, toasts, and a simulated checkout. There is no
router, no server data source, no authentication, and no SEO-sensitive content.
The evaluation requires a framework such as React or Vue, modern hooks, state
management, and organized styling.

## Decision

Build the storefront as a client-only **React 19 + TypeScript** single-page app
with **Vite** as the build/dev tool. Use React hooks and function components;
no Next.js App Router, no SSR, no routing library.

## Consequences

- Small dependency surface (`react`, `react-dom`, `zustand` at runtime) and
  fast test/build cycles with Vitest.
- No server-side capabilities: if a real backend, SEO product pages, or
  server-side checkout validation is added later, this decision is revisited
  (a move to Next.js App Router is mechanical for the present component tree).
- The legacy HTML page stays under `legacy/index.html` as reference only.
