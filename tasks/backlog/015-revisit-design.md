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
