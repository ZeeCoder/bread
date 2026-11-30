---
title: Revisit the design, UI and UX
area: ui
priority: normal
---

The migration kept the old layout and colours and only made them work on phones (decisions 003,
008). Take a fresh look at how the app looks and how it is to use, mostly on a phone: what a baker
needs to see at a glance while weighing, and what can go.

## Context

- The app is for phones only (decision 022, task 020)
- Start from `pnpm screenshots` (English and Hungarian) and a walk through the
  default recipe on a phone
- Questions worth asking: is the hydration (the number people come for) prominent enough; are the
  per-ingredient numbers (baker's percentage, running scale weight) clear without explanation; is
  scaling the recipe easy to find; do the add and multiply colours (`--add`, `--multiply` in
  `src/index.css`) read as what they do; is the footer worth its space
- Overlaps with 009 (reordering), 006 (renaming flours) and 004 (generic ingredients): a new layout
  should leave room for them
- Propose options with mock-ups or screenshots before building; the user's picks become decisions.
  Any new layout keeps the phone rules of decision 008, or a new decision supersedes them

## Done when

- The user has picked a direction, recorded as a decision
- It is built, with `e2e/mobile.spec.ts` passing and before and after screenshots sent

## Progress

Three prototypes, built on the real recipe logic, on the `redesign-prototypes` branch (commit
`521b6d6`). Try them on a phone: preview
<https://bread-nsubf7i7v-viktor-huberts-projects.vercel.app/?design=clean>, switch with the bar at
the top or `?design=now|clean|bold|wild` (`now` is the current design).

- **Clean**, paper and ink (Inter): a hairline list, one big tabular weight per row with
  "25% · 150 g on the scale" under the name, a segmented ×¼ ×½ ×1.5 ×2, and a white sticky card
  with the hydration large over a thin slider
- **Bold**, neo-brutalist (Bricolage Grotesque): thick-bordered cards coloured by type (starter
  pink, flour yellow, salt mint, water blue), black percentage pills, a giant outlined hydration
  in a sticky block with a wavy water edge that is dragged sideways
- **Wild**, "the jar" (Fraunces, dark): the recipe drawn as layers in a jar in weighing order,
  each layer as tall as its weight, with textures (bubbly starter, grainy flours, salt crystals,
  waving water) and the scale reading at each layer's top outside the jar; a giant hydration
  number dragged up and down; rotated stickers to multiply

Code: `src/designs/` (one file per design, shared hooks `use-recipe.ts` and
`use-hydration-drag.ts`), themes as `:root[data-design=...]` in `src/index.css` so the editor
sheet picks them up. `e2e/designs.spec.ts` checks each one (maths, editing, adding and removing
flour, the touch drag, the 320 px phone rules) and writes screenshots to `e2e/artifacts/designs/`.

Picks made in the prototypes, open to change: percentages show one decimal (62.5%); the total
dough weight is shown; the scale reading is "on the scale" and scaling is "more or less bread";
Clean and Wild remove a flour from the weight editor (a trash button, new `onRemove` prop),
Bold inline; the footer is one line.

## Outcome

The user picked Clean (decision 025, superseding 003). Built into `src/calculator/` (the screen,
the row, the hydration slider) and `src/app.tsx` (header and footer), with the theme and Inter in
`src/index.css`. The weight editor got an `onRemove` prop for removing a flour. The e2e tests now
remove flours through the editor (`removeFlour` in `e2e/weights.ts`) and read the totals without a
colon ("Water 435g"). The prototypes of Bold and Wild stay on the `redesign-prototypes` branch.
