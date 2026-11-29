import { expect, test } from "@playwright/test";
import { editor, setWeight, weight } from "./weights";

// Phone layout checks (decision 008), at the smallest common width (320px, e.g. iPhone SE 1st gen /
// small Androids).
test.use({ viewport: { width: 320, height: 640 } });

test.beforeEach(async ({ page }) => {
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

test("weights show their full value, in the rows and in the editor", async ({ page }) => {
  await setWeight(page, "Plain Flour", "12345");
  await expect(weight(page, "Plain Flour")).toHaveText("12345");
  await weight(page, "Plain Flour").click();
  await expect(editor(page).field).toHaveValue("12345");

  const clipped = await page
    .locator("[data-testid=weight], [role=dialog] input[type=text]")
    .evaluateAll((elements) =>
      elements
        .filter((element) => element.scrollWidth > element.clientWidth)
        .map((element) => element.outerHTML),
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

test("the editor's controls are at least 44×44px", async ({ page }) => {
  await weight(page, "Water").click();
  const tooSmall = await editor(page)
    .dialog.locator("button, input")
    .evaluateAll((elements) =>
      elements
        .filter((element) => (element as HTMLInputElement).type !== "range")
        .map((element) => element.getBoundingClientRect())
        .filter(({ width, height }) => width < 44 || height < 44),
    );

  expect(tooSmall).toEqual([]);
});

test("the editor keeps the grams and the hydration in view above the keyboard", async ({
  page,
}) => {
  // The phone keyboard takes half the screen.
  await page.setViewportSize({ width: 320, height: 320 });
  await weight(page, "Starter").click();
  const { dialog, field } = editor(page);
  await field.click();
  await field.fill("200");

  await expect(field).toBeInViewport();
  await expect(dialog.getByTestId("editor-hydration")).toBeInViewport();
  await expect(dialog.getByTestId("editor-hydration")).toHaveText("Hydration: 74%");
});

test("the hydration summary stays in view under the rows", async ({ page }) => {
  await expect(page.getByTestId("hydration")).toBeInViewport();
  await setWeight(page, "Starter", "200");
  await expect(page.getByTestId("hydration")).toBeInViewport();
  await expect(page.getByTestId("flour-total")).toHaveText("Flour: 625g");
});

test("has no horizontal overflow at 320px", async ({ page }) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
