---
title: The now.sh names are dropped; the vercel.app names are project domains
date: 2026-11-29
area: release
status: accepted
---

`sourdough.now.sh` and `kenyer.now.sh` were the app's old names (from `now.json`). The user: "we can
simply drop support to the now.sh domains".

## Decision

`sourdough.vercel.app` and `kenyer.vercel.app` are domains of the Vercel project, so they always
serve the latest `master` deploy. Nothing of ours points at `now.sh`. Vercel itself still redirects
`*.now.sh` to `*.vercel.app` (308); that is outside the project and stays.

## Why

The user's choice.
