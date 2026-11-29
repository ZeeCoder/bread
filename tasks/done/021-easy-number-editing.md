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

## Outcome

Tapping a weight opens a bottom sheet with a flickable ruler and a typed field (decision 024):
`src/calculator/weight-editor.tsx`, `ruler.tsx`, `weight-input.tsx` and `use-fling.ts`. The user
tried the prototypes on a phone through Vercel previews and picked the ruler. Swiping the field
itself, and step buttons or a step picker for 5/10/50 g, were tried and dropped.

These picks were made while building, not by the user, so they can be changed:

- A gram is 10 px on the ruler. Pulling the tape left adds, as when pulling a measuring tape
- A drag starts after 6 px sideways. Each pixel counts for `1 + (speed / 1800 px/s)²`, so a slow
  drag moves single grams and a flick hundreds. The glide's speed falls to a third every 325 ms (as
  on iOS) and stops on a whole gram. A finger held still for 100 ms before lifting doesn't glide; a
  finger on a glide catches it
- The range is 0 to 99 999 g, so multiplying has no low ceiling
- The sheet doesn't focus the field when it opens, so the keyboard doesn't cover the ruler; tapping
  the grams brings it up
- An invisible range input on the ruler serves the keyboard and screen readers: arrows ±1 g, Page
  Up/Down ±10 g, Home 0
- The hydration bar keeps its own drag (task 024) and doesn't open the editor

Tested in `e2e/editor.spec.ts` with real touch input (`e2e/touch.ts`), and every other spec edits
weights through the sheet (`e2e/weights.ts`). Headless Chromium sends touch moves about 50 ms
apart, which is why the release speed is measured over 100 ms. iOS Safari, VoiceOver and TalkBack
are unchecked.
