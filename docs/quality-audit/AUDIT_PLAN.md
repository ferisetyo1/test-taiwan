# Audit Plan — shopping-cart

## Checkpoints

| Checkpoint | When | Mode | Evidence |
| ---------- | ---- | ---- | -------- |
| `spec` | Before implementation | 2 read-only subagent reviewers + orchestrator consolidation | `QUALITY_AUDIT.md`, `REMEDIATION_PLAN.md` |
| `final` | After implementation and fixes | code review (Standards + Spec), UI review, accessibility review, final quality audit | `.scratch/shopping-cart/reviews/*.md`, `QUALITY_AUDIT.md` final section |

## Golden path baseline

- Framework: React 19 + TypeScript, Vite build, Zustand state stores, CSS Modules + tokens.
- Five required features: confirm dialogs (remove, checkout), add-to-cart notifications, total-quantity badge, search box, quantity editing by multiples.
- Legacy issues 問題1–問題16 mapped in `.scratch/shopping-cart/architecture.md`.
- Verification commands: `npm test`, `npm run typecheck`, `npm run build`; production check with `npm run preview` / manual browser checklist (Chromium/Firefox at 320/360/768/1280px).

## Reviewers

- Stage 6: `docs/quality-audit/prompts/spec-completeness-audit.md`, `architecture-and-risk-audit.md` (read-only subagents).
- Stage 8: code review (Standards + Spec), UI review, accessibility review, final quality audit (read-only subagents with project context).

## Scoring / severity

Critical / High findings block stage completion; Medium findings must be fixed or accepted with rationale; Low findings fixed when cheap.
