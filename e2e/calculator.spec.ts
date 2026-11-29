import { expect, test } from "@playwright/test";
import { editor, setWeight, weight } from "./weights";

// Default recipe: flour 75 (starter) + 375 + 75 + 75 = 600g,
// water 75 (starter) + 360 = 435g → 72.5% → 73% hydration.

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("shows the default recipe with totals", async ({ page }) => {
  const rows = page.getByTestId("ingredient");
  await expect(rows).toHaveCount(6);

  await expect(page.getByTestId("scale-weight")).toHaveText([
    "150g",
    "525g",
    "600g",
    "675g",
    "690g",
    "1050g",
  ]);
  await expect(page.getByTestId("hydration")).toHaveText("73%");
  await expect(page.getByTestId("water-total")).toHaveText("Water: 435g");
  await expect(page.getByTestId("flour-total")).toHaveText("Flour: 600g");
});

test("editing an ingredient updates the totals", async ({ page }) => {
  await setWeight(page, "Water", "420");

  await expect(page.getByTestId("water-total")).toHaveText("Water: 495g");
  await expect(page.getByTestId("hydration")).toHaveText("83%");
  await expect(page.getByTestId("scale-weight").last()).toHaveText("1110g");
});

test("splits starter weight evenly into flour and water", async ({ page }) => {
  await setWeight(page, "Starter", "101");

  // 50g flour + 51g water
  await expect(page.getByTestId("flour-total")).toHaveText("Flour: 575g");
  await expect(page.getByTestId("water-total")).toHaveText("Water: 411g");
});

test("multipliers scale the whole recipe", async ({ page }) => {
  await page.getByRole("button", { name: "Multiply by 2" }).click();
  await expect(page.getByTestId("flour-total")).toHaveText("Flour: 1200g");
  await expect(page.getByTestId("water-total")).toHaveText("Water: 870g");
  await expect(page.getByTestId("hydration")).toHaveText("73%");

  await page.getByRole("button", { name: "Multiply by 0.5" }).click();
  await expect(page.getByTestId("flour-total")).toHaveText("Flour: 600g");
});

test("scaling down and back up returns the weights", async ({ page }) => {
  const values = () => page.getByTestId("weight").allTextContents();
  const click = (multiplier: number) =>
    page.getByRole("button", { name: `Multiply by ${multiplier}` }).click();
  const original = ["150", "375", "75", "75", "15", "360"];

  await click(0.25);
  await expect.poll(values).toEqual(["38", "94", "19", "19", "4", "90"]);
  await expect(page.getByTestId("flour-total")).toHaveText("Flour: 150g");
  await expect(page.getByTestId("hydration")).toHaveText("73%");

  await click(2);
  await click(2);
  await expect.poll(values).toEqual(original);

  await click(0.5);
  await click(2);
  await expect.poll(values).toEqual(original);
});

test("weight fields take digits only", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await weight(page, "Salt").click();
  const salt = editor(page).field;
  await expect(salt).toHaveAttribute("inputmode", "numeric");

  // Focusing selects the weight. A refused key leaves both alone, so a digit then replaces it.
  await salt.focus();
  await page.keyboard.press(".");
  await expect(salt).toHaveValue("15");
  await page.keyboard.press("2");
  await expect(salt).toHaveValue("2");

  await page.keyboard.type(".,-+e 5");
  await expect(salt).toHaveValue("25");

  const paste = async (text: string) => {
    await page.evaluate((value) => navigator.clipboard.writeText(value), text);
    await salt.selectText();
    await page.keyboard.press("ControlOrMeta+V");
  };
  await paste("1,5");
  await expect(salt).toHaveValue("25");
  await expect(page.getByTestId("scale-weight").nth(4)).toHaveText("700g");
  await paste("18");
  await expect(salt).toHaveValue("18");
  await expect(page.getByTestId("scale-weight").nth(4)).toHaveText("693g");
});

