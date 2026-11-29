---
title: Finish the Hungarian version for screen readers and browsers
area: text
priority: low
---

In Hungarian the page still says it is English.

## Context

Found 2026-11-29:

- `<html lang="en">` (`index.html`) never changes with the language (`language-provider.tsx`), so
  screen readers pronounce Hungarian as English and browsers may offer to translate it
- `aria-label`s are English only: "Switch language to …" (`language-toggle.tsx`), "Remove …"
  (`ingredient-row.tsx`), "Multiply by …" (`calculator.tsx`), giving "Remove Rozsliszt"
- `translations.ts` is typed `Record<string, Record<string, string>>`, so a mistyped or missing
  key renders as nothing and `tsc` doesn't notice

The e2e tests find controls by the English labels.

## Done when

- `lang` follows the chosen language, and every label is translated
- A missing translation fails `pnpm check`
