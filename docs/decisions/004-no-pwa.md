---
title: No PWA
date: 2026-11-29
area: tooling
status: accepted
---

The CRA app was a PWA with a service worker and an update prompt. The user: "let's drop the pwa".

## Decision

No service worker and no web app manifest. The icons stay for the tab and the home screen
(`apple-touch-icon`).

## Why

The user's choice; a service worker also caches stale builds, which makes deploys harder to check.
