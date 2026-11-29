---
title: Make the layout work on phones
area: ui
priority: normal
---

On a phone the desktop table layout was squeezed: at 320 px the weight inputs cut off their
numbers, 17 controls were under 44 px, "Wholemeal Flour" wrapped, and the hydration summary was off
screen while editing.

## Done when

- The app is comfortable to use on a 320 px wide phone, and tests keep it that way

## Outcome

2026-11-29 (`4f53f50`): each ingredient takes two lines on phones (`src/Calculator/IngredientRow.tsx`),
one line from 640 px up; every control is at least 44 px; the summary sticks to the bottom of the
screen on phones; safe-area insets and `interactive-widget=resizes-content` in `index.html`
(decision 008). `e2e/mobile.spec.ts` checks tap targets, clipped inputs, wrapped labels, the summary
and overflow at 320 px.
