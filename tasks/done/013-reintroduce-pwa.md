---
title: Bring back the PWA
area: release
priority: low
---

Make the app installable and usable offline again, as the old CRA build was: a web app manifest and
a service worker, so it opens from the home screen without a connection (in the kitchen, say).

It was dropped in the migration (decision 004), partly because a service worker caches stale builds
and makes deploys harder to check. Doing this task supersedes that decision: record a new one.

## Context

- `vite-plugin-pwa` (Workbox) is the usual way with Vite; it can generate the manifest and the
  service worker from `vite.config.ts`
- Deploys must still be easy to check: the new build should take over on the next visit or with a
  visible "updated" prompt, never stay stale. The e2e checks against a deployment
  (`PW_BASE_URL`, Release in `tools/README.md`) need to see the new build
- The old notices ("available offline", "updated") are still in `src/translations.ts`, in both
  languages; reuse them rather than removing them first (see 012)
- The icons in `public/` are still there for the manifest

## Done when

- The app installs on Android Chrome and iOS Safari and opens offline
- A new deploy reaches an installed app without clearing its data, and the user is told
- `e2e/` covers the manifest and the offline load; `e2e/mobile.spec.ts` still passes
- A decision superseding 004 is recorded

## Outcome

2026-11-29: closed without building it. The user changed their mind, so the PWA stays dropped
(decision 014). No code changed.
