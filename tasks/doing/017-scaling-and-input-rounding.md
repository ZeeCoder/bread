---
title: Stop scaling and typing from silently changing weights
area: calculator
priority: low
---

Each multiplier rounds the weights the previous one left behind, and there is no way back to them
except reloading (which discards every edit).

## Context

Found 2026-11-29 in headless Chromium (`en-US`), from the default recipe
(starter / flours / salt / water):

- default: 150 / 375 / 75 / 75 / 15 / 360
- ÷2 then ×2: 150 / **376** / **76** / **76** / **16** / 360
- ÷4, ×2, ×2: **148** / **376** / **76** / **76** / **16** / 360

Typing in a weight field (salt): `1.5` becomes `1` (`parseInt` in `cleanInputValue`,
`Calculator.tsx`), and `1,5` becomes `15`. A browser in a Hungarian locale may treat the comma
differently; not tried. The scaling rules are in `recipeReducer.ts`, the same as in the 2020 app.
Keeping unrounded weights and rounding only for display is one option.

## Done when

- Scaling down and back up returns the original weights
- A typed decimal is either rounded predictably or can't be typed

## Progress

2026-11-29 (`44422b5`): scaling down and back up returns the weights. They are stored exactly and
rounded only for display (`summarizeRecipe`); percentages, hydration and the flour and water totals
come from the exact weights, and the scale weight adds up the shown grams. So after a division the
rows can differ from a total by a gram (default ÷4: flour rows with the starter's half come to
151g, the total says 150g). Typing a weight replaces the exact one with the typed number.

Left: typed decimals, which behave as described above. Waiting for the user to choose: they can't be
typed (digits only), or they are accepted and rounded to the nearest gram (likely needs
`type="text" inputMode="decimal"`, so that a comma works). Record the answer in `docs/decisions/`.
