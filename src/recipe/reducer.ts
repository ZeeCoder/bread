import { splitWeight, type Ingredient, type Recipe } from "@/recipe/recipe";

export type RecipeAction =
  | { type: "setWeight"; id: number; weight: number }
  | { type: "addFlour" }
  | { type: "removeIngredient"; id: number }
  | { type: "multiply"; multiplier: number };

const multiplyWeight = (ingredient: Ingredient, multiplier: number): number => {
  if (ingredient.type === "starter") {
    // Flour rounds down and water up, so the starter's total stays close to the exact one.
    const { flour, water } = splitWeight(ingredient);
    return Math.floor(flour * multiplier) + Math.ceil(water * multiplier);
  }

  return Math.round(ingredient.weight * multiplier);
};

export const recipeReducer = (recipe: Recipe, action: RecipeAction): Recipe => {
  switch (action.type) {
    case "setWeight":
      return recipe.map((ingredient) =>
        ingredient.id === action.id ? { ...ingredient, weight: action.weight } : ingredient,
      );
    case "addFlour": {
      const id = Math.max(0, ...recipe.map((ingredient) => ingredient.id)) + 1;
      return [...recipe, { id, type: "flour", label: "flour", weight: 0 }];
    }
    case "removeIngredient":
      return recipe.filter((ingredient) => ingredient.id !== action.id);
    case "multiply":
      return recipe.map((ingredient) => ({
        ...ingredient,
        weight: multiplyWeight(ingredient, action.multiplier),
      }));
  }
};
