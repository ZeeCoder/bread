---
title: Reorder ingredients by dragging
area: ui
priority: normal
---

Ingredients are weighed in the order of the recipe's array (`src/recipe/recipe.ts`) and can't be
moved. Add drag and drop reordering that works with touch.

## Done when

- Ingredients can be reordered on a phone and with a mouse, and the order is kept for the session

## Outcome

Each row has a grip on its left (`GripVertical`, a 44 px target reaching into the page margin).
Dragging it, by finger or mouse, lifts the row; the rows it passes slide aside, and it lands where
it is let go. Arrow keys on the focused grip move it a place up or down. The order lives in the
recipe (the `move` action in `src/recipe/reducer.ts`), so it lasts until the page is reloaded,
like every other change.

- `src/calculator/use-reorder.ts`: the gesture (pointer capture, rows measured as the drag starts,
  `touch-action: none` on the grip only, so the rest of the row still scrolls)
- An added flour now goes after the last flour, wherever the flours were moved; with none left,
  before the salt and the water as before (decision 020 still reads the same for the default order)
- `e2e/reorder.spec.ts`: touch, mouse, a drop in place, the keyboard, and adding a flour after a
  move; the walkthrough (`pnpm screenshots`) drags the salt up (`05-dragging`, `05-reordered`)

Not done: the page doesn't scroll by itself when a row is dragged to the screen's edge. The recipe
fits on a phone's screen, so it hasn't been needed.
