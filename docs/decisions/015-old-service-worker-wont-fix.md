---
title: The 2020 app's service worker is left alone (won't fix)
date: 2026-11-29
area: release
status: accepted
---

A browser that still has the 2020 app's service worker keeps showing that app, because
`/service-worker.js` is now a 404 (task 016). The user said no one really used the app before, then:
"close #016, won't fix".

## Decision

Won't fix. No self-removing service worker, and no other handling of old installs. Decision 004
stands.

## Why

No one really used the app before the migration, so there is no one to move over.
