---
title: Clear out what the migration left behind
area: tooling
priority: low
---

Unused code, packages, files and GitHub items from before the migration, and small faults it brought
in. The code that was carried over and wants reworking is task 022.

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
- `public/icon-144.png` and `icon-512.png`: only the removed web manifest used them. `index.html`
  links 64 and 192 only (decision 004 keeps icons for the tab and the home screen)
- `.gitignore` still lists Create React App and Yarn paths (`/.pnp`, `.pnp.js`, `/coverage`,
  `.env.*.local`, `yarn-*.log*`)
- `nanoid` is only used for the 5-character key of an added flour; a counter would do
- `CHANGELOG.md` and the `version` in `package.json` stopped at 1.2.0, and the page no longer shows
  a version (task 014). Keeping the changelog is the user's call
- The default Node on the development machine is 24 (26.13.1 is installed): `pnpm check` and the
  e2e suite ran on 24 without complaint, against decision 010

Brought in by the migration (found 2026-11-29):

- The ingredient rows no longer line up as columns. The 2020 app used one table; each row is now its
  own grid (`IngredientRow.tsx`), so the weight column's width differs per row. At 412 px the salt
  input is 278 px wide and the others 271; from 640 px the labels and weights sit ragged
- `e2e/screenshots.spec.ts` records video at 1280×900 for both projects, so the phone
  `walkthrough.webm` is a 412 px phone in the corner of a grey frame

Gaps in the new setup, not leftovers (to decide, not agreed):

- No CI. Pushing `master` deploys production after only `tsc` and the Vite build; the Playwright
  suite runs only when someone runs it
- `tsconfig.json` gives `src/` the Node types too, so browser code using `process` type-checks
- oxlint warnings (the `suspicious` category) exit 0, so `pnpm check` and the hook let them through

## Done when

- The unused code, packages and files are gone, with `pnpm check` and the e2e suite passing
- The ingredient rows line up, and the phone video fills its frame
- Each gap is fixed or turned down by the user
- The old pull requests are closed and the homepage points at `sourdough.vercel.app`
