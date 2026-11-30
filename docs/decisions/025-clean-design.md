---
title: The "Clean" design, paper and ink
date: 2026-11-30
area: ui
status: accepted
supersedes: 003
---

Task 015 asked for a fresh look at the app, starting from what it does rather than how it looked.
Three prototypes went on a Vercel preview (the `redesign-prototypes` branch): Clean (paper and
ink), Bold (neo-brutalist cards in loud colours) and Wild (the recipe drawn as layers in a jar).

## Decision

The Clean design:

- Inter, near-black type on a warm off-white, one blue for water and a pale wheat for flour; no
  separate colours for adding and multiplying
- a header with the "Sourdough" wordmark and the language toggle
- the recipe as one hairline list under "Recipe", which also shows the whole dough's weight. Each
  row has a dot for the ingredient type, the name, "25% · 150g on the scale" under it, and the
  weight on the right, big, as the button that opens the weight editor (decision 024)
- baker's percentages show at most one decimal (62.5%, not 62.50%)
- a flour is removed from its weight editor (a trash button), not from the row
- "+ Add Flour" as a quiet text button under the list, and "More or less bread" with ×¼ ×½ ×1.5 ×2
  as one segmented control
- the footer is one line: "Made by Viktor Hubert", E-mail, Twitter
- pinned to the bottom, a white card with the hydration as the one big number, the water and flour
  totals beside it, and a thin slider under it, dragged as before (task 024)

The phone rules of decision 008 still hold.

## Why

The user, after trying all three on a phone: "let's go with clean". It keeps the logic of 003
(Tailwind and shadcn/ui), but not the old layout or colours.
