/** What an ingredient is, how its weight splits, and the maths the calculator shows. */

export type IngredientType = "starter" | "flour" | "salt" | "water";

export type Ingredient = {
  /** Unique in its recipe. */
  id: number;
  type: IngredientType;
  /** A key in `translations.ts`. */
  label: string;
  /** What the user called it, shown instead of the label when it isn't blank. */
  name?: string;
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

const total = (parts: Parts[], part: keyof Parts) =>
  parts.reduce((sum, each) => sum + each[part], 0);

/** Water against flour, in whole percent. `null` without flour. */
const percentHydration = ({ flour, water }: Pick<Parts, "flour" | "water">) =>
  flour === 0 ? null : Math.round((water / flour) * 100);

/** The flour and water of everything but the water ingredient, such as the starter's. */
const withoutWater = (recipe: Recipe) => {
  const parts = recipe.filter(({ type }) => type !== "water").map(splitWeight);

  return { flour: total(parts, "flour"), water: total(parts, "water") };
};

/**
 * The water ingredient's weight, in whole grams, that brings the recipe to `hydration` percent.
 * It can't take out the water the other ingredients bring: at their hydration or below, it's 0.
 * `null` without flour.
 */
export const waterForHydration = (recipe: Recipe, hydration: number) => {
  const rest = withoutWater(recipe);
  const min = percentHydration(rest);
  if (min === null) return null;
  // At the minimum itself, rounding would otherwise leave a few grams in.
  if (hydration <= min) return 0;

  return Math.max(0, Math.round((rest.flour * hydration) / 100 - rest.water));
};

/**
 * The numbers the calculator shows. Percentages and hydration come from the exact weights, so
 * scaling doesn't move them.
 */
export const summarizeRecipe = (recipe: Recipe) => {
  const parts = recipe.map(splitWeight);
  const flour = total(parts, "flour");
  const water = total(parts, "water");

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
    hydration: percentHydration({ flour, water }),
    /** The hydration with the water ingredient at 0 g. `null` without flour. */
    minHydration: percentHydration(withoutWater(recipe)),
  };
};

/**
 * What is typed into a weight field, in whole grams; an empty field is 0. Weights are digits only
 * (decision 021): `null` for anything else, which the field refuses.
 */
export const parseWeight = (value: string): number | null =>
  /^\d*$/.test(value) ? Number(value) : null;
