import { use, useReducer, type ReactNode } from "react";
import { Divide, Plus, X } from "lucide-react";
import { LanguageContext } from "@/language-context";
import { defaultRecipe } from "@/recipe/default-recipe";
import { summarizeRecipe } from "@/recipe/recipe";
import { recipeReducer } from "@/recipe/reducer";
import { Button } from "@/components/ui/button";
import HydrationBar from "@/calculator/hydration-bar";
import IngredientRow from "@/calculator/ingredient-row";

const MULTIPLIERS: { multiplier: number; icon: ReactNode; label: string }[] = [
  { multiplier: 0.25, icon: <Divide />, label: "4" },
  { multiplier: 0.5, icon: <Divide />, label: "2" },
  { multiplier: 1.5, icon: <X />, label: "1.5" },
  { multiplier: 2, icon: <X />, label: "2" },
];

const Calculator = () => {
  const { trans } = use(LanguageContext);
  const [recipe, dispatch] = useReducer(recipeReducer, defaultRecipe);
  const { rows, flour, water, hydration, minHydration } = summarizeRecipe(recipe);
  const waterIngredient = recipe.find(({ type }) => type === "water");

  return (
    // overflow-clip (not hidden) so the sticky summary still sticks to the viewport.
    <div className="overflow-clip bg-black/10">
      {/* The rows share these columns. The outer ones include a row's side padding. */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto_3.375rem] gap-x-3">
        {rows.map(({ ingredient: { id, type, label }, grams, scaleWeight, percentage }) => (
          <IngredientRow
            key={id}
            label={trans[label]}
            weight={grams}
            scaleWeight={scaleWeight}
            percentage={percentage === null ? "–" : `${percentage.toFixed(2)}%`}
            hydration={hydration}
            onChange={(weight) => dispatch({ type: "setWeight", id, weight })}
            onRemove={
              // Only flours can be removed.
              type === "flour" ? () => dispatch({ type: "removeIngredient", id }) : undefined
            }
          />
        ))}
      </div>

      <div className="flex items-center gap-3 px-2.5 py-2.5">
        <div className="grid flex-1 grid-cols-4 gap-2">
          {MULTIPLIERS.map(({ multiplier, icon, label }) => (
            <Button
              key={multiplier}
              aria-label={`Multiply by ${multiplier}`}
              className="h-11 gap-0.5 bg-multiply px-2 text-base font-bold text-white hover:bg-multiply/90"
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
          onClick={() => dispatch({ type: "addFlour" })}
        >
          <Plus strokeWidth={3} />
        </Button>
      </div>

      {/* Sticky so the result stays visible while editing. */}
      <section
        aria-label={trans.hydration}
        className="sticky bottom-0 z-10 border-t-2 border-foreground bg-[color-mix(in_oklab,var(--background),black_12%)] px-2.5 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] text-lg leading-relaxed shadow-[0_-4px_12px_rgb(0_0_0/0.08)]"
      >
        {hydration === null || minHydration === null ? (
          "?"
        ) : (
          <>
            <HydrationBar
              label={trans.hydration}
              hydration={hydration}
              min={minHydration}
              water={waterIngredient?.weight ?? 0}
              onChange={(next) => dispatch({ type: "setHydration", hydration: next })}
              onRestore={(weight) => {
                if (waterIngredient) {
                  dispatch({ type: "setWeight", id: waterIngredient.id, weight });
                }
              }}
            />
            <div className="flex">
              <div className="flex-1" data-testid="water-total">
                <b>{trans.water}:</b> {water}g
              </div>
              <div className="flex-1 text-right" data-testid="flour-total">
                <b>{trans.flour}:</b> {flour}g
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export default Calculator;
