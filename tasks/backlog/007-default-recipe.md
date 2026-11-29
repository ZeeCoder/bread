---
title: Let the user set their default recipe
area: data
priority: normal
---

The app always opens with `src/recipe/default-recipe.ts`. Let the user save the current recipe as
the one the app opens with (in `localStorage`, like the language).

## Done when

- After saving, a reload opens the user's recipe, and the original can be restored
