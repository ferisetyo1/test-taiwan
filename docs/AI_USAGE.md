# AI usage record — shopping-cart rebuild

This document records how AI agents were used across the nine-stage lifecycle so
the work and its verification are auditable. The human owner set the goal
(rebuild `legacy/index.html`, keep the legacy UI, run all nine lifecycle stages,
push publicly) and made design decisions; the AI coding agent executed the
stages and orchestrated read-only review subagents.

## Workflow at a glance

| Stage | AI contribution | Human decision / artifact |
| ----- | --------------- | ------------------------- |
| 1 Brainstorming | Explored the legacy page and problem space with the `brainstorming` workflow; enumerated the 16 legacy issues and five required features. | Drafted `.scratch/shopping-cart/discovery.md`. |
| 2 Spec | Wrote user stories US-1..US-23, edge cases, testing decisions, and literal zh-TW contracts. | Drafted `.scratch/shopping-cart/spec.md`. |
| 3 Design | Authored a legacy-UI design doc (wireframes, tokens, states, a11y requirements). Initially produced a FigCraft file; the owner decided **「abaikan pembuatan ui figcraft gunakan ui legacy」**, so the design doc was rewritten to make `legacy/index.html` the design source and the FigCraft export was removed. | `.scratch/shopping-cart/design.md`; no separate design tool file. |
| 4 Architecture | Chose React 19 + TS + Vite + Zustand 5 + CSS Modules + native `<dialog>`; wrote module boundaries, data flows and three ADRs (`0001` Vite/React SPA, `0002` Zustand store boundary, `0003` native dialog + CSS Modules). | `.scratch/shopping-cart/architecture.md`, `docs/adr/0001..0003`. |
| 5 Tickets | Split work into tickets 01–07 with concrete acceptance criteria, blocked-by order, and a dialog test contract. | `.scratch/shopping-cart/issues/01..07*.md`. |
| 6 Quality gate (pre-code) | Two read-only review subagents (`spec-completeness-audit`, `architecture-and-risk-audit`) audited the artifacts before any implementation. Findings SPEC-01..08 and ARCH-01..08 were remediated in the artifacts (canonical copy, single quantity decision table, explicit 4/2/1 breakpoints, abort-only service contract, single-flight checkout, timer cleanup contract, reduced-motion test). | `docs/quality-audit/*`. Gate closed before code. |
| 7 Implementation | Implemented services, Zustand stores, hooks, ten components, CSS Modules/tokens, and the test suite (grew from 40 to 49 tests across 8 files after review fixes). Tests were driven by the documented contracts (fake timers for simulated latency, module spy for catalog failure, `navigator.onLine` stub for offline checkout, `userEvent` keystroke tests for the quantity stepper). | Commits `b6e7966` (implementation) and `644c806` (stage-8 fixes). |
| 8 Verification | Five read-only stage-8 subagents: UI review (UI-01..06), accessibility review (A11Y-01..08), two independent code reviews (Standards + Spec), and a final quality audit (FQA-01..06). The agent also ran a real Chromium manual browser checklist against the production build at 320/360/768/1280 px (+1905 px desktop), fixed every confirmed finding, re-ran typecheck/tests/build, and re-checked fixes in Chromium. | `.scratch/shopping-cart/reviews/{ui-review,accessibility-review,code-review}.md`; `docs/quality-audit/QUALITY_AUDIT.md`. |
| 9 Release | Wrote README, CHANGELOG, release notes and this AI usage record; pushed stage-8/9 commits to public GitHub (`origin/main`) and tagged the release commit `v0.1.0`. | `README.md`, `CHANGELOG.md`, `docs/releases/v0.1.0.md`. |

## Representative prompts used

- Owner: *"buat subagen lagi dan lanjukan implementasi code"* — continue
  implementation and use more subagents (led to parallel read-only stage-8
  reviews plus the agent writing code/tests in the main session).
- Owner: *"aba ignore pembuatan ui figcraft gunakan ui legacy"* — the legacy
  page became the design of record; design doc and plan updated accordingly.
