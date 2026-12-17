# Quality Checklist — shopping-cart

## Stage 6 (pre-implementation)

- [x] Discovery brief, spec (US-1..23), legacy-UI design doc, architecture, 3 ADRs exist and are dated 2026-12-17
- [x] Tickets 01–07 published with acceptance criteria and blocked-by order
- [x] Read-only spec-completeness review run (SPEC-01..08)
- [x] Read-only architecture/risk review run (ARCH-01..08)
- [x] All High/Medium findings remediated in artifacts (`REMEDIATION_PLAN.md`)
- [x] No implementation code written before stage 6 gate closed

## Stage 8 (final) — verified 2026-12-17

- [x] `npm run typecheck` passes — `tsc --noEmit` clean on the release commit
- [x] `npm test` passes (all seams, no real sleeps) — 8 files, 49 tests passed (Vitest 5.1.2); fake timers + no real sleeps
- [x] `npm run build` passes — `tsc --noEmit && vite build`, 45 modules, clean production bundle in `dist/`
- [x] Five required features verified end-to-end through `<App />` tests — confirm dialogs, notifications, total-quantity badge, debounced search + immediate clear, quantity multiples/draft rules (`src/App.test.tsx`, plus service/store/component suites)
- [x] Legacy issues 問題1–16 traced to code/tests — mapping in `README.md`, `CHANGELOG.md`, `.scratch/shopping-cart/architecture.md`; contracts asserted in `src/styles/base.test.ts`, `src/services/*.test.ts`, `src/store/*.test.ts`, `src/App.test.tsx`
- [x] Code review (Standards + Spec) recorded with no open Critical/High — `.scratch/shopping-cart/reviews/code-review.md` (two read-only reviewers; all findings incl. 1 Medium toast top-layer defect fixed; second review also found clear-search lag, checkout per-caller abort, toast focus loss — fixed)
- [x] UI review recorded with no open Critical/High — `.scratch/shopping-cart/reviews/ui-review.md` (UI-01..06 fixed)
- [x] Accessibility review recorded; manual browser checklist documented (Chromium 320/360/768/1280/1905 px passed; Firefox and screen reader not available and recorded as not executed) — `.scratch/shopping-cart/reviews/accessibility-review.md` (A11Y-01..08 fixed + toast follow-up)
- [x] Final quality audit verdict recorded — `docs/quality-audit/QUALITY_AUDIT.md` Stage 8 PASS (with recorded notes); FQA-01..06 fixed
- [x] Tickets 01–07 marked `Status: done` with verified acceptance boxes checked
- [x] Release docs current: `README.md`, `CHANGELOG.md`, `docs/releases/v0.1.0.md`, `docs/AI_USAGE.md`; `origin/main` pushed and `v0.1.0` tag published
