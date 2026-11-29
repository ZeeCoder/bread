import { use, useReducer, type ChangeEvent, type ReactNode } from "react";
import { Divide, Plus, X } from "lucide-react";
import { LanguageContext } from "@/language-context";
import type { Ingredient, Recipe } from "@/DefaultRecipe";
import { recipeReducer } from "@/Calculator/recipeReducer";
import { Button } from "@/components/ui/button";
import IngredientRow from "@/Calculator/IngredientRow";

const cleanInputValue = (value: string): number => {
  const number = parseInt(value);

  if (isNaN(number)) {
    return 0;
  }

  return number > 0 ? number : 0;
};

const getIngredientWeight = (ingredient: Ingredient) =>
  (ingredient.flourWeight || 0) + (ingredient.waterWeight || 0) + (ingredient.saltWeight || 0);

const MULTIPLIERS: { multiplier: number; icon: ReactNode; label: string }[] = [
  { multiplier: 0.25, icon: <Divide />, label: "4" },
  { multiplier: 0.5, icon: <Divide />, label: "2" },
  { multiplier: 1.5, icon: <X />, label: "1.5" },
  { multiplier: 2, icon: <X />, label: "2" },
];

const Calculator = ({ recipe: loadedRecipe }: { recipe: Recipe }) => {
  const { trans } = use(LanguageContext);
  // The parent passes `key={recipe.id}`, so a different recipe remounts this
  // component with fresh state.
  const [recipe, dispatch] = useReducer(recipeReducer, loadedRecipe);

  const ingredients = recipe.ingredients.toSorted((a, b) => (a.order < b.order ? -1 : 1));
  // Cumulative weight on the scale after adding each ingredient, in order.
  const scaleWeights = ingredients.reduce<number[]>(
    (acc, ingredient) => [...acc, (acc.at(-1) ?? 0) + getIngredientWeight(ingredient)],
    [],
  );

  const fullFlourWeight = ingredients.reduce((acc, ingredient) => acc + ingredient.flourWeight, 0);
  const fullWaterWeight = ingredients.reduce((acc, ingredient) => acc + ingredient.waterWeight, 0);
  const hydration =
    fullFlourWeight === 0 ? null : Math.round((fullWaterWeight / fullFlourWeight) * 100);

  const handleChange = (ingredient: Ingredient) => (event: ChangeEvent<HTMLInputElement>) => {
    const value = cleanInputValue(event.target.value);
    const update = (changeSet: Partial<Ingredient>) =>
      dispatch({ type: "updateIngredient", ingredient: { key: ingredient.key, ...changeSet } });

    switch (ingredient.type) {
      case "starter":
        // todo update when starter hydration can be changed
        update({ flourWeight: Math.floor(value / 2), waterWeight: Math.ceil(value / 2) });
        break;
      case "salt":
        update({ saltWeight: value });
        break;
      case "water":
        update({ waterWeight: value });
        break;
      case "flour":
        update({ flourWeight: value });
        break;
    }
  };

  const addFlour = () => {
    // One past the last row, so it is also a key no other row has.
    const order = (ingredients.at(-1)?.order ?? 0) + 1;

    // todo support adding with label and different types on top of flour
    dispatch({
      type: "addIngredient",
      ingredient: {
        type: "flour",
        key: String(order),
        order,
        flourWeight: 0,
        waterWeight: 0,
        saltWeight: 0,
        label: "flour",
        translateLabel: true,
      },
    });
  };

  return (
    // overflow-clip (not hidden) so the sticky summary still sticks to the viewport.
    <div className="overflow-clip bg-black/10 sm:rounded-lg">
      {/* The rows share these columns. The outer ones include a row's side padding. */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto_3.375rem] gap-x-3 sm:grid-cols-[7.625rem_minmax(0,1fr)_auto_auto_3.375rem] sm:gap-x-4">
        {ingredients.map((ingredient, index) => {
          const weight = getIngredientWeight(ingredient);
          const label = ingredient.translateLabel ? trans[ingredient.label] : ingredient.label;

          return (
            <IngredientRow
              key={ingredient.key}
              label={label}
              weight={weight}
              scaleWeight={scaleWeights[index]}
              percentage={
                fullFlourWeight === 0 ? "–" : `${((weight / fullFlourWeight) * 100).toFixed(2)}%`
              }
              onChange={handleChange(ingredient)}
              onRemove={
                // todo make this fully dynamic instead of having unremovable ingredients
                ingredient.type === "flour"
                  ? () =>
                      dispatch({ type: "removeIngredient", ingredient: { key: ingredient.key } })
                  : undefined
              }
            />
          );
        })}
      </div>

      <div className="flex items-center gap-3 px-2.5 py-2.5 sm:gap-4">
        <div className="grid flex-1 grid-cols-4 gap-2 sm:flex sm:flex-none">
          {MULTIPLIERS.map(({ multiplier, icon, label }) => (
            <Button
              key={multiplier}
              aria-label={`Multiply by ${multiplier}`}
              className="h-11 gap-0.5 bg-multiply px-2 text-base font-bold text-white hover:bg-multiply/90 sm:h-9 sm:px-3 sm:text-sm"
              onClick={() => dispatch({ type: "multiply", multiplier })}
            >
              {icon}
              {label}
            </Button>
          ))}
        </div>
        <Button
          size="icon-lg"
          aria-label={trans.addFlour}
          className="ml-auto size-11 bg-add text-white hover:bg-add/90"
          onClick={addFlour}
        >
          <Plus strokeWidth={3} />
        </Button>
      </div>

      {/* Sticky on phones so the result stays visible while editing. */}
      <section
        aria-label={trans.hydration}
        className="sticky bottom-0 z-10 border-t-2 border-foreground bg-[color-mix(in_oklab,var(--background),black_12%)] px-2.5 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] text-lg leading-relaxed shadow-[0_-4px_12px_rgb(0_0_0/0.08)] sm:static sm:shadow-none"
      >
        {hydration === null ? (
          "?"
        ) : (
          <>
            <div className="relative mb-2 h-8 overflow-hidden rounded-md bg-flour">
              <div
                className="h-full max-w-full bg-water transition-[width]"
                style={{ width: `${hydration}%` }}
              />
              <div
                data-testid="hydration"
                className="absolute inset-0 flex items-center justify-center font-bold text-white drop-shadow"
              >
                {hydration}%
              </div>
            </div>
            <div className="flex">
              <div className="flex-1" data-testid="water-total">
                <b>{trans.water}:</b> {fullWaterWeight}g
              </div>
              <div className="flex-1 text-right" data-testid="flour-total">
                <b>{trans.flour}:</b> {fullFlourWeight}g
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export default Calculator;
