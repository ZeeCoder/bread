---
title: Weight fields take digits only
date: 2026-11-29
area: calculator
status: accepted
---

A typed decimal was silently changed: `1.5` became `1`, and `1,5` became `15`. Task 017 asked
whether a decimal should be impossible to type, or accepted and rounded to the nearest gram.

## Decision

A weight is typed as digits only. A decimal separator, sign or other character is refused as it is
typed, and so is pasted text that holds anything but digits.

## Why

The user: "Digits only".
