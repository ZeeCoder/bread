---
title: Deploy the new build on Vercel
area: release
priority: normal
---

The Vercel project still had the 2020 settings (Node 12.x, no framework preset), so a push would
have served `public/` (only the icons) instead of the app. The public names `sourdough.vercel.app`
and `kenyer.vercel.app` were aliases pinned to the 2020 deployment.

## Done when

- A push to `master` deploys the new app to the public names

## Outcome

2026-11-29 (`465a28e`): `vercel.json` sets the Vite preset and `dist/`; Node 26 in `engines` and
the project settings; `ENABLE_EXPERIMENTAL_COREPACK=1` on the project so builds use pnpm 12.23.0
(decision 010). Both public names are project domains now and follow `master`; the `*.now.sh`
names are dropped (decision 011). The e2e suite passed against production. See Release in
`tools/README.md`.
