---
title: Make every number very easy to edit on a phone
area: ui
priority: normal
---

The user asked: "update all number inputs to be very easy to edit on mobile. Show something easy,
like a modal with a slider preserving momentum whenever a number is being edited, while allowing
precise inputs via keyboard as well."

## Context

- The only number inputs today are the ingredient weights: `src/calculator/ingredient-row.tsx`, a
  text field with a numeric keypad that selects its content on focus. `parseWeight`
  (`src/recipe/recipe.ts`) refuses anything but digits (decision 021) and `src/recipe/reducer.ts`
  changes the recipe
- The shape asked for: editing a number opens something like a modal, with a slider that keeps
  moving after a flick (momentum), and a way to type the exact value on the keyboard. The modal is
  an example ("like"), so show a prototype and let the user pick; the picks become decisions
- To settle with the prototype: the slider's range and step (salt is around 15 g, flour several
  hundred, and multiplying has no upper limit), and whether the editor shows the hydration and the
  baker's percentage changing live
- Weights stay whole grams, and the starter stays half flour, half water (`splitWeight`)
- Keep the phone rules of decision 008 (44 px targets, 320 px wide). `e2e/mobile.spec.ts` checks
  that the hydration summary stays visible while editing, and the phone keyboard takes half the
  screen
- The slider has to work without touch too (keyboard, screen reader). Any new text goes into
  `src/translations.ts` in both languages
- Task 024 made the hydration bar draggable (`src/calculator/hydration-bar.tsx`: relative drag,
  no momentum). `e2e/touch.ts` drives real touch input for testing gestures
- Related: 024, 017 (exact weights, digits only), 020 (mobile-only, so one editor for all screens),
  015 (design revisit)

## Done when

- Editing any number opens the easy editor: a flick changes the value with momentum, and the exact
  value can be typed
- The user has tried it on a phone and picked the design, recorded as a decision
- `pnpm check` and the Playwright suite pass, with tests for sliding and typing, and screenshots or
  a recording sent
