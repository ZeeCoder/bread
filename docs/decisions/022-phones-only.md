---
title: Phones only; a desktop gets an "open it on your phone" screen
date: 2026-11-29
area: ui
status: accepted
supersedes: 008
---

Task 020: the user asked for the app to be mobile-only. Until then it was phones first, with a
second, one-line layout from 640 px (decision 008). Asked what a wide screen should get, the phone
layout in a narrow column or a screen saying to open it on a phone, the user picked the second:
"I can't be bothered supporting desktop at the same time, when I already know I'll use it 99% of
the time on my phone, and plan to heavily focus on gestures with inputs and the like".

## Decision

- There is one layout, the phone one. The `sm:` layout of decision 008 is gone; its other rules
  (works from 320 px, 44 px targets, two-line rows, sticky summary, safe-area insets) stay
- A desktop or laptop gets only a screen saying the app is made for phones, with a QR code of the
  page's own address, the address as a link, and the language toggle. No calculator
- "Desktop" means the main pointer is a mouse or trackpad (`(hover: hover) and (pointer: fine)`),
  at any window size. Phones and tablets, in either orientation, get the app; so does a desktop
  browser's dev tools when emulating a phone
- Playwright runs the app's tests on the `mobile` project only; the `desktop` project checks the
  phone-only screen (`e2e/desktop.spec.ts`)

## Why

The user's choice, in their words above: the app is used on a phone, and the work ahead (gestures
on the inputs) is phone work.
