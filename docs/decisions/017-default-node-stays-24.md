---
title: The development machine's default Node stays 24
date: 2026-11-29
area: tooling
status: accepted
---

nvm's default on the development machine is Node 24, while the project uses 26 (decision 010). Asked
during task 019 whether to change the default, which affects every project there, the user picked
leaving it.

## Decision

Don't change nvm's default. In this project run `nvm use` (it reads `.nvmrc`) before `pnpm`.
Decision 010 stands.

## Why

The user's choice.
