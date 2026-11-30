# Decisions

A record of decisions about the app: design, tooling, wording, release. One Markdown file per
decision, so it stays clear what was decided, when and why, even after the tasks that led to it
are done. Tasks (in [`tasks/`](../../tasks/README.md)) say what to do; these say what was settled.

## Adding a decision

Create `NNN-short-slug.md` with the next free number (numbers never get reused):

```markdown
---
title: Short statement of the decision
date: 2026-11-29
area: ui
status: accepted
---

What the question was, and where it came up (task, screen, conversation).

## Decision

What was decided, specific enough to apply without asking again.

## Why

The reasoning, and the user's words when they gave one.
```

`area` uses the same values as tasks (`calculator`, `ui`, `text`, `data`, `tooling`, `release`),
plus `process` for how work is done.

## Changing a decision

Don't rewrite an old decision. Add a new one with `supersedes: NNN`, and set the old one's status
to `superseded by NNN`. That way the history shows what changed and why.

## Index

| #                                            | Decision                                                               | Area       |
| -------------------------------------------- | ---------------------------------------------------------------------- | ---------- |
| [001](001-vite-not-nextjs.md)                | Vite, not Next.js                                                      | tooling    |
| [002](002-pnpm-oxlint-oxfmt.md)              | pnpm, oxlint and oxfmt; husky dropped                                  | tooling    |
| [003](003-tailwind-shadcn-same-layout.md)    | Restyle with Tailwind and shadcn/ui, keeping the layout                | ui         |
| [004](004-no-pwa.md)                         | No PWA                                                                 | tooling    |
| [005](005-language-in-localstorage.md)       | The language is kept in localStorage                                   | data       |
| [006](006-keep-translations.md)              | Keep the English and Hungarian translations, for now                   | text       |
| [007](007-no-prop-types.md)                  | No prop-types; TypeScript types only                                   | tooling    |
| [008](008-phones-first.md)                   | Phones first: 44 px targets, two-line rows, a sticky summary           | ui         |
| [009](009-work-on-master.md)                 | Work happens on master                                                 | process    |
| [010](010-node-26-pnpm-corepack.md)          | Node 26 everywhere; Vercel installs with pnpm through Corepack         | release    |
| [011](011-drop-now-sh.md)                    | The now.sh names are dropped; the vercel.app names are project domains | release    |
| [012](012-agents-md-only.md)                 | Agent instructions live in AGENTS.md only                              | tooling    |
| [013](013-task-board-artifact.md)            | The task board is published as a claude.ai artifact                    | tooling    |
| [014](014-pwa-stays-dropped.md)              | The PWA is not coming back                                             | tooling    |
| [015](015-old-service-worker-wont-fix.md)    | The 2020 app's service worker is left alone (won't fix)                | release    |
| [016](016-no-changelog.md)                   | No changelog and no version number                                     | tooling    |
| [017](017-default-node-stays-24.md)          | The development machine's default Node stays 24                        | tooling    |
| [018](018-keep-arch-branch.md)               | The local arch branch is kept                                          | process    |
| [019](019-ci-and-stricter-checks.md)         | CI, no Node types in app code, lint warnings fail the checks           | tooling    |
| [020](020-added-flours-join-the-flours.md)   | A flour added with + joins the other flours                            | calculator |
| [021](021-weight-fields-take-digits-only.md) | Weight fields take digits only                                         | calculator |
| [022](022-phones-only.md)                    | Phones only; a desktop gets an "open it on your phone" screen          | ui         |
| [023](023-zero-weight-shows-0.md)            | A weight of zero shows 0                                               | calculator |
| [024](024-ruler-sheet.md)                    | Weights are edited in a bottom sheet with a flickable ruler            | ui         |
| [025](025-clean-design.md)                   | The "Clean" design, paper and ink                                      | ui         |
| [026](026-vercel-web-analytics.md)           | Analytics is Vercel Web Analytics: cookie-free, no consent banner      | data       |
