import { test } from "@playwright/test";

// Captures screenshots and a video walkthrough into e2e/artifacts/<project>/.
// Run with `pnpm screenshots`. Not a correctness test; see calculator.spec.ts.

test.use({ video: { mode: "on", size: { width: 1280, height: 900 } } });

test("walkthrough", async ({ page }, testInfo) => {
  const dir = `e2e/artifacts/${testInfo.project.name}`;
  const shot = (name: string) => page.screenshot({ path: `${dir}/${name}.png`, fullPage: true });
  const pause = () => page.waitForTimeout(600);

  await page.goto("/");
  await pause();
  await shot("01-default");

  await page.getByLabel("Water", { exact: true }).fill("420");
  await pause();
  await shot("02-edited-water");

  await page.getByRole("button", { name: "Multiply by 2" }).click();
  await pause();
  await shot("03-doubled");

  await page.getByRole("button", { name: "Remove Rye Flour" }).click();
  await pause();
  await page.getByRole("button", { name: "Add Flour" }).click();
  await page.getByTestId("ingredient").last().getByRole("spinbutton").fill("150");
  await pause();
  await shot("04-flour-swapped");

  await page.getByRole("button", { name: "Switch language to HU" }).click();
  await pause();
  await shot("05-hungarian");

  const video = page.video();
  await page.close();
  await video?.saveAs(`${dir}/walkthrough.webm`);
});
