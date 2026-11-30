# Tools

How to run, check, test and release the app, and the scripts in this folder.

## Setup

Node 26 and pnpm 12 (decision 010). With nvm:

```bash
nvm install && nvm use                         # reads .nvmrc
npm i -g corepack && corepack enable pnpm      # Node 25+ no longer bundles corepack
pnpm install
pnpm exec playwright install chromium          # once, for the e2e tests
```

`pnpm install` also installs the pre-commit hook (simple-git-hooks), which runs
`pnpm format:check && pnpm lint`. Lint warnings fail it, as they fail `pnpm check` (decision 019).

## Everyday commands

```bash
pnpm dev            # dev server with hot reload, http://localhost:5173
pnpm format         # oxfmt, writes
pnpm test           # the unit tests (Vitest), src/**/*.test.ts
pnpm check          # oxfmt --check, oxlint (warnings fail), tsc, pnpm test
pnpm build          # tsc, then vite build into dist/
pnpm preview        # serve dist/
```

TypeScript has two configs, so that browser code can't use Node by mistake (decision 019):
`tsconfig.app.json` for `src/`, without the Node types, and `tsconfig.node.json` for the tests
(`e2e/`, `src/**/*.test.ts`) and the tool configs, with them. `tsconfig.json` only points editors at
the two. A dependency can pull the Node types into `src/` without saying so; `src/no-node-types.ts`
then fails the check.

## End-to-end tests

`pnpm test:e2e` runs Playwright (`playwright.config.ts`) headless: it builds the app, serves it with
`vite preview` on port 4173, and runs `e2e/` in two projects. The app is for phones only
(decision 022), so `mobile` (Pixel 7, touch) runs the app's tests, and `desktop` (Desktop Chrome)
only the phone-only screen's.

- `e2e/calculator.spec.ts`: the default recipe's totals, editing, the starter split, multiplying,
  removing, adding and renaming flours, the language toggle and that it survives a reload
- `e2e/editor.spec.ts`: the weight editor (decision 024): a flick on the ruler glides on, typing,
  the ruler's keys, −1/+1 g, Hungarian. `e2e/weights.ts` has the helpers every spec uses to open
  the editor and set a weight
