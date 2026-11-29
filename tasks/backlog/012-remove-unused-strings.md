---
title: Remove the unused service worker strings
area: text
priority: low
blocked: see 013
---

`src/translations.ts` still has the "available offline" and "updated" notices of the service worker, which went with
the PWA (decision 004).

Blocked: task 013 would bring the PWA back and reuse those strings; settle that first.

## Done when

- Only strings the app uses are left, in both languages
