import { test } from "@playwright/test";
import { finger } from "./touch";
import { editor, weight, removeFlour } from "./weights";

// Captures screenshots and a video walkthrough into e2e/artifacts/<project>/.
// Run with `pnpm screenshots`. Not a correctness test; see calculator.spec.ts.

// The walkthrough records itself, at the size of each project's viewport. Tracing has to be off:
// it records the page too, scaled to fit 800×800, and its size would win.
test.use({ video: "off", trace: "off" });

// The same steps twice: a full-page screenshot resizes the page for a moment, which would flash in
// the video.
for (const capture of ["screenshots", "video"] as const) {
  test(`walkthrough ${capture}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "a desktop only gets the open-on-phone screen");
    const dir = `e2e/artifacts/${testInfo.project.name}`;
    const shot = async (name: string) => {
      if (capture === "screenshots") {
        await page.screenshot({ path: `${dir}/${name}.png`, fullPage: true });
      }
    };
    const pause = () => page.waitForTimeout(600);

    if (capture === "video") {
      await page.screencast.start({ path: `${dir}/walkthrough.webm`, size: page.viewportSize()! });
    }
    await page.goto("/");
    await pause();
    await shot("01-default");

    // The weight editor: a flick on the ruler, then the grams typed.
    await weight(page, "Water").click();
    await pause();
    await shot("02-editor");
    const ruler = (await page.getByTestId("ruler").boundingBox())!;
    const flick = await finger(page);
    const middle = { x: ruler.x + ruler.width * 0.7, y: ruler.y + ruler.height / 2 };
    await flick.down(middle);
    await flick.move({ x: ruler.x + ruler.width * 0.3, y: middle.y }, { steps: 8, delay: 16 });
    await flick.up();
    await page.waitForTimeout(1200);
    await shot("02-editor-flicked");
    await editor(page).field.fill("420");
    await pause();
    await shot("02-editor-typed");
    await page.getByRole("button", { name: "Done" }).click();
    await pause();
    await shot("02-edited-water");

    // Slowly enough to follow in the video: down to no added water, then up again.
    const bar = page.getByTestId("hydration-bar");
    await bar.scrollIntoViewIfNeeded();
    const { x, y, width, height } = (await bar.boundingBox())!;
    const start = { x: x + width * 0.8, y: y + height / 2 };
    const thumb = await finger(page);
    await thumb.down(start);
    await thumb.move({ x: x + width * 0.05, y: start.y }, { steps: 40, delay: 40 });
    await pause();
    await shot("02-dragged-dry");
    await thumb.move({ x: start.x - width * 0.08, y: start.y }, { steps: 40, delay: 40 });
    await thumb.up();
    await pause();
    await shot("02-dragged-water");

    await page.getByRole("button", { name: "Multiply by 2" }).click();
    await pause();
    await shot("03-doubled");

    await removeFlour(page, "Rye Flour");
    await pause();
    await page.getByRole("button", { name: "Add Flour" }).click();
    await weight(page, "Flour").click();
    await editor(page).name.fill("Spelt");
    await pause();
    await shot("04-flour-renamed");
    await editor(page).field.fill("150");
    await editor(page).dialog.getByRole("button", { name: "Done" }).click();
    await pause();
    await shot("04-flour-swapped");

    // Pressing and holding the salt's row, then dragging it up slowly, held halfway (task 009).
    // The grip on the left drags at once.
    await page.evaluate(() => window.scrollTo(0, 0));
    const row = async (label: string) => {
      const box = (await page
        .getByTestId("ingredient")
        .getByText(label, { exact: true })
        .boundingBox())!;
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    };
    const salt = await row("Salt");
    const plain = await row("Plain Flour");
    const drag = await finger(page);
    await drag.down(salt);
    await page.waitForTimeout(600);
    await drag.move({ x: salt.x, y: plain.y - 10 }, { steps: 30, delay: 30 });
    await pause();
    // A viewport screenshot: a full-page one would resize the page mid-drag.
    if (capture === "screenshots") await page.screenshot({ path: `${dir}/05-dragging.png` });
    await drag.up();
    await pause();
    await shot("05-reordered");

    await page.getByRole("button", { name: "Switch language to HU" }).click();
    await pause();
    await shot("06-hungarian");

    if (capture === "video") await page.screencast.stop();
  });
}

test("open on your phone", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "only a desktop gets it");
  const dir = `e2e/artifacts/${testInfo.project.name}`;

  await page.goto("/");
  await page.screenshot({ path: `${dir}/01-open-on-phone.png` });
  await page.getByRole("button", { name: "Switch language to HU" }).click();
  await page.screenshot({ path: `${dir}/02-open-on-phone-hungarian.png` });
});
