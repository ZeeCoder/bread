import { useReducer } from "react";
import { defaultRecipe } from "@/recipe/default-recipe";
import { summarizeRecipe } from "@/recipe/recipe";
import { recipeReducer } from "@/recipe/reducer";

/** Multipliers every design offers, smallest first. */
export const MULTIPLIERS = [
  { multiplier: 0.25, label: "¼" },
  { multiplier: 0.5, label: "½" },
  { multiplier: 1.5, label: "1.5" },
  { multiplier: 2, label: "2" },
];

/** A baker's percentage with at most one decimal: 25%, 62.5%. */
export const formatPercentage = (percentage: number | null) =>
  percentage === null ? "–" : `${Number(percentage.toFixed(1))}%`;

/** The recipe, its summary and its changes: everything a design needs, without any look. */
export const useRecipe = () => {
  const [recipe, dispatch] = useReducer(recipeReducer, defaultRecipe);
  const summary = summarizeRecipe(recipe);
  const water = recipe.find(({ type }) => type === "water");
  const dough = summary.rows.at(-1)?.scaleWeight ?? 0;

  return {
    ...summary,
    recipe,
    dispatch,
    /** The whole dough, in grams: what the scale reads at the end. */
    dough,
    /** The water ingredient's exact weight. */
    waterWeight: water?.weight ?? 0,
    setHydration: (hydration: number) => dispatch({ type: "setHydration", hydration }),
    restoreWater: (weight: number) => {
      if (water) dispatch({ type: "setWeight", id: water.id, weight });
    },
  };
};
