/** What an ingredient is, how its weight splits, and the maths the calculator shows. */

export type IngredientType = "starter" | "flour" | "salt" | "water";

export type Ingredient = {
  /** Unique in its recipe. */
  id: number;
  type: IngredientType;
  /** A key in `translations.ts`. */
  label: string;
  /**
   * Grams, kept exact so that scaling can be undone: a multiplier can leave a fraction.
   * Shown, and weighed, as whole grams.
   */
  weight: number;
};

/** The ingredients, in the order they are weighed. */
export type Recipe = Ingredient[];

export type Parts = { flour: number; water: number; salt: number };

const NOTHING: Parts = { flour: 0, water: 0, salt: 0 };

/** How much flour, water and salt an ingredient brings, adding up to its weight. */
export const splitWeight = ({ type, weight }: Pick<Ingredient, "type" | "weight">): Parts => {
  switch (type) {
    case "starter":
      return { ...NOTHING, flour: weight / 2, water: weight / 2 };
    case "flour":
      return { ...NOTHING, flour: weight };
    case "water":
      return { ...NOTHING, water: weight };
    case "salt":
      return { ...NOTHING, salt: weight };
  }
};

/**
 * The numbers the calculator shows. Percentages and hydration come from the exact weights, so
 * scaling doesn't move them.
 */
export const summarizeRecipe = (recipe: Recipe) => {
  const parts = recipe.map(splitWeight);
  const flour = parts.reduce((total, part) => total + part.flour, 0);
  const water = parts.reduce((total, part) => total + part.water, 0);

  let scaleWeight = 0;
  const rows = recipe.map((ingredient) => {
    const grams = Math.round(ingredient.weight);
    scaleWeight += grams;

    return {
      ingredient,
      /** The weight in whole grams. */
      grams,
      /** What the scale reads once this ingredient and those before it are in. */
      scaleWeight,
      /** Baker's percentage: the weight against the total flour. `null` without flour. */
      percentage: flour === 0 ? null : (ingredient.weight / flour) * 100,
    };
  });

  return {
    rows,
    // Halves go down for flour and up for water: a starter's odd gram counts as water.
    // (`abs`, because rounding an empty recipe's flour this way gives -0.)
    flour: Math.abs(Math.ceil(flour - 0.5)),
    water: Math.round(water),
    /** Water against flour, in whole percent. `null` without flour. */
    hydration: flour === 0 ? null : Math.round((water / flour) * 100),
  };
};

/**
 * What is typed into a weight field, in whole grams; an empty field is 0. Weights are digits only
 * (decision 021): `null` for anything else, which the field refuses.
 */
export const parseWeight = (value: string): number | null =>
  /^\d*$/.test(value) ? Number(value) : null;
