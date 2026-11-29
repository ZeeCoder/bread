---
title: Make the app mobile-only
area: ui
priority: normal
---

The user asked for the app to be mobile-only. Today it is phones first, with a second layout from
640 px (decision 008).

## Context

- Not settled: what a wide screen gets. The simplest reading is one layout, the phone one, in a
  narrow centred column; the other is a "open this on your phone" screen. Ask the user before
  building, and record the pick as a decision that supersedes the `sm` part of decision 008
- The wider layout is the `sm:` classes in `src/app.tsx`, `src/calculator/calculator.tsx`
  (button row, rounded card, summary that stops sticking) and `src/calculator/ingredient-row.tsx`
  (one-line rows). `md:text-sm` in the generated `src/components/ui/input.tsx` is already
  overridden on the ingredient inputs
- Tests and tooling assume two layouts: the `desktop` and `mobile` projects in
  `playwright.config.ts`, the desktop skip in `e2e/mobile.spec.ts`, `e2e/screenshots.spec.ts`, and
  in `AGENTS.md` the "Phones first" and "phone and desktop" screenshot rules
- Overlaps with 015 (revisit the design): do this first, or fold it in

## Done when

- The user's pick for wide screens is recorded as a decision
- The app has no separate desktop layout, and tests, screenshots and `AGENTS.md` match
- `pnpm check` and the Playwright suite pass

## Outcome

The user picked the "open it on your phone" screen (decision 022, which supersedes the `sm` layout
of 008). A desktop, meaning a mouse or trackpad as the main pointer at any window size, gets
`src/open-on-phone.tsx`: a heading, a QR code of the page's own address (`uqr`), the address as a
link, and the language toggle. The phone layout is now the only one: the `sm:` classes are gone from
`src/app.tsx`, `src/calculator/calculator.tsx` and `src/calculator/ingredient-row.tsx`. In
Playwright, `mobile` runs the app's tests and `desktop` only `e2e/desktop.spec.ts` (and its
screenshots); `AGENTS.md` and `tools/README.md` match.
