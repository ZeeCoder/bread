---
title: Make ingredients generic
area: calculator
priority: normal
---

Ingredients are fixed kinds (starter, flour, salt, water) with fixed weights per kind. Rework the
`Ingredient` type and `splitWeight` (`src/recipe/recipe.ts`) so any ingredient can count towards
flour, water or neither, for things like egg, milk or potato. Find out how each counts towards
hydration.

## Done when

- An ingredient's contribution to flour and water is part of its data, and the totals and hydration
  use it
