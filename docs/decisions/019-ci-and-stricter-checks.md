---
title: CI on GitHub, no Node types in app code, lint warnings fail the checks
date: 2026-11-29
area: tooling
status: accepted
---

Task 023 listed three optional safeguards the new setup lacked: no CI, `src/` type-checking with
the Node types, and oxlint warnings passing the checks. Asked which to add, the user picked all
three.

## Decision

- GitHub Actions runs `pnpm check` and the Playwright suite on every push to `master` and on pull
  requests
- `src/` is type-checked without the Node types
- oxlint warnings fail `pnpm check` and the pre-commit hook

## Why

The user: "All three". Pushing `master` deploys production, so mistakes should be caught by
something that doesn't depend on anyone remembering to run it.
