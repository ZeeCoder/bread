---
title: Get returning visitors off the 2020 app's service worker
area: release
priority: low
---

The 2020 app registered a service worker that serves `index.html` and its scripts from its own
cache. The migration removed it, so `/service-worker.js` is now a 404. A failed update check leaves
the installed worker in place: a browser still holding it from a visit to `sourdough.vercel.app` or
`kenyer.vercel.app` before 2026-11-29 keeps showing version 1.1.11, however often it is reloaded.

## Context

Found 2026-11-29. `pnpm build && node tools/sw_upgrade.mjs` reproduces it in Chromium with the real
2020 deployment: still the old app after three new browser sessions. Safari and Firefox weren't
tried. On a real phone, `v1.1.11` under the contact links means it is stuck.

The usual fix is a `public/service-worker.js` that only removes itself. With this one the same
Chromium profile reached the new build on the second visit, with no worker or cache left:

```js
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      await Promise.all((await caches.keys()).map((key) => caches.delete(key)));
      await self.registration.unregister();
      for (const client of await self.clients.matchAll({ type: "window" })) {
        client.navigate(client.url);
      }
    })(),
  );
});
```

It isn't a PWA (no caching, no manifest, nothing registers it), but decision 004 says "No service
worker", so it needs a new decision. It has to stay deployed for as long as old installs may come
back. Installs made on `sourdough.now.sh` or `kenyer.now.sh` can't be reached this way: those
names redirect (decision 011), and a worker's update check doesn't follow redirects (not tested).

## Done when

- `node tools/sw_upgrade.mjs` says "Upgraded to the current app"
- The decision is recorded, and `/service-worker.js` is served in production

## Outcome

2026-11-29: closed without building it. The user: no one really used the app before, so there are
no installed workers worth reaching. `tools/sw_upgrade.mjs` was removed with it (it is in commit
`58261fb`). No app code changed; decision 004 stands.
