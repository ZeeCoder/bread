---
title: Node 26 everywhere; Vercel installs with pnpm through Corepack
date: 2026-11-29
area: release
status: accepted
---

The user: "make sure we're on latest node to align. also make sure vercel picks the right pnpm
version". Vercel had Node 12.x set, and picks pnpm 9 or 10 from the lockfile unless told otherwise.

## Decision

- Node 26, the newest Node Vercel supports: `engines.node` is `26.x`, `.nvmrc` says 26, and the
  Vercel project's Node setting is 26.x
- The Vercel project has `ENABLE_EXPERIMENTAL_COREPACK=1` (Production and Preview), so builds use
  the pnpm version in `packageManager`
- `vercel.json` sets the Vite preset, `pnpm install --frozen-lockfile`, `pnpm build` and `dist/`

## Why

Local, CI and production run the same Node and pnpm. A preview deploy on 2026-11-29 showed
"Done in 2.1s using pnpm v12.23.0".
