---
title: Drag the water to set the hydration
area: ui
priority: normal
---

The user's idea: "make the water draggable, to adjust hydration by adjusting the amount of water".

## Context

- Read as: the blue water part of the hydration bar, in the summary at the bottom of
  `src/calculator/calculator.tsx`, can be dragged. Dragging changes the water ingredient's weight
  (the `setWeight` action, `src/recipe/reducer.ts`), and the hydration, totals and the water row
  follow. Flour, starter and salt stay as they are
- The starter brings water too (`splitWeight`, `src/recipe/recipe.ts`), so with the water at 0 g
  the hydration is still above 0 (13% in the default recipe): dragging stops there
- Weights set by dragging are whole grams
- The bar's width is the hydration in percent, capped at the full width, so it can't be dragged past
  100%. Its range needs a pick
- The bar is 32 px tall, under the 44 px tap target of decision 008, and sits at the bottom of a
  phone screen: a sideways drag mustn't scroll the page or trigger the system's gestures. Without
  flour there is no bar
- It has to work without touch too (mouse, keyboard, screen reader). Any new text goes into
  `src/translations.ts` in both languages
- Related: 021 (slider editor for every number) shares the dragging and may show the hydration
  live; 005 (starter hydration) changes the water the starter brings

## Done when

- Dragging the water on a phone or with a mouse changes the water weight, and the hydration follows
- `pnpm check` and the Playwright suite pass, with a test for dragging, and a recording sent
