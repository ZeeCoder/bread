---
title: Phones first: 44 px targets, two-line rows, a sticky summary
date: 2026-11-29
area: ui
status: superseded by 022 (the one-line layout from 640 px; the rest stands)
---

After the migration the user asked: "hmm, is it mobile optimised? doesn't seem like it?" It wasn't
(task 002).

## Decision

- The layout works from 320 px wide; there is no horizontal scrolling
- Every button, link and input is at least 44 by 44 px
- On phones each ingredient takes two lines (label on top; input, weight and percentage below); from
  640 px (`sm`) it's one line as in the original
- On phones the hydration summary sticks to the bottom of the screen
- Content stays clear of notches and the home bar (safe-area insets)

`e2e/mobile.spec.ts` checks these.

## Why

The app is used in the kitchen, mostly on a phone.