test("a weight of zero shows 0, and an emptied field stays empty until left", async ({ page }) => {
  await weight(page, "Salt").click();
  const salt = editor(page).field;

  await salt.focus();
  await page.keyboard.press("Backspace");
  await expect(salt).toHaveValue("");
  await expect(page.getByTestId("scale-weight").nth(4)).toHaveText("675g");
  await page.keyboard.type("18");
  await expect(salt).toHaveValue("18");

  await salt.fill("");
  await salt.blur();
  await expect(salt).toHaveValue("0");

  // Typing on from a 0 leaves no leading zero.
  await salt.focus();
  await page.keyboard.press("End");
  await page.keyboard.type("5");
  await expect(salt).toHaveValue("5");

  await page.getByRole("button", { name: "Done" }).click();
  await expect(weight(page, "Salt")).toHaveText("5");
  await page.getByRole("button", { name: "Add Flour" }).click();
  await expect(weight(page, "Flour")).toHaveText("0");
});

test("flours can be added and removed", async ({ page }) => {
  const rows = page.getByTestId("ingredient");

  await page.getByRole("button", { name: "Remove Rye Flour" }).click();
  await expect(rows).toHaveCount(5);
  await expect(page.getByTestId("flour-total")).toHaveText("Flour: 525g");

  await page.getByRole("button", { name: "Add Flour" }).click();
  await expect(rows).toHaveCount(6);
  await setWeight(page, "Flour", "100");
  await expect(page.getByTestId("flour-total")).toHaveText("Flour: 625g");
});

test("an added flour joins the other flours, before salt and water", async ({ page }) => {
  await page.getByRole("button", { name: "Add Flour" }).click();
  await setWeight(page, "Flour", "100");

  await expect(page.getByTestId("ingredient").locator("label")).toHaveText([
    "Starter",
    "Plain Flour",
    "Rye Flour",
    "Wholemeal Flour",
    "Flour",
    "Salt",
    "Water",
  ]);
  await expect(page.getByTestId("scale-weight")).toHaveText([
    "150g",
    "525g",
    "600g",
    "675g",
    "775g",
    "790g",
    "1150g",
  ]);
});

test("added flours are edited and removed independently", async ({ page }) => {
  const add = page.getByRole("button", { name: "Add Flour" });

  await add.click();
  await add.click();
  await setWeight(page, "Flour", "10", 0);
  await setWeight(page, "Flour", "20", 1);
  await expect(page.getByTestId("flour-total")).toHaveText("Flour: 630g");

  await page.getByRole("button", { name: "Remove Flour", exact: true }).first().click();
  await add.click();
  await setWeight(page, "Flour", "5", 1);
  await expect(page.getByTestId("flour-total")).toHaveText("Flour: 625g");
});

test("ingredient rows line up", async ({ page }) => {
  // A long weight in one row must not shift its columns away from the others.
  await setWeight(page, "Water", "99999");

  const edges = (selector: string) =>
    page.locator(`[data-testid=ingredient] ${selector}`).evaluateAll((elements) => {
      const boxes = elements.map((element) => element.getBoundingClientRect());
      return {
        left: [...new Set(boxes.map((box) => Math.round(box.left)))],
        right: [...new Set(boxes.map((box) => Math.round(box.right)))],
      };
    });

  const weights = await edges("[data-testid=weight]");
  expect(weights.left).toHaveLength(1);
  expect(weights.right).toHaveLength(1);
  expect((await edges("[data-testid=scale-weight]")).right).toHaveLength(1);
  expect((await edges("[data-testid=percentage]")).right).toHaveLength(1);
  expect((await edges("button[aria-label^=Remove]")).left).toHaveLength(1);
});

test("language toggle translates and persists across reloads", async ({ page }) => {
  await page.getByRole("button", { name: "Switch language to HU" }).click();

  await expect(page.getByRole("heading", { name: "Kapcsolat" })).toBeVisible();
  await expect(page.getByTestId("water-total")).toHaveText("Víz: 435g");

  await page.reload();
  await expect(page.getByRole("heading", { name: "Kapcsolat" })).toBeVisible();

  await page.getByRole("button", { name: "Switch language to EN" }).click();
  await expect(page.getByRole("heading", { name: "Contact" })).toBeVisible();
});

test("has no horizontal overflow", async ({ page }) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
