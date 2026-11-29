---
title: The task board is published as a claude.ai artifact
date: 2026-11-29
area: tooling
status: accepted
---

`vk-elozetes` publishes its task board as a private claude.ai artifact; this repo only wrote it to
`build/`. The user asked: "let's make tasks deploy to an artifact first".

## Decision

The task board (`tools/task_board.py`, now the vk-elozetes version) is published as the private
artifact _Sourdough task board_, and every session that changes `tasks/` republishes it after
committing (Task board in `tools/README.md`).

## Why

The user is often on Remote Control and reviews from elsewhere: the artifact shows the tasks without
the repo. The same as in `vk-elozetes`.
