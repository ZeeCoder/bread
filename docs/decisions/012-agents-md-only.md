---
title: Agent instructions live in AGENTS.md only
date: 2026-11-29
area: tooling
status: accepted
---

The user asked for an `AGENTS.md` adopting the conventions of `vk-elozetes` and `vk-elso-epizod`,
which keep agent instructions in `AGENTS.md` with no `CLAUDE.md`.

## Decision

Agent instructions are in `AGENTS.md` only, with no `CLAUDE.md`. Claude Code reads `AGENTS.md`
when a folder has no `CLAUDE.md`.

## Why

The same as the user's other repositories (their decision 009 in `vk-elozetes`).
