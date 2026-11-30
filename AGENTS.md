# Agent notes

The app: _Sourdough_, a bread ingredients calculator. You enter the weights of a recipe (starter,
flours, salt, water); it shows each ingredient's baker's percentage, the running scale weight, the
total flour and water, and the hydration, and scales the recipe up or down. English and Hungarian.
It's a client-only single page for phones only (decision 022): Vite, React 19, TypeScript,
Tailwind CSS 4 and shadcn/ui, deployed on Vercel from `master` (decisions 001, 003, 009).

No one really used the app before the 2026 migration (the user, 2026-11-29): don't add work for old
installs or old stored data.

## How the user works

- **Commit and push everything** to `master`, one change at a time, after `pnpm check` and the
  Playwright suite pass. Pushing `master` deploys production (Release in
  [`tools/README.md`](tools/README.md)). Other sessions may share this checkout, so stage explicit
  paths and leave what isn't yours
- **Do the checks yourself**, in headless Playwright, before reporting: the user reviews through git
  and the live site, and can revert
- **Show visible changes** with a screenshot or a recording (`pnpm screenshots`), unless
  trivial. The user is often on Remote Control: send files with SendUserFile, and
  give the full answer in the closing message
- **Phones only**: there is no desktop layout; a desktop (mouse or trackpad) gets an "open it on
  your phone" screen (decision 022). Every change keeps the phone layout rules of decision 008,
  and `e2e/mobile.spec.ts` must pass
- **Keys** (Vercel tokens and the like) stay out of the repo and out of messages
- **One session per task, and leave no knowledge behind**: before finishing, write what you found
  into the task's file or the docs, and move reusable scripts to `tools/`, documented in
  [`tools/README.md`](tools/README.md)

## Decisions

Whenever the user makes an explicit decision (picks between options, sets a style or wording rule,
approves a deviation from a rule), record it in [`docs/decisions/`](docs/decisions/README.md) in the
same change that applies it: a new numbered file and a line in the index. When a decision changes
an earlier one, add a new entry that supersedes it instead of editing the old one.

Before proposing a change, check the existing decisions, and don't ask again about something
already decided there.

## Where things are

- [`tasks/README.md`](tasks/README.md): the task system (what to do). After changing a task,
  republish the task board artifact (Task board in [`tools/README.md`](tools/README.md))
- [`tools/README.md`](tools/README.md): running, checking and testing the app, screenshots,
  releasing on Vercel, the task board
- [`docs/decisions/`](docs/decisions/README.md): what was decided and why
- `src/recipe/`: the recipe, with no React in it. `recipe.ts` says what an ingredient is, how its
  weight splits into flour, water and salt, and does the maths shown on screen; `reducer.ts` holds
  the changes to a recipe (set a weight or the hydration, add or remove a flour, multiply);
  `default-recipe.ts` is the recipe the app opens with (`e2e/calculator.spec.ts` checks its totals).
  Unit tests sit beside them
- `src/calculator/`: the calculator's components. `calculator.tsx` the screen (the "Clean" design,
  decision 025), `ingredient-row.tsx` one ingredient's row, `hydration-bar.tsx` the slider whose
  water is dragged to set the hydration, `use-reorder.ts` the dragging of a row, by its grip or
  after a press and hold, to reorder the recipe (task 009).
  Tapping a row's weight opens `weight-editor.tsx` (decision 024): a bottom sheet with a typed field
  (`weight-input.tsx`, digits only) and `ruler.tsx`, whose flick-and-glide is `use-fling.ts`. A
  flour is removed and renamed there too
- `src/open-on-phone.tsx`: what a desktop gets instead of the calculator (decision 022); the test
  for "desktop" is `DESKTOP_QUERY` in `src/lib/use-media-query.ts`
- `src/translations.ts`: every UI string, English and Hungarian. Add both when adding text
- `src/components/ui/`: shadcn/ui components, generated (`pnpm dlx shadcn@latest add ...`). Keep
  edits there small; oxlint skips the folder
- `src/index.css`: the Tailwind theme. Colours are CSS variables (`--flour`, `--water`, ...)
  mapped to Tailwind classes (`bg-flour`, ...); the font is Inter (`@fontsource-variable/inter`)

## Working with the code

- Node 26 and pnpm 12, pinned in `package.json` (`engines`, `packageManager`) and `.nvmrc`
  (decision 010). Use `pnpm`, never npm or yarn
- `pnpm check` runs oxfmt, oxlint, `tsc` and the unit tests (Vitest, `src/**/*.test.ts`); the
  pre-commit hook (simple-git-hooks) runs the first two. Run `pnpm format` rather than formatting
  by hand
- File and folder names are `kebab-case`, as shadcn/ui generates them
- Imports from `src/` use the `@/` alias
- React 19 style: `use(Context)`, `<Context value>`, no `forwardRef` in new code, no prop-types
  (decision 007)
- Weights are kept exact, so scaling can be undone, and shown in whole grams (`summarizeRecipe`).
  The starter is half flour, half water; in the totals its odd gram counts as water. A weight field
  takes digits only (decision 021)
- The only thing the app stores is the language, in `localStorage` (decision 005)
