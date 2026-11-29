---
title: Rework the recipe code carried over from the 2020 app
area: calculator
priority: normal
---

The migration replaced the tooling and the styling, but moved the recipe model, the reducer and the
maths over almost line for line from 2020. The user asked what is "left in terms of the new
architecture to address or replace from the old version"; this is the main part. Cleanup is task 019.

## Context

Found 2026-11-29, comparing with commit `00b55a6`:

- Every `Ingredient` carries `flourWeight`, `waterWeight` and `saltWeight` plus a `type`, though
  only the starter uses two of them. A discriminated union, or `type` and one weight with flour and
  water derived, says what can exist. `getIngredientWeight`'s `|| 0` fallbacks are dead
- The half-and-half starter split is written twice: `handleChange` in `Calculator.tsx` and
  `multiplyIngredient` in `recipeReducer.ts`. The component picks the field per type and
  `updateIngredient` accepts any partial ingredient; a "set this ingredient's weight" action would
  keep the rules in one place
- Left from a multiple-recipe plan that was never built: `Recipe.version` (never read),
  `key={DefaultRecipe.id}` and its comment (there is one recipe), and `order`, which repeats the
  array order. Tasks 008 and 010 may want an id and a version later, in whatever shape they need.
  An added flour's `key` is made from its `order` (task 019), so dropping `order` needs another key
- A flour added with + goes after water, because it gets the last `order` plus one, so its running
  scale weight counts it after the water. The 2020 app did the same; ask the user whether it should
  join the other flours instead
- Totals, hydration, percentages and scale weights are computed inside `Calculator.tsx`. In a plain
  module they can have unit tests; today only the browser tests cover the maths, and there is no
  unit test runner
- `DefaultRecipe.ts` holds the types as well as the recipe; `App/` and `Lang/` are folders around
  one file each; file names mix `PascalCase` and `kebab-case`
- Language and translation key types are task 018
- Do this before 004 (generic ingredients), 005 (starter hydration) and 021 (number editor), which
  build on this code. 017 (rounding) fits in the same change

## Done when

- One place defines what an ingredient is and how its weight splits into flour, water and salt
- The recipe maths is outside the components, with unit tests that `pnpm check` or CI runs
- Nothing is left for features that don't exist
- The default recipe's numbers are unchanged, and `pnpm check` and the Playwright suite pass

## Progress

2026-11-29 (`0c3e1c0`): the rework is on `master` and everything in "Done when" holds. The recipe
is in `src/recipe/` (model and maths, reducer, default recipe, unit tests), the components in
`src/calculator/`; the default recipe's screenshots didn't change.

Left: the user's answer on where a flour added with + goes. It still goes after water, as before.
If it joins the others, insert it after the last flour (before salt and water when there is none),
and update `src/recipe/reducer.test.ts`, the `e2e/` tests that take the last row or input for the
new flour (`calculator.spec.ts`, `screenshots.spec.ts`) and the note in `AGENTS.md` if it changes.
Record the answer in `docs/decisions/`.
