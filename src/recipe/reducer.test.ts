import { describe, expect, test } from "vitest";
import { defaultRecipe } from "@/recipe/default-recipe";
import { summarizeRecipe, type Recipe } from "@/recipe/recipe";
import { recipeReducer } from "@/recipe/reducer";

const weights = (recipe: Recipe) => recipe.map((ingredient) => ingredient.weight);
const ids = (recipe: Recipe) => recipe.map((ingredient) => ingredient.id);

describe("recipeReducer", () => {
  test("sets one ingredient's weight", () => {
    const recipe = recipeReducer(defaultRecipe, { type: "setWeight", id: 6, weight: 420 });

    expect(weights(recipe)).toEqual([150, 375, 75, 75, 15, 420]);
  });

  test("renames one ingredient, keeping its label", () => {
    const recipe = recipeReducer(defaultRecipe, { type: "rename", id: 3, name: "Spelt" });

    expect(recipe[2]).toEqual({
      id: 3,
      type: "flour",
      label: "ryeFlour",
      name: "Spelt",
      weight: 75,
    });
    expect(recipe.filter(({ name }) => name !== undefined)).toHaveLength(1);
  });

  test("sets the hydration by changing the water alone", () => {
    const recipe = recipeReducer(defaultRecipe, { type: "setHydration", hydration: 80 });

    expect(weights(recipe)).toEqual([150, 375, 75, 75, 15, 405]);
    expect(summarizeRecipe(recipe).hydration).toBe(80);
  });

  test("leaves a recipe without flour as it is when setting the hydration", () => {
    const water = defaultRecipe.filter((ingredient) => ingredient.type === "water");

    expect(recipeReducer(water, { type: "setHydration", hydration: 80 })).toBe(water);
  });

  test("adds an empty flour after the other flours", () => {
    const recipe = recipeReducer(defaultRecipe, { type: "addFlour" });

    expect(ids(recipe)).toEqual([1, 2, 3, 4, 7, 5, 6]);
    expect(recipe[4]).toEqual({ id: 7, type: "flour", label: "flour", weight: 0 });
  });

  test("adds a flour before the salt and water when no flour is left", () => {
    const without = defaultRecipe.filter((ingredient) => ingredient.type !== "flour");
    const recipe = recipeReducer(without, { type: "addFlour" });

    expect(ids(recipe)).toEqual([1, 7, 5, 6]);
  });

  test("keeps ids unique across adding and removing", () => {
    let recipe = recipeReducer(defaultRecipe, { type: "addFlour" });
    recipe = recipeReducer(recipe, { type: "addFlour" });
    recipe = recipeReducer(recipe, { type: "removeIngredient", id: 7 });
    recipe = recipeReducer(recipe, { type: "addFlour" });

    expect(ids(recipe)).toEqual([1, 2, 3, 4, 8, 9, 5, 6]);
  });

  test("removes an ingredient", () => {
    const recipe = recipeReducer(defaultRecipe, { type: "removeIngredient", id: 3 });

    expect(ids(recipe)).toEqual([1, 2, 4, 5, 6]);
  });

  test("multiplies every weight", () => {
    const recipe = recipeReducer(defaultRecipe, { type: "multiply", multiplier: 2 });

    expect(weights(recipe)).toEqual([300, 750, 150, 150, 30, 720]);
  });

  test.each([[[0.5, 2]], [[0.25, 2, 2]], [[1.5, 0.5, 0.25, 2, 2, 2, 0.5, 0.25, 2, 2]]])(
    "keeps the weights exact across multiplying by %j",
    (multipliers) => {
      const recipe = multipliers.reduce(
        (scaled, multiplier) => recipeReducer(scaled, { type: "multiply", multiplier }),
        defaultRecipe,
      );
      const product = multipliers.reduce((total, multiplier) => total * multiplier, 1);

      expect(weights(recipe)).toEqual(weights(defaultRecipe).map((weight) => weight * product));
    },
  );

  test("adds a flour after the last flour, wherever it was moved", () => {
    const moved = recipeReducer(defaultRecipe, { type: "move", id: 6, to: 0 });
    const recipe = recipeReducer(moved, { type: "addFlour" });

    expect(ids(recipe)).toEqual([6, 1, 2, 3, 4, 7, 5]);
  });

  test.each([
    [1, 3, [2, 3, 4, 1, 5, 6]],
    [6, 0, [6, 1, 2, 3, 4, 5]],
    [3, 1, [1, 3, 2, 4, 5, 6]],
    [6, 99, [1, 2, 3, 4, 5, 6]],
    [2, -1, [2, 1, 3, 4, 5, 6]],
  ])("moves ingredient %i to index %i", (id, to, order) => {
    const recipe = recipeReducer(defaultRecipe, { type: "move", id, to });

    expect(ids(recipe)).toEqual(order);
    expect(summarizeRecipe(recipe).hydration).toBe(summarizeRecipe(defaultRecipe).hydration);
  });

  test("leaves the recipe as it is when moving an ingredient to its own place", () => {
    expect(recipeReducer(defaultRecipe, { type: "move", id: 3, to: 2 })).toBe(defaultRecipe);
  });
});
