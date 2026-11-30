import { waterForHydration, type Recipe } from "@/recipe/recipe";

export type RecipeAction =
  | { type: "setWeight"; id: number; weight: number }
  | { type: "setHydration"; hydration: number }
  | { type: "rename"; id: number; name: string }
  | { type: "addFlour" }
  | { type: "removeIngredient"; id: number }
  /** Puts an ingredient at index `to`, counted in the recipe it ends up in. */
  | { type: "move"; id: number; to: number }
  | { type: "multiply"; multiplier: number };

export const recipeReducer = (recipe: Recipe, action: RecipeAction): Recipe => {
  switch (action.type) {
    case "setWeight":
      return recipe.map((ingredient) =>
        ingredient.id === action.id ? { ...ingredient, weight: action.weight } : ingredient,
      );
    case "rename":
      return recipe.map((ingredient) =>
        ingredient.id === action.id ? { ...ingredient, name: action.name } : ingredient,
      );
    case "setHydration": {
      // Only the water changes: the flours, the starter and the salt stay as they are.
      const weight = waterForHydration(recipe, action.hydration);
      if (weight === null) return recipe;

      return recipe.map((ingredient) =>
        ingredient.type === "water" ? { ...ingredient, weight } : ingredient,
      );
    }
    case "addFlour": {
      const id = Math.max(0, ...recipe.map((ingredient) => ingredient.id)) + 1;
      // It joins the other flours, after the last of them, wherever they were moved (decision 020,
      // task 009). With none left, it goes before the salt and the water.
      const lastFlour = recipe.findLastIndex(({ type }) => type === "flour");
      const saltOrWater = recipe.findIndex(({ type }) => type === "salt" || type === "water");
      const at =
        lastFlour !== -1 ? lastFlour + 1 : saltOrWater !== -1 ? saltOrWater : recipe.length;

      return recipe.toSpliced(at, 0, {
        id,
        type: "flour",
        label: "flour",
        weight: 0,
      });
    }
    case "removeIngredient":
      return recipe.filter((ingredient) => ingredient.id !== action.id);
    case "move": {
      const from = recipe.findIndex((ingredient) => ingredient.id === action.id);
      const to = Math.min(Math.max(0, action.to), recipe.length - 1);
      if (from === -1 || from === to) return recipe;

      return recipe.toSpliced(from, 1).toSpliced(to, 0, recipe[from]);
    }
    case "multiply":
      return recipe.map((ingredient) => ({
        ...ingredient,
        weight: ingredient.weight * action.multiplier,
      }));
  }
};
