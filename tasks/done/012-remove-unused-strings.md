---
title: Remove the unused service worker strings
area: text
priority: low
---

`src/translations.ts` still has the "available offline" and "updated" notices of the service worker, which went with
the PWA (decisions 004 and 014).

## Done when

- Only strings the app uses are left, in both languages

## Outcome

2026-11-29: removed six unused keys from both languages in `src/translations.ts`: the service worker
notices (`appInstalled`, `appUpdated`), the "Add to Home Screen" button's `addToHome` and
`hideAddToHome`, and `flourWeight` and `waterWeight`.
