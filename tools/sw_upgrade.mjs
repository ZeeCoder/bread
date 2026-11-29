// Does a browser that has the 2020 app's service worker ever get the current build?
// Installs the 2020 deployment in headless Chromium, swaps the server over to dist/ and visits
// again. Exits non-zero if the browser is still on the old app. See Upgrading from the 2020 app in
// tools/README.md.
//
//   pnpm build && node tools/sw_upgrade.mjs
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "@playwright/test";

const ROOT = path.resolve(import.meta.dirname, "..");
const OLD = path.join(ROOT, "build/old-2020");
const NEW = path.join(ROOT, "dist");
const DEPLOYMENT = "https://bread-fpskf8zn0.now.sh";
// Not "localhost": there the 2020 code unregisters a missing worker itself, which production never
// does, so the check would pass falsely.
const URL_UNDER_TEST = "http://bread.localhost:4391/";
const TYPES = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
};

const download = async (file) => {
  const response = await fetch(DEPLOYMENT + file);

  if (!response.ok) {
    throw new Error(`${response.status} for ${DEPLOYMENT}${file}`);
  }

  const target = path.join(OLD, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, Buffer.from(await response.arrayBuffer()));
};

if (!fs.existsSync(path.join(NEW, "index.html"))) {
  throw new Error("No dist/. Run `pnpm build` first.");
}

await download("/asset-manifest.json");
const manifest = JSON.parse(fs.readFileSync(path.join(OLD, "asset-manifest.json"), "utf8"));
const oldFiles = [...Object.values(manifest.files), "/manifest.json", "/icon-64.png"];
await Promise.all(oldFiles.filter((file) => !file.includes("..")).map(download));

let root = OLD;
const server = http.createServer((request, response) => {
  const { pathname } = new URL(request.url, URL_UNDER_TEST);
  const file = path.join(root, pathname === "/" ? "index.html" : pathname);
  const found = file.startsWith(root) && fs.existsSync(file);

  response.writeHead(found ? 200 : 404, {
    "content-type": (found && TYPES[path.extname(file)]) || "text/plain",
    "cache-control": "public, max-age=0, must-revalidate",
  });
  response.end(found ? fs.readFileSync(file) : "404");
});
await new Promise((resolve) => server.listen(Number(new URL(URL_UNDER_TEST).port), resolve));

const profile = fs.mkdtempSync(path.join(ROOT, "build/sw-profile-"));

// One browser session: open the app, let the worker do its update check, report what is on screen.
const visit = async (label) => {
  const context = await chromium.launchPersistentContext(profile);
  const page = await context.newPage();
  await page.goto(URL_UNDER_TEST);
  await page.waitForTimeout(2500);
  const state = await page.evaluate(async () => ({
    app: document.querySelector("[data-testid=ingredient]") ? "current" : "2020",
    serviceWorkers: (await navigator.serviceWorker.getRegistrations()).length,
  }));
  await context.close();
  console.log(`${label.padEnd(24)} ${JSON.stringify(state)}`);
  return state;
};

try {
  await visit("2020 app, first visit");
  const installed = await visit("2020 app, second visit");

  if (installed.serviceWorkers !== 1) {
    throw new Error("The 2020 service worker did not install, so this run proves nothing.");
  }

  root = NEW;
  let last;

  for (const number of [1, 2, 3]) {
    last = await visit(`dist/, visit ${number}`);
  }

  process.exitCode = last.app === "current" ? 0 : 1;
  console.log(process.exitCode ? "STUCK on the 2020 app" : "Upgraded to the current app");
} finally {
  server.close();
  fs.rmSync(profile, { recursive: true, force: true });
}
