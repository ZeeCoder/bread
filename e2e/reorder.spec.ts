import { expect, test, type Page } from "@playwright/test";
import { finger } from "./touch";
import { setWeight } from "./weights";

// Reordering the ingredients by dragging their grip (task 009). Default recipe, in order:
// Starter 150, Plain Flour 375, Rye Flour 75, Wholemeal Flour 75, Salt 15, Water 360.

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

const labels = (page: Page) => page.getByTestId("ingredient").locator("label").allTextContents();
const handle = (page: Page, label: string) =>
  page.getByRole("button", { name: `Move ${label}`, exact: true });

/** The middle of an element on the screen. */
const middle = async (page: Page, label: string) => {
  const { x, y, width, height } = (await handle(page, label).boundingBox())!;
  return { x: x + width / 2, y: y + height / 2 };
};

test("a row dragged by touch moves, and the scale weights follow", async ({ page }) => {
  const from = await middle(page, "Water");
  const to = await middle(page, "Plain Flour");
  const thumb = await finger(page);
  await thumb.down(from);
  // A little past the middle of Plain Flour's row: it lands in its place.
  await thumb.move({ x: from.x, y: to.y - 10 }, { steps: 20 });
  await thumb.up();

  await expect
    .poll(() => labels(page))
    .toEqual(["Starter", "Water", "Plain Flour", "Rye Flour", "Wholemeal Flour", "Salt"]);
  await expect(page.getByTestId("scale-weight")).toHaveText([
    "150g",
    "510g",
    "885g",
    "960g",
    "1035g",
    "1050g",
  ]);
  await expect(page.getByTestId("hydration")).toHaveText("73%");
});

test("the page doesn't scroll while dragging", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 500 });
  const from = await middle(page, "Starter");
  const thumb = await finger(page);
  await thumb.down(from);
  await thumb.move({ x: from.x, y: from.y + 140 }, { steps: 20 });
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await thumb.up();

  expect((await labels(page)).indexOf("Starter")).toBeGreaterThan(0);
});

test("a row dragged with a mouse moves", async ({ page }) => {
  const from = await middle(page, "Starter");
  const to = await middle(page, "Salt");
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x, to.y + 10, { steps: 20 });
  await page.mouse.up();

  await expect
    .poll(() => labels(page))
    .toEqual(["Plain Flour", "Rye Flour", "Wholemeal Flour", "Salt", "Starter", "Water"]);
});

test("a row stays when let go in its own place", async ({ page }) => {
  const from = await middle(page, "Rye Flour");
  const thumb = await finger(page);
  await thumb.down(from);
  await thumb.move({ x: from.x, y: from.y + 20 }, { steps: 5 });
  await thumb.up();

  await expect
    .poll(() => labels(page))
    .toEqual(["Starter", "Plain Flour", "Rye Flour", "Wholemeal Flour", "Salt", "Water"]);
});

test("arrow keys on the grip move the row", async ({ page }) => {
  await handle(page, "Salt").focus();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  await expect
    .poll(() => labels(page))
    .toEqual(["Starter", "Plain Flour", "Salt", "Rye Flour", "Wholemeal Flour", "Water"]);

  await expect(handle(page, "Salt")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect
    .poll(() => labels(page))
    .toEqual(["Starter", "Plain Flour", "Rye Flour", "Salt", "Wholemeal Flour", "Water"]);
});

test("a moved row keeps its weight, and a new flour still joins the flours", async ({ page }) => {
  await handle(page, "Water").focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowUp");
  await setWeight(page, "Water", "400");
  await page.getByRole("button", { name: "Add Flour" }).click();

  await expect
    .poll(() => labels(page))
    .toEqual(["Water", "Starter", "Plain Flour", "Rye Flour", "Wholemeal Flour", "Flour", "Salt"]);
  await expect(page.getByTestId("weight").first()).toHaveText("400");
});

/** The middle of a row's name, away from its grip and its weight. */
const rowMiddle = async (page: Page, label: string) => {
  const box = (await page
    .getByTestId("ingredient")
    .filter({ has: page.locator("label", { hasText: new RegExp(`^${label}$`) }) })
    .locator("label")
    .boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

/** Longer than the press that starts a drag (`HOLD` in use-reorder.ts). */
const HOLD = 600;

test("a row pressed and held is dragged by touch", async ({ page }) => {
  const from = await rowMiddle(page, "Water");
  const to = await rowMiddle(page, "Rye Flour");
  const thumb = await finger(page);
  await thumb.down(from);
  await page.waitForTimeout(HOLD);
  await expect(page.getByTestId("ingredient").last()).toHaveClass(/shadow-lg/);
  await thumb.move({ x: from.x, y: to.y - 10 }, { steps: 20 });
  await thumb.up();

  await expect
    .poll(() => labels(page))
    .toEqual(["Starter", "Plain Flour", "Water", "Rye Flour", "Wholemeal Flour", "Salt"]);
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("a weight held and let go in place doesn't open its editor", async ({ page }) => {
  const { x, y, width, height } = (await page.getByTestId("weight").first().boundingBox())!;
  const thumb = await finger(page);
  await thumb.down({ x: x + width / 2, y: y + height / 2 });
  await page.waitForTimeout(HOLD);
  await thumb.up();
  await page.waitForTimeout(300);

  await expect(page.getByRole("dialog")).toBeHidden();
  expect(await labels(page)).toEqual([
    "Starter",
    "Plain Flour",
    "Rye Flour",
    "Wholemeal Flour",
    "Salt",
    "Water",
  ]);

  // A tap still opens it.
  await page.getByTestId("weight").first().tap();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("a quick swipe on a row scrolls the page instead", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 500 });
  const from = await rowMiddle(page, "Salt");
  const thumb = await finger(page);
  await thumb.down(from);
  await thumb.move({ x: from.x, y: from.y - 200 }, { steps: 10 });
  await thumb.up();

  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  expect((await labels(page)).indexOf("Salt")).toBe(4);
});

test("a row pressed and held is dragged with a mouse", async ({ page }) => {
  const from = await rowMiddle(page, "Starter");
  const to = await rowMiddle(page, "Plain Flour");
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.waitForTimeout(HOLD);
  await page.mouse.move(from.x, to.y + 10, { steps: 10 });
  await page.mouse.up();

  await expect.poll(() => labels(page)).toEqual(expect.arrayContaining(["Plain Flour"]));
  expect((await labels(page)).slice(0, 2)).toEqual(["Plain Flour", "Starter"]);
});

test("the page doesn't scroll while a held row is dragged", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 500 });
  const from = await rowMiddle(page, "Starter");
  const thumb = await finger(page);
  await thumb.down(from);
  await page.waitForTimeout(HOLD);
  await thumb.move({ x: from.x, y: from.y + 140 }, { steps: 20 });
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await thumb.up();

  expect((await labels(page)).indexOf("Starter")).toBeGreaterThan(0);
});