- Review subagent prompts required: read-only behaviour, specific artifact
  inputs, fixed review baseline commit, finding schema (id, severity, category,
  classification, description, files:line, evidence, reproduction, expected,
  actual, remediation, verification), max findings, and an explicit coverage
  limits section.

## How AI output was verified (not trusted blindly)

- **Artifacts before code:** stage 6 audits caught High/Medium contract
  contradictions (e.g. `auto-fill` grid vs explicit breakpoints, conflicting
  quantity normalization rules, missing toast copy, unspecified failure flag).
  All were fixed in spec/design/architecture/tickets before implementation.
- **Tests as executable contracts:** 49 tests across 8 files — `products`,
  `checkout`, `cartStore`, `notificationStore`, `useProducts`,
  `QuantityStepper`, CSS/token contracts, and `<App />`. CSS tests parse the
  colour tokens from `tokens.css`, compute WCAG contrast ratios from them, and
  scan for raw colours outside `tokens.css`. Timer-leak, single-flight,
  per-caller abort, and focus-retention invariants are asserted.
- **Independent reviews:** UI, accessibility, two code reviews and a final
  quality audit ran as read-only subagents. Their findings were dispositioned in
  `.scratch/shopping-cart/reviews/` and `docs/quality-audit/`. Examples of real
  defects caught and fixed:
  - removal toast painted below the modal cart drawer/backdrop via `z-index`
    and was inert/invisible at ≤400px (Medium) → `ToastRegion` portals into the
    topmost open `<dialog>`; checked by hit-testing at 360/768/1280 px;
  - typing leading zeros or `100` in the quantity input produced wrong values
    (`00` → `10`, `05` → `15`) because clamped store values rewrote the draft
    (Medium) → raw draft preserved while focused;
  - focus ring `#2563EB` on dark `#333333` measured 2.44:1 (High) → new
    `#8AB4FF` token (≈6:1);
  - `#DDDDDD` control boundaries measured 1.25–1.36:1 (Low) → `#8A8A8A`;
  - focus lost to `<body>` after clearing search and after confirming a removal
    (Medium) → refs/effects added and asserted;
  - clear-search showed stale filtered/empty results for 250 ms (Low) → empty
    query applies immediately while typing stays debounced;
  - shared checkout ignored a second caller's `AbortSignal` (Low) → per-caller
    abort race;
  - auto-dismissed toast removed its focused dismiss button and dropped focus
    to `<body>` (Low) → expiry deferred while focus is inside the toast;
  - `顯示 0 件商品` shown during loading/error (Medium) → count hidden until
    loaded;
  - search input and clipped stepper focus rings (Medium) → fixed CSS;
  - raw colour literals and missing loading skeleton (Low) → fixed;
  - final audit FQA-01..06: missing code-review artifact, stale final-audit
    placeholders, premature tag/push claim, broken doc reference, hard-coded
    contrast literals, and inaccurate clear-search wording → all corrected.
- **Real browser verification:** a Chromium browser session (browse extension)
  against `vite preview` exercised the production build: grid columns and
  overflow at 1905/768/360/320 px, dialog focus containment/return, Escape and
  backdrop, pending lock, checkout success/focus/toast, search debounce and
  immediate clear, computed focus-ring colours, reduced-motion computed
  durations, and (after the toast fix) toast hit-testing/focus retention above
  the open drawer at 360/768/1280 px. Results are recorded in
  `.scratch/shopping-cart/reviews/accessibility-review.md` and `ui-review.md`.
- **Honest limits:** Firefox and screen-reader runs were not available in the
  environment and are recorded as not executed rather than claimed as passing.
- **Commit hygiene:** lifecycle docs, implementation, and stage-8 fix commits
  are separated so the human owner can review diffs per stage. A subagent was
  used only for read-only review; code edits stayed in the main session, where
  each change was re-verified with `npm run typecheck`, `npm test`, and
  `npm run build`.

## Reproducing the checks

```bash
npm ci
npm run typecheck
npm test
npm run build
npm run preview   # manual browser checks
```
