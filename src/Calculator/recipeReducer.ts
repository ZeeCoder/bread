import type { Ingredient, Recipe } from "@/DefaultRecipe";

type UpdateIngredientAction = {
  type: "updateIngredient";
  ingredient: Partial<Ingredient>;
};
type RemoveIngredientAction = {
  type: "removeIngredient";
  ingredient: Partial<Ingredient>;
};
type AddIngredientAction = { type: "addIngredient"; ingredient: Ingredient };
type MultiplyAction = { type: "multiply"; multiplier: number };

export type RecipeAction =
  | UpdateIngredientAction
  | RemoveIngredientAction
  | AddIngredientAction
  | MultiplyAction;

const multiplyIngredient = (ingredient: Ingredient, multiplier: number): Partial<Ingredient> => {
  switch (ingredient.type) {
    case "salt":
      return { saltWeight: Math.round(ingredient.saltWeight * multiplier) };
    case "starter":
      return {
        flourWeight: Math.floor(ingredient.flourWeight * multiplier),
        waterWeight: Math.ceil(ingredient.waterWeight * multiplier),
      };
    case "flour":
      return { flourWeight: Math.round(ingredient.flourWeight * multiplier) };
    case "water":
      return { waterWeight: Math.round(ingredient.waterWeight * multiplier) };
  }
};

export const recipeReducer = (state: Recipe, action: RecipeAction): Recipe => {
  switch (action.type) {
    case "updateIngredient":
      return {
        ...state,
        ingredients: state.ingredients.map((ingredient) =>
          action.ingredient.key === ingredient.key
            ? { ...ingredient, ...action.ingredient }
            : ingredient,
        ),
      };
    case "removeIngredient":
      return {
        ...state,
        ingredients: state.ingredients.filter(
          (ingredient) => action.ingredient.key !== ingredient.key,
        ),
      };
    case "addIngredient":
      return { ...state, ingredients: [...state.ingredients, action.ingredient] };
    case "multiply":
      return {
        ...state,
        ingredients: state.ingredients.map((ingredient) => ({
          ...ingredient,
          ...multiplyIngredient(ingredient, action.multiplier),
        })),
      };
  }
};
