---
title: pnpm, oxlint and oxfmt; husky dropped
date: 2026-11-29
area: tooling
status: accepted
---

The project used Yarn, ESLint, Prettier and husky. The user: "let's switch to latest pnpm, oxlint,
oxfmt" and "yes to dropping husky etc".

## Decision

- pnpm is the only package manager (`packageManager` in `package.json`)
- oxlint lints (`.oxlintrc.json`), oxfmt formats (`.oxfmtrc.json`)
- A small pre-commit hook from simple-git-hooks runs `pnpm format:check && pnpm lint`; husky and
  lint-staged are gone

## Why

The user's choice of tools. simple-git-hooks keeps a pre-commit check with one line of config.
