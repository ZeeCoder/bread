---
title: Add privacy-friendly analytics
area: data
priority: low
---

Find out how many people use the app and how often. It has to be GDPR-compliant: prefer something
cookie-free, such as Vercel Web Analytics, so no consent banner is needed.

## Done when

- Visits and returning use are visible somewhere, without cookies or a consent banner

## Outcome

Done 2026-11-30 with Vercel Web Analytics (decision 026):

- `@vercel/analytics`, its `Analytics` component in `src/main.tsx`. No cookies, no consent banner
- Enabled for the project with `vercel project web-analytics enable bread` (team
  `viktor-huberts-projects`); visits show in the Vercel dashboard's Analytics tab
- `e2e/analytics.spec.ts`: the script is on the page, and the app sets no cookies
