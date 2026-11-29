---
title: No prop-types; TypeScript types only
date: 2026-11-29
area: tooling
status: accepted
---

The old components declared prop-types. The user: "yes to dropping proptypes".

## Decision

Props are typed with TypeScript only.

## Why

TypeScript already checks props at build time, and React 19 ignores prop-types.
