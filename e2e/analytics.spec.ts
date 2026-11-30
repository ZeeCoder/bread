import { expect, test } from "@playwright/test";

// Analytics is Vercel Web Analytics: a cookie-free script, so no consent banner (decision 026).
// It only loads on Vercel; locally the script tag is there but gets a 404, which is fine.

test("the page loads the Vercel Web Analytics script", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator('script[src*="/_vercel/insights/script.js"]')).toHaveCount(1);
});

test("the app sets no cookies", async ({ page, context }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Switch language to HU" }).click();
  await page.reload();

  expect(await context.cookies()).toEqual([]);
});
