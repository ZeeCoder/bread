# Bread Ingredients Calculator

Vite + React + Tailwind CSS + shadcn/ui, deployed on Vercel.

## Development

Requires Node 26 (`nvm use` reads `.nvmrc`) and pnpm via corepack (`npm i -g corepack && corepack enable pnpm`; Node 25+ no longer bundles corepack).

```bash
pnpm install
pnpm dev            # dev server
pnpm check          # oxfmt check, oxlint, typecheck
pnpm build          # production build into dist/
pnpm test:e2e       # Playwright tests against the production build
pnpm screenshots    # screenshots + video walkthrough into e2e/artifacts/
```

First time running Playwright: `pnpm exec playwright install chromium`.
Set `PW_BASE_URL` to run the e2e suite against another deployment, such as a
Vercel preview.

## todo

- Rework the underlying ingredient type, to be more generic. Investigate what is
  counted towards hydration, like adding egg, potato etc, instead of having fixed
  flour-, water- and salt weights.
- Handle starter hydrations other than 100%
- A way to change flour labels
- Login to store recipes in the cloud (firebase?)
- Setting the default recipe
- Share recipes button
- Add drag and drop reordering for ingredients
- Add analytics:
  - track installed app version usage
  - track the size of the userbase
  - track usage frequency
  - GDPR!
