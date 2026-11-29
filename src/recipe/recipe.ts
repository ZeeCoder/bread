/** What an ingredient is, how its weight splits, and the maths the calculator shows. */

export type IngredientType = "starter" | "flour" | "salt" | "water";

export type Ingredient = {
  /** Unique in its recipe. */
  id: number;
  type: IngredientType;
  /** A key in `translations.ts`. */
  label: string;
  /** What goes on the scale, in whole grams. */
  weight: number;
};

/** The ingredients, in the order they are weighed. */
export type Recipe = Ingredient[];

export type Parts = { flour: number; water: number; salt: number };

const NOTHING: Parts = { flour: 0, water: 0, salt: 0 };

/** How much flour, water and salt an ingredient brings, in whole grams adding up to its weight. */
export const splitWeight = ({ type, weight }: Pick<Ingredient, "type" | "weight">): Parts => {
  switch (type) {
    case "starter": {
      // Half flour, half water; an odd gram counts as water.
      const flour = Math.floor(weight / 2);
      return { ...NOTHING, flour, water: weight - flour };
    }
    case "flour":
      return { ...NOTHING, flour: weight };
    case "water":
      return { ...NOTHING, water: weight };
    case "salt":
      return { ...NOTHING, salt: weight };
  }
};

export const summarizeRecipe = (recipe: Recipe) => {
  const parts = recipe.map(splitWeight);
  const flour = parts.reduce((total, part) => total + part.flour, 0);
  const water = parts.reduce((total, part) => total + part.water, 0);

  let scaleWeight = 0;
  const rows = recipe.map((ingredient) => {
    scaleWeight += ingredient.weight;

    return {
      ingredient,
      /** What the scale reads once this ingredient and those before it are in. */
      scaleWeight,
      /** Baker's percentage: the weight against the total flour. `null` without flour. */
      percentage: flour === 0 ? null : (ingredient.weight / flour) * 100,
    };
  });

  return {
    rows,
    flour,
    water,
    /** Water against flour, in whole percent. `null` without flour. */
    hydration: flour === 0 ? null : Math.round((water / flour) * 100),
  };
};

/** A typed weight in whole grams; anything that isn't a positive number is 0. */
export const parseWeight = (value: string): number => {
  const number = parseInt(value);

  return number > 0 ? number : 0;
};
