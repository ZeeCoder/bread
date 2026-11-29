# Bread Ingredients Calculator

Vite + React + Tailwind CSS + shadcn/ui, deployed on Vercel.

## Development

Requires Node 26 (`nvm use` reads `.nvmrc`) and pnpm via corepack (`npm i -g corepack && corepack enable pnpm`; Node 25+ no longer bundles corepack).

```bash
pnpm install
pnpm dev            # dev server
pnpm check          # oxfmt check, oxlint, typecheck, unit tests
pnpm build          # production build into dist/
pnpm test:e2e       # Playwright tests against the production build
pnpm screenshots    # screenshots + video walkthrough into e2e/artifacts/
```

First time running Playwright: `pnpm exec playwright install chromium`.
Set `PW_BASE_URL` to run the e2e suite against another deployment, such as a
Vercel preview.

## Working on it

The task list is in [`tasks/`](tasks/README.md), decisions in
[`docs/decisions/`](docs/decisions/README.md), and instructions for coding agents in
[`AGENTS.md`](AGENTS.md). [`tools/README.md`](tools/README.md) covers testing and releasing.
