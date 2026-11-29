import type { Recipe } from "@/recipe/recipe";

/** The recipe the app opens with. */
export const defaultRecipe: Recipe = [
  { id: 1, type: "starter", label: "starter", weight: 150 },
  { id: 2, type: "flour", label: "plainFlour", weight: 375 },
  { id: 3, type: "flour", label: "ryeFlour", weight: 75 },
  { id: 4, type: "flour", label: "wholemealFlour", weight: 75 },
  { id: 5, type: "salt", label: "salt", weight: 15 },
  { id: 6, type: "water", label: "water", weight: 360 },
];
