import type { Page } from "@playwright/test";

type Point = { x: number; y: number };

/**
 * One finger on the screen, as real touch input (Chromium only), so that the page's `touch-action`
 * applies: with Playwright's mouse nothing would ever scroll.
 */
export const finger = async (page: Page) => {
  const session = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", points: Point[]) =>
    session.send("Input.dispatchTouchEvent", { type, touchPoints: points });
  let at: Point = { x: 0, y: 0 };

  return {
    down: async (point: Point) => {
      at = point;
      await touch("touchStart", [at]);
    },
    /** Slides in a straight line, `delay` ms between steps. */
    move: async (to: Point, { steps = 10, delay = 0 } = {}) => {
      const from = at;
      for (let step = 1; step <= steps; step++) {
        at = {
          x: from.x + ((to.x - from.x) * step) / steps,
          y: from.y + ((to.y - from.y) * step) / steps,
        };
        await touch("touchMove", [at]);
        if (delay) await page.waitForTimeout(delay);
      }
    },
    up: () => touch("touchEnd", []),
  };
};
