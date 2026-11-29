---
title: Clear out what the migration left behind
area: tooling
priority: low
---

Unused code, packages and GitHub items from before the migration.

## Context

Found 2026-11-29:

- `package.json`: nothing imports the `cn` package (`src/lib/utils.ts` uses `clsx` and
  `tailwind-merge`); `tw-animate-css` is imported in `index.css` but the built CSS has no
  animation classes
- `IngredientTypes` in `src/DefaultRecipe.ts` is unused
- GitHub: 22 Dependabot pull requests from 2020 to 2023 are open, against the old Yarn
  dependencies, each with its branch; the repository's homepage is still `sourdough.now.sh`
  (decision 011). No open Dependabot alerts were listed
- Local branches: `vite-migration` is merged; `arch` has one unmerged "wip" commit, so look before
  deleting it
- The default Node on the development machine is 24 (26.13.1 is installed): `pnpm check` and the
  e2e suite ran on 24 without complaint, against decision 010

## Done when

- The unused code and packages are gone, with `pnpm check` and the e2e suite passing
- The old pull requests are closed and the homepage points at `sourdough.vercel.app`
