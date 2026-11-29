import { expect, test, type Page } from "@playwright/test";
import { finger } from "./touch";

// The weight editor (task 021). The default recipe's water is 360g.

const SHOTS = "e2e/artifacts/editor";

const flick = async (page: Page, testId: string, by: number) => {
  const box = (await page.getByTestId(testId).boundingBox())!;
  const y = box.y + box.height / 2;
  const x = box.x + box.width / 2 - by / 2;
  const thumb = await finger(page);
  await thumb.down({ x, y });
  // Fast: 8 steps of 16ms.
  await thumb.move({ x: x + by, y }, { steps: 8, delay: 16 });
  await thumb.up();
};

test.describe("ruler sheet", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("tapping a weight opens the sheet; a flick glides on", async ({ page }) => {
    await page.getByRole("button", { name: "Water", exact: true }).tap();
    const field = page.getByRole("dialog").getByRole("textbox");
    await expect(field).toHaveValue("360");
    await page.screenshot({ path: `${SHOTS}/sheet-open.png` });

    await flick(page, "ruler", -160);
    const atRelease = Number(await field.inputValue());
    await page.waitForTimeout(800);
    const settled = Number(await field.inputValue());
    expect(settled).toBeGreaterThan(atRelease);
    await page.screenshot({ path: `${SHOTS}/sheet-flicked.png` });
  });

  test("the exact grams can be typed", async ({ page }) => {
    await page.getByRole("button", { name: "Water", exact: true }).tap();
    const field = page.getByRole("dialog").getByRole("textbox");
    await field.tap();
    await field.pressSequentially("412");
    await expect(field).toHaveValue("412");
    await expect(page.getByTestId("editor-hydration")).toHaveText("Hydration: 81%");
    await page.screenshot({ path: `${SHOTS}/sheet-typed.png` });
    await page.getByRole("button", { name: "Done" }).tap();
    await expect(page.getByTestId("water-total")).toHaveText("Water: 487g");
  });
});

test.describe("ruler sheet, without touch", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("the ruler takes the arrow and page keys", async ({ page }) => {
    await page.getByRole("button", { name: "Salt", exact: true }).tap();
    const dialog = page.getByRole("dialog");
    const field = dialog.getByRole("textbox");
    const ruler = dialog.getByRole("slider", { name: "Salt" });
    await expect(ruler).toHaveAttribute("aria-valuetext", "15 g");

    await ruler.focus();
    await page.keyboard.press("ArrowRight");
    await expect(field).toHaveValue("16");
    await page.keyboard.press("PageUp");
    await expect(field).toHaveValue("26");
    await page.keyboard.press("ArrowLeft");
    await expect(field).toHaveValue("25");
    await page.keyboard.press("Home");
    await expect(field).toHaveValue("0");
    await page.keyboard.press("ArrowDown");
    await expect(field).toHaveValue("0");
  });

  test("− and + move a gram; the sheet closes with Escape too", async ({ page }) => {
    await page.getByRole("button", { name: "Salt", exact: true }).tap();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "A gram more" }).tap();
    await dialog.getByRole("button", { name: "A gram more" }).tap();
    await dialog.getByRole("button", { name: "A gram less" }).tap();
    await expect(dialog.getByRole("textbox")).toHaveValue("16");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("button", { name: "Salt", exact: true })).toHaveText("16");
  });

  test("it reads in Hungarian", async ({ page }) => {
    await page.getByRole("button", { name: "Switch language to HU" }).tap();
    await page.getByRole("button", { name: "Víz", exact: true }).tap();
    await expect(page.getByRole("dialog")).toContainText("Hidratáció: 73%");
    await expect(page.getByRole("button", { name: "Kész" })).toBeVisible();
  });
});
