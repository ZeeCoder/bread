---
title: Add CI and tighten the checks
area: tooling
priority: low
---

Optional safeguards the new setup lacks. Not agreed yet: ask the user which to do.

## Context

Found 2026-11-29, split out of task 019:

- No CI. Pushing `master` deploys production after only `tsc` and the Vite build; the Playwright
  suite runs only when someone runs it
- `tsconfig.json` gives `src/` the Node types too, so browser code using `process` type-checks
- oxlint warnings (the `suspicious` category) exit 0, so `pnpm check` and the hook let them through

## Done when

- Each safeguard is added or turned down by the user
