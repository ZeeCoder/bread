import { test } from "@playwright/test";
import { finger } from "./touch";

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

    await page.getByLabel("Water", { exact: true }).fill("420");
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

    await page.getByRole("button", { name: "Remove Rye Flour" }).click();
    await pause();
    await page.getByRole("button", { name: "Add Flour" }).click();
    await page.getByLabel("Flour", { exact: true }).fill("150");
    await pause();
    await shot("04-flour-swapped");

    await page.getByRole("button", { name: "Switch language to HU" }).click();
    await pause();
    await shot("05-hungarian");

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