- `e2e/hydration.spec.ts`: dragging the water in the hydration bar, by touch and keyboard. Touch
  goes through `e2e/touch.ts` (Chromium's own touch input), so that scrolling and `touch-action`
  behave as on a phone; Playwright's mouse would pass without them
- `e2e/reorder.spec.ts`: reordering the ingredients by their grip or a press and hold, by touch,
  mouse and keyboard; a quick swipe on a row still scrolls
- `e2e/mobile.spec.ts`: phone layout at 320 px (decision 008): tap targets of
  at least 44 px, inputs that don't clip their value, labels on one line, the sticky summary staying
  in view, no horizontal overflow
- `e2e/desktop.spec.ts`: a desktop, wide or narrow, gets the "open it on your phone" screen, in
  English and Hungarian
- `e2e/analytics.spec.ts`: the Vercel Web Analytics script is on the page and no cookies are set
- `e2e/screenshots.spec.ts`: not a check; see Screenshots

`PW_BASE_URL=https://... pnpm exec playwright test e2e/calculator.spec.ts e2e/editor.spec.ts
e2e/hydration.spec.ts e2e/mobile.spec.ts` runs the checks against a deployment instead (a Vercel preview or production)
and skips the local build.

If the web server fails with "Found another Vite preview process", an earlier `vite preview` is
still running (find it with `pgrep -af 'vite preview'`). If it's your own leftover, stop that
process, not every node process. If another session may be using it, leave it and serve your own
build beside it, from its own folder so that `dist/` isn't overwritten:
`pnpm exec vite build --outDir <folder>`, then
`pnpm exec vite preview --outDir <folder> --port 4193 --strictPort --bypass-lock`, and
`PW_BASE_URL=http://localhost:4193`.

A local run reuses whatever already serves port 4173, including another session's build. To be sure
of testing your own, run `pnpm build`, then `pnpm preview --port 4183 --strictPort`, and point the
suite at it with `PW_BASE_URL=http://localhost:4183`.

Failures keep a trace, a screenshot and a video in `test-results/` (git-ignored).

## CI

GitHub Actions (`.github/workflows/ci.yml`, decision 019) runs `pnpm check` and the whole Playwright
suite on every push to `master` and on pull requests. `gh run list` shows the runs, `gh run watch`
follows one, and `gh run view <id> --log-failed` shows what broke; a failed run keeps the Playwright
report and traces for 7 days (`gh run download <id>`).

It only reports. Vercel deploys production from the same push without waiting, so a red run means
what is live may be broken: fix it or revert. Run the checks locally before pushing, as before.

## Screenshots

`pnpm screenshots` walks through the app on a phone (default recipe, the weight editor flicked and
typed, editing water, dragging the water, doubling, swapping and renaming a flour, holding and dragging the salt up, Hungarian) and writes PNGs and `walkthrough.webm` to
`e2e/artifacts/mobile/`, and shoots the desktop's "open it on your phone" screen, English and
Hungarian, into `e2e/artifacts/desktop/` (both git-ignored). Send them to the user with
SendUserFile.

Playwright's full-page screenshots show the sticky summary where it sits in the page, not pinned to
the bottom of the screen; `e2e/mobile.spec.ts` checks the pinning.

## Release

Vercel project `bread`, team _Viktor Hubert's projects_ (`viktor-huberts-projects`), Git-connected
to `ZeeCoder/bread`.

- **Pushing `master` deploys production**, served at <https://sourdough.vercel.app> and
  <https://kenyer.vercel.app> (project domains, decision 011) and
  <https://bread-viktor-huberts-projects.vercel.app>. Other branches get preview deployments
- Build settings are in `vercel.json` (Vite preset, `pnpm install --frozen-lockfile`, `pnpm build`,
  `dist/`). Node comes from `engines.node`; pnpm from `packageManager`, because the project has
  `ENABLE_EXPERIMENTAL_COREPACK=1` (decision 010)
- The Vercel CLI isn't installed; run it with `pnpm dlx vercel@latest ... --scope
  viktor-huberts-projects` (the login is in `~/.local/share/com.vercel.cli/`). Useful:
  `ls bread` (deployments), `project inspect bread`, `inspect <url> --logs`,
  `env ls --project bread`, `api /v9/projects/bread` (raw settings)
- To try a change on Vercel without touching production: `pnpm dlx vercel@latest deploy --yes
  --project bread --scope viktor-huberts-projects` makes a preview deployment from the working tree
  (it links the folder in `.vercel/`, git-ignored), then run the e2e checks against its URL
- After a production deploy, check it: `PW_BASE_URL=https://sourdough.vercel.app pnpm exec
  playwright test e2e/calculator.spec.ts e2e/hydration.spec.ts e2e/mobile.spec.ts`

## Task board

`python3 tools/task_board.py` writes `build/task-board.html` (git-ignored): the tasks in
[`tasks/`](../tasks/README.md) as a read-only kanban board. Click a card to read the whole task;
filter by area. The script is the one from vk-elozetes.

The same page is published as a private claude.ai artifact, the _Sourdough task board_:
<https://claude.ai/artifact/Ffa8ExXnFKpTBs63HcktHg> (slug `76c29e4f-ec1c-4098-9c15-9a1ec797a0db`).
It holds a copy of the tasks, not a live view (artifacts can't reach the repo), so **every session
that adds, moves, edits or finishes a task republishes it** after committing: run the script, then
call the artifacts `publish_files` tool with that slug, the live version from `get_artifact` as
`base_version`, and `build/task-board.html` served `as` `index.html`. The header shows when it was
built and from which commit, so a stale copy is easy to spot.
