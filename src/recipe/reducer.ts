import { waterForHydration, type Recipe } from "@/recipe/recipe";

export type RecipeAction =
  | { type: "setWeight"; id: number; weight: number }
  | { type: "setHydration"; hydration: number }
  | { type: "rename"; id: number; name: string }
  | { type: "addFlour" }
  | { type: "removeIngredient"; id: number }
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
      // It joins the other flours, which are weighed before the salt and the water (decision 020).
      const next = recipe.findIndex(({ type }) => type === "salt" || type === "water");

      return recipe.toSpliced(next === -1 ? recipe.length : next, 0, {
        id,
        type: "flour",
        label: "flour",
        weight: 0,
      });
    }
    case "removeIngredient":
      return recipe.filter((ingredient) => ingredient.id !== action.id);
    case "multiply":
      return recipe.map((ingredient) => ({
        ...ingredient,
        weight: ingredient.weight * action.multiplier,
      }));
  }
};
