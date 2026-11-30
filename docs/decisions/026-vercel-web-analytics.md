---
title: Analytics is Vercel Web Analytics: cookie-free, no consent banner
date: 2026-11-30
area: data
status: accepted
---

Task 011: find out how many people use the app and how often, without cookies or a consent banner
(GDPR). The task suggested Vercel Web Analytics; the user asked to close the task.

## Decision

- The app loads Vercel Web Analytics (`@vercel/analytics`, its `Analytics` component in
  `src/main.tsx`). It sets no cookies and stores nothing in the browser
- No consent banner. The only thing the app stores is still the language (decision 005)
- It is enabled for the Vercel project `bread` (`vercel project web-analytics enable bread`)

## Why

Visits and returning use are visible in the Vercel dashboard, and the tracking needs no consent.
`e2e/analytics.spec.ts` checks that the script is on the page and that no cookies are set.
