---
title: Weights are edited in a bottom sheet with a flickable ruler
date: 2026-11-30
area: ui
status: accepted
---

Task 021 asked for an easy way to edit numbers on a phone: something like a modal with a slider that
keeps its momentum, and a way to type the exact value. Two prototypes went on Vercel previews: a
bottom sheet with a ruler, and swiping the weight field itself. On the ruler, step buttons and a
step picker for 5, 10 and 50 g were tried next.

## Decision

Tapping a weight opens a bottom sheet with:

- the ingredient's name and its weight in a field that can be typed into (digits only, decision 021)
- the baker's percentage and the hydration, changing live
- a ruler under a fixed mark, a gram every 10 px, that keeps rolling after a flick and stops on a
  whole gram; a faster drag covers more grams per pixel
- −1 g, +1 g and Done in one row

No step buttons and no step picker.

## Why

The user, comparing the prototypes: "the ruler is way better". After trying the 5/10/50 g steps:
"let's revert to the original ruler".
