---
title: Move off Create React App
area: tooling
priority: normal
---

The app was a Create React App PWA on Yarn, last deployed in 2020; its last builds on Vercel failed
(`ERR_OSSL_EVP_UNSUPPORTED` on Node 18). Bring it up to date: latest pnpm, React, TypeScript, a
modern bundler, oxlint and oxfmt, Tailwind CSS with shadcn/ui.

## Done when

- The app builds and runs on current tools, looks like it did, and has end-to-end tests

## Outcome

2026-11-29 (`4f53f50`): Vite 8, React 19, TypeScript 7, pnpm 12, oxlint, oxfmt, Tailwind 4 and
shadcn/ui, restyled to the old layout (decisions 001 to 007). The service worker, manifest, husky,
prop-types and `now.json` are gone; the language is kept in `localStorage`. Playwright tests the
calculator on desktop and a Pixel 7 against the production build (`e2e/`, see `tools/README.md`).
