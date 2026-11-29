---
title: Vite, not Next.js
date: 2026-11-29
area: tooling
status: accepted
---

The app was on Create React App, which is no longer maintained. The user asked whether Vercel with
Next.js or Vercel with Vite would be best.

## Decision

Vite with React, deployed on Vercel as a static site.

## Why

The app is a single client-only page with no server data, routing or SEO needs. Next.js would add a
server framework it doesn't use; Vite builds a static `dist/` that Vercel serves directly.
