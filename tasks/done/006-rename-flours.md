---
title: Let the user rename flours
area: calculator
priority: normal
---

Added flours are all called "Flour". Let the user change an ingredient's label.

## Done when

- A flour's label can be edited on the phone and the desktop layout

## Outcome

Every flour, the default ones and added ones, is renamed in its weight editor: the name at the top
of the sheet is a text field (dashed underline) for flours, and stays a plain title for the starter,
salt and water. A blank name shows the flour's translated label again, as the field's placeholder.
A typed name stays as typed when the language changes; the other names are translated.

- `src/recipe/recipe.ts`: an ingredient has an optional `name`, shown instead of `label` unless
  blank; `reducer.ts` has a `rename` action
- `src/calculator/weight-editor.tsx`: the `rename` prop and the name field; the weight field now
  carries its own `aria-label` and `data-testid="editor-weight"` (`editor(page).field` in
  `e2e/weights.ts`), since the sheet can hold two text fields
- `e2e/calculator.spec.ts`: renaming, blanking, Hungarian, and no name field for water;
  `pnpm screenshots` has `04-flour-renamed.png`

The "desktop layout" in "Done when" no longer exists (decision 022). Names aren't stored: like the
rest of the recipe, they're gone on reload (decision 005).
