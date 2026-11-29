import { expect, test } from "@playwright/test";

// The app is for phones only (decision 022). A desktop (mouse or trackpad), at any window size,
// gets a screen saying so, with a QR code of the address, instead of the calculator.

test("a desktop gets the open-on-your-phone screen", async ({ page, baseURL }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Sourdough is made for phones" })).toBeVisible();
  await expect(page.getByRole("img", { name: "QR code of the app's address" })).toBeVisible();
  await expect(page.getByRole("link", { name: new URL(baseURL!).host })).toBeVisible();
  await expect(page.getByTestId("ingredient")).toHaveCount(0);
});

test("a narrow desktop window gets it too", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Sourdough is made for phones" })).toBeVisible();
});

test("the screen can be switched to Hungarian", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Switch language to HU" }).click();

  await expect(page.getByRole("heading", { name: "A Kovász telefonra készült" })).toBeVisible();
});
