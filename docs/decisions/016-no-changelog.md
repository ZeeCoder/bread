---
title: No changelog and no version number
date: 2026-11-29
area: tooling
status: accepted
---

`CHANGELOG.md` and the `version` in `package.json` stopped at 1.2.0, and the page no longer shows a
version (task 014). Asked during task 019, the user picked deleting both.

## Decision

No changelog file and no `version` field. Don't add them back.

## Why

The user's choice. Git history records what changed.
