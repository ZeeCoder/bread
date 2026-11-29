---
title: The language is kept in localStorage
date: 2026-11-29
area: data
status: accepted
---

The user: "yes to using localstorage" when asked how to keep the chosen language.

## Decision

The chosen language is saved under the `language` key in `localStorage`. Without it, the app uses
English when the browser's language includes `en`, Hungarian otherwise.

## Why

The user's choice. It is the only thing the app stores.
