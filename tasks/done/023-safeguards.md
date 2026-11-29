---
title: Add CI and tighten the checks
area: tooling
priority: low
---

Safeguards the new setup lacks. The user chose all three (decision 019).

## Context

Found 2026-11-29, split out of task 019:

- No CI. Pushing `master` deploys production after only `tsc` and the Vite build; the Playwright
  suite runs only when someone runs it
- `tsconfig.json` gives `src/` the Node types too, so browser code using `process` type-checks
- oxlint warnings (the `suspicious` category) exit 0, so `pnpm check` and the hook let them through

## Done when

- All three safeguards are in place (decision 019) and shown to work

## Outcome

Done 2026-11-29, all three on `master` (decision 019):

- **Lint:** `pnpm lint` runs `oxlint --deny-warnings`, so a warning fails `pnpm check` and the
  commit hook (tried: a staged file with a warning could not be committed)
- **Node types:** `tsconfig.app.json` (`src/`) has no Node types; `tsconfig.node.json` (tests and
  tool configs) has them; `src/no-node-types.ts` fails the check if they reach the app another way,
  as a test runner imported under `src/` would (tried: `process` in `src/`, and a leaked types
  reference, both fail)
- **CI:** `.github/workflows/ci.yml` ran `pnpm check` and the Playwright suite green on the pushes
  after it landed. A red run wasn't staged. How to read runs: CI in
  [`tools/README.md`](../../tools/README.md)

Not covered: CI only reports. Vercel deploys production from the same push without waiting for it.
Vercel's Deployment Checks can hold a production deploy until a GitHub check passes; it is a project
setting, not changed here.
