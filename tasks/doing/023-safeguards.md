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

- All three safeguards are in place (decision 019), and each is shown to catch its mistake
