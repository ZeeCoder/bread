---
title: A weight of zero shows 0
date: 2026-11-30
area: calculator
status: accepted
---

A weight of 0 left its field empty. Dragging the water all the way down (task 024) showed it: the
water's field went blank. The user: "water shows empty input, instead of 0. doesn't seem right".

## Decision

A weight field with a weight of 0 shows `0`, however it got there, a newly added flour included.
The one exception is a field being typed into: deleting its content leaves it empty until a digit is
typed or the field is left.

## Why

The user's words above. The exception was not asked for: without it, deleting a weight would put a
`0` straight back under the cursor.
