import { expect, test, type Page } from "@playwright/test";
import { finger } from "./touch";

// Dragging the water in the hydration bar. The default recipe has 600g of flour and 75g of water in
// the starter: a percent is 6g, and with no water added it's at 13%.

/** The pixels a finger moves sideways before the drag starts counting. */
const SLOP = 6;

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

const water = (page: Page) => page.getByLabel("Water", { exact: true });
const hydration = (page: Page) => page.getByTestId("hydration");

/** Where the middle of the bar is, and how wide a percent of it is. */
const measure = async (page: Page) => {
  const bar = page.getByTestId("hydration-bar");
  await bar.scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await bar.boundingBox())!;

  return { x: x + width / 2, y: y + height / 2, percent: width / 100 };
};

/** Puts a finger on the bar. `to` slides it so that the water moves by `percents` from there. */
const grab = async (page: Page) => {
  const { x, y, percent } = await measure(page);
  const thumb = await finger(page);
  await thumb.down({ x, y });

  return {
    to: (percents: number) =>
      thumb.move({ x: x + Math.sign(percents) * SLOP + percents * percent, y }),
    up: thumb.up,
  };
};

const drag = async (page: Page, percents: number) => {
  const thumb = await grab(page);
  await thumb.to(percents);
  await thumb.up();
};

test("dragging the water sets the hydration by its weight", async ({ page }) => {
  await drag(page, 10);
  await expect(hydration(page)).toHaveText("83%");
  await expect(water(page)).toHaveValue("423");
  await expect(page.getByTestId("water-total")).toHaveText("Water: 498g");
  await expect(page.getByTestId("flour-total")).toHaveText("Flour: 600g");
  await expect(page.getByTestId("scale-weight").last()).toHaveText("1113g");

  await drag(page, -20);
  await expect(hydration(page)).toHaveText("63%");
  await expect(water(page)).toHaveValue("303");
});

test("dragging stops with no water and with the bar full", async ({ page }) => {
  await drag(page, -45);
  await drag(page, -45);
  await expect(hydration(page)).toHaveText("13%");
  await expect(water(page)).toHaveValue("0");
  await expect(page.getByTestId("water-total")).toHaveText("Water: 75g");

  await drag(page, 48);
  await drag(page, 48);
  await expect(hydration(page)).toHaveText("100%");
  await expect(water(page)).toHaveValue("525");
});

test("dragging back to the start returns the weight the water had", async ({ page }) => {
  const thumb = await grab(page);
  await thumb.to(10);
  await expect(water(page)).toHaveValue("423");
  // A tenth of a percent past the start, which rounds to it.
  await thumb.to(0.1);
  await thumb.up();

  // 73% would be 363g: the recipe's 360g (72.5%) comes back instead.
  await expect(water(page)).toHaveValue("360");
  await expect(hydration(page)).toHaveText("73%");
});

test("a typed hydration past the full bar doesn't jump when dragged", async ({ page }) => {
  await water(page).fill("645");
  await water(page).blur();
  await expect(hydration(page)).toHaveText("120%");

  await drag(page, -5);
  await expect(hydration(page)).toHaveText("115%");
});

test("a tap changes nothing", async ({ page }) => {
  const { x, y, percent } = await measure(page);
  await page.touchscreen.tap(x - 30 * percent, y);

  await expect(water(page)).toHaveValue("360");
});

test("a vertical swipe on the bar scrolls the page and leaves the water", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  const { x, y } = await measure(page);
  const scrolled = () => page.evaluate(() => window.scrollY);
  const before = await scrolled();

  // Upwards and a little sideways, as a thumb does.
  const thumb = await finger(page);
  await thumb.down({ x, y });
  await thumb.move({ x: x + 25, y: y - 250 }, { steps: 20, delay: 16 });
  await thumb.up();

  await expect.poll(scrolled).toBeGreaterThan(before);
  await expect(water(page)).toHaveValue("360");
});

test("a sideways drag doesn't scroll the page", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  const { x, y, percent } = await measure(page);
  const before = await page.evaluate(() => window.scrollY);

  const thumb = await finger(page);
  await thumb.down({ x, y });
  await thumb.move({ x: x + 20 * percent, y: y - 30 }, { steps: 20, delay: 16 });
  // Further up than sideways, once the drag has started.
  await thumb.move({ x: x + 20 * percent, y: y - 200 }, { steps: 20, delay: 16 });
  await thumb.up();

  await expect(hydration(page)).not.toHaveText("73%");
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

test("the keyboard moves the water too", async ({ page }) => {
  const slider = page.getByRole("slider", { name: "Hydration" });
  await expect(slider).toHaveAttribute("aria-valuetext", "73%");

  await slider.focus();
  await page.keyboard.press("ArrowRight");
  await expect(hydration(page)).toHaveText("74%");
  await expect(water(page)).toHaveValue("369");
  await page.keyboard.press("Home");
  await expect(water(page)).toHaveValue("0");
  await page.keyboard.press("End");
  await expect(water(page)).toHaveValue("525");
});
