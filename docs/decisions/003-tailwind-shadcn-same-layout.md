---
title: Restyle with Tailwind and shadcn/ui, keeping the layout
date: 2026-11-29
area: ui
status: superseded by 025
---

The old styles were one plain stylesheet, `src/styles.css`. The user wanted Tailwind with shadcn: "rewrite of the style is ok,
just make it similar in layout".

## Decision

Styles are Tailwind CSS 4 utilities and shadcn/ui components (new-york style, stone base colour).
The colours of the old design are kept as theme variables in `src/index.css`. The look may change;
the layout stays recognisably the same.

## Why

The user's choice.
