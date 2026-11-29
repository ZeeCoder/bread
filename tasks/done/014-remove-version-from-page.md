---
title: Remove the version number from the page
area: ui
priority: normal
---

The footer shows `v1.2.0` under the contact links. It's `version` from `package.json`, imported in
`src/App/App.tsx`, and nobody bumps it: production is whatever is on `master`, so the number says
nothing about what is deployed.

## Context

- The line is `<div className="mt-2.5 ...">v{version}</div>` in the footer of `src/App/App.tsx`,
  with the `package.json` import above
- Leave `version` in `package.json` (pnpm expects the field); only the page stops showing it
- `version: 1` in `src/DefaultRecipe.ts` is the recipe format's version, not the app's: keep it

## Done when

- No version number on the page, phone or desktop, and no `package.json` import in `src/`
- `pnpm check` and the e2e suite pass

## Outcome

2026-11-29: the version line and the `package.json` import are gone from `src/App/App.tsx`; the
footer ends at the contact links. `version` stays in `package.json`.
