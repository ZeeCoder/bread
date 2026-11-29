import { describe, expect, test } from "vitest";
import { defaultRecipe } from "@/recipe/default-recipe";
import { parseWeight, splitWeight, summarizeRecipe } from "@/recipe/recipe";

describe("splitWeight", () => {
  test.each([
    ["starter", { flour: 50, water: 50, salt: 0 }],
    ["flour", { flour: 100, water: 0, salt: 0 }],
    ["water", { flour: 0, water: 100, salt: 0 }],
    ["salt", { flour: 0, water: 0, salt: 100 }],
  ] as const)("100g of %s", (type, parts) => {
    expect(splitWeight({ type, weight: 100 })).toEqual(parts);
  });

  test("counts a starter's odd gram as water", () => {
    expect(splitWeight({ type: "starter", weight: 101 })).toEqual({
      flour: 50,
      water: 51,
      salt: 0,
    });
  });
});

describe("summarizeRecipe", () => {
  const summary = summarizeRecipe(defaultRecipe);

  test("totals the flour and water of the default recipe", () => {
    expect(summary.flour).toBe(600);
    expect(summary.water).toBe(435);
    expect(summary.hydration).toBe(73);
  });

  test("adds up the scale weight in order", () => {
    expect(summary.rows.map((row) => row.scaleWeight)).toEqual([150, 525, 600, 675, 690, 1050]);
  });

  test("gives each ingredient's baker's percentage", () => {
    expect(summary.rows.map((row) => row.percentage)).toEqual([25, 62.5, 12.5, 12.5, 2.5, 60]);
  });

  test("has no percentages or hydration without flour", () => {
    const water = summarizeRecipe(
      defaultRecipe.filter((ingredient) => ingredient.type === "water"),
    );

    expect(water.hydration).toBeNull();
    expect(water.rows[0].percentage).toBeNull();
    expect(water.rows[0].scaleWeight).toBe(360);
  });

  test("handles an empty recipe", () => {
    expect(summarizeRecipe([])).toEqual({ rows: [], flour: 0, water: 0, hydration: null });
  });
});

describe("parseWeight", () => {
  test.each([
    ["420", 420],
    ["", 0],
    ["abc", 0],
    ["-5", 0],
    ["0", 0],
  ])("reads %j as %i", (value, weight) => {
    expect(parseWeight(value)).toBe(weight);
  });
});
