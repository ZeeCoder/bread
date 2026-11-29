import { expect, test } from "@playwright/test";

// Phone-specific layout checks. Run at the smallest common width (320px, e.g.
// iPhone SE 1st gen / small Androids) under the touch-enabled "mobile" project.
test.use({ viewport: { width: 320, height: 640 } });

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "phone layout only");
  await page.goto("/");
});

test("all controls are at least 44×44px tap targets", async ({ page }) => {
  const tooSmall = await page.locator("button, input, a").evaluateAll((elements) =>
    elements
      .map((element) => {
        const { width, height } = element.getBoundingClientRect();
        return {
          name: element.getAttribute("aria-label") ?? element.textContent?.trim(),
          width: Math.round(width),
          height: Math.round(height),
        };
      })
      .filter(({ width, height }) => width < 44 || height < 44),
  );

  expect(tooSmall).toEqual([]);
});

test("weight inputs show their full value", async ({ page }) => {
  await page.getByLabel("Plain Flour", { exact: true }).fill("12345");

  const clipped = await page
    .getByRole("spinbutton")
    .evaluateAll((inputs) =>
      (inputs as HTMLInputElement[])
        .filter((input) => input.scrollWidth > input.clientWidth)
        .map((input) => input.value),
    );

  expect(clipped).toEqual([]);
});

test("ingredient labels stay on one line", async ({ page }) => {
  const wrapped = await page
    .locator("[data-testid=ingredient] label")
    .evaluateAll((labels) =>
      labels
        .filter((label) => label.getBoundingClientRect().height > 30)
        .map((label) => label.textContent),
    );

  expect(wrapped).toEqual([]);
});

test("hydration summary stays visible while editing the first ingredient", async ({ page }) => {
  await page.getByLabel("Starter").fill("200");

  await expect(page.getByTestId("hydration")).toBeInViewport();
  await expect(page.getByTestId("flour-total")).toHaveText("Flour: 625g");
});

test("has no horizontal overflow at 320px", async ({ page }) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
