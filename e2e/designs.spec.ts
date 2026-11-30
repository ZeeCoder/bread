import { expect, test } from "@playwright/test";
import { finger } from "./touch";
import { editor, setWeight, weight } from "./weights";

// The redesign prototypes (task 015): each one does what the app does, and keeps the phone rules
// of decision 008. Run alone; it also writes screenshots to e2e/artifacts/designs/.

const DESIGNS = ["clean", "bold", "wild"] as const;
const SLOP = 6;

for (const design of DESIGNS) {
  test.describe(design, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(`/?design=${design}`);
    });

    test("does the maths", async ({ page }) => {
      await expect(page.getByTestId("ingredient")).toHaveCount(6);
      await expect(page.getByTestId("scale-weight")).toHaveText(
        ["150g", "525g", "600g", "675g", "690g", "1050g"].map((t) => new RegExp(t)),
      );
      await expect(page.getByTestId("percentage")).toHaveText([
        "25%",
        "62.5%",
        "12.5%",
        "12.5%",
        "2.5%",
        "60%",
      ]);
      await expect(page.getByTestId("hydration")).toHaveText("73%");
      await expect(page.getByTestId("water-total")).toContainText("435g");
      await expect(page.getByTestId("flour-total")).toContainText("600g");

      await setWeight(page, "Water", "420");
      await expect(page.getByTestId("hydration")).toHaveText("83%");

      await page.getByRole("button", { name: "Multiply by 2" }).click();
      await expect(page.getByTestId("flour-total")).toContainText("1200g");
      await page.getByRole("button", { name: "Multiply by 0.5" }).click();
      await expect(page.getByTestId("flour-total")).toContainText("600g");
    });

    test("removes and adds flour", async ({ page }) => {
      const remove = page.getByRole("button", { name: "Remove Rye Flour" });
      if (!(await remove.isVisible())) await weight(page, "Rye Flour").click();
      await remove.click();
      await expect(page.getByTestId("ingredient")).toHaveCount(5);
      await expect(page.getByTestId("flour-total")).toContainText("525g");
      await page.getByRole("button", { name: "Add Flour" }).click();
      await setWeight(page, "Flour", "100");
      await expect(page.getByTestId("flour-total")).toContainText("625g");
    });

    test("dragging sets the hydration", async ({ page }) => {
      const bar = page.getByTestId("hydration-bar");
      await bar.scrollIntoViewIfNeeded();
      const box = (await bar.boundingBox())!;
      const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      const thumb = await finger(page);
      await thumb.down(at);
      if (design === "wild") await thumb.move({ x: at.x, y: at.y - SLOP - 40 });
      else await thumb.move({ x: at.x + SLOP + (box.width / 100) * 10, y: at.y });
      await thumb.up();
      await expect(page.getByTestId("hydration")).toHaveText("83%");
      await expect(weight(page, "Water")).toHaveText("423");
    });

    test.describe("at 320px", () => {
      test.use({ viewport: { width: 320, height: 640 } });

      test("keeps the phone rules", async ({ page }) => {
        const tooSmall = await page.locator("button, a").evaluateAll((elements) =>
          elements
            .map((element) => {
              const { width, height } = element.getBoundingClientRect();
              return {
                name: element.getAttribute("aria-label") ?? element.textContent,
                width,
                height,
              };
            })
            .filter(({ width, height }) => width < 43.5 || height < 43.5),
        );
        expect(tooSmall).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          320,
        );

        await setWeight(page, "Plain Flour", "12345");
        const clipped = await page
          .getByTestId("weight")
          .evaluateAll((elements) =>
            elements.filter((e) => e.scrollWidth > e.clientWidth).map((e) => e.outerHTML),
          );
        expect(clipped).toEqual([]);

        await page.mouse.wheel(0, 300);
        await expect(page.getByTestId("hydration").last()).toBeInViewport();
      });
    });

    test("screenshots", async ({ page }) => {
      const dir = "e2e/artifacts/designs";
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${dir}/${design}-1-top.png` });
      await page.screenshot({ path: `${dir}/${design}-full.png`, fullPage: true });
      await page.mouse.wheel(0, 2000);
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${dir}/${design}-2-bottom.png` });
      await weight(page, "Plain Flour").click();
      await expect(editor(page).dialog).toBeVisible();
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${dir}/${design}-3-editor.png` });
      await page.keyboard.press("Escape");
      await page.getByRole("button", { name: "Switch language to HU" }).click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${dir}/${design}-4-hungarian.png` });
      await page.setViewportSize({ width: 320, height: 640 });
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${dir}/${design}-5-320-hungarian.png`, fullPage: true });
    });
  });
}
