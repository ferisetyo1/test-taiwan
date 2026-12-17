# Quality Checklist — shopping-cart

## Stage 6 (pre-implementation)

- [x] Discovery brief, spec (US-1..23), legacy-UI design doc, architecture, 3 ADRs exist and are dated 2026-12-17
- [x] Tickets 01–07 published with acceptance criteria and blocked-by order
- [x] Read-only spec-completeness review run (SPEC-01..08)
- [x] Read-only architecture/risk review run (ARCH-01..08)
- [x] All High/Medium findings remediated in artifacts (`REMEDIATION_PLAN.md`)
- [x] No implementation code written before stage 6 gate closed

## Stage 8 (final) — filled after verification

- [ ] `npm run typecheck` passes
- [ ] `npm test` passes (all seams, no real sleeps)
- [ ] `npm run build` passes
- [ ] Five required features verified end-to-end through `<App />` tests
- [ ] Legacy issues 問題1–16 traced to code/tests
- [ ] Code review (Standards + Spec) recorded with no open Critical/High
- [ ] UI review recorded with no open Critical/High
- [ ] Accessibility review recorded; manual browser checklist documented (Chromium/Firefox 320/360/768/1280px)
- [ ] Final quality audit verdict recorded
