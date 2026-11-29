import { use, useReducer, type ReactNode } from "react";
import { Divide, Plus, X } from "lucide-react";
import { LanguageContext } from "@/language-context";
import { defaultRecipe } from "@/recipe/default-recipe";
import { summarizeRecipe } from "@/recipe/recipe";
import { recipeReducer } from "@/recipe/reducer";
import { Button } from "@/components/ui/button";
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
  const { rows, flour, water, hydration } = summarizeRecipe(recipe);

  return (
    // overflow-clip (not hidden) so the sticky summary still sticks to the viewport.
    <div className="overflow-clip bg-black/10 sm:rounded-lg">
      {/* The rows share these columns. The outer ones include a row's side padding. */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto_3.375rem] gap-x-3 sm:grid-cols-[7.625rem_minmax(0,1fr)_auto_auto_3.375rem] sm:gap-x-4">
        {rows.map(({ ingredient: { id, type, label, weight }, scaleWeight, percentage }) => (
          <IngredientRow
            key={id}
            label={trans[label]}
            weight={weight}
            scaleWeight={scaleWeight}
            percentage={percentage === null ? "–" : `${percentage.toFixed(2)}%`}
            onChange={(grams) => dispatch({ type: "setWeight", id, weight: grams })}
            onRemove={
              // Only flours can be removed.
              type === "flour" ? () => dispatch({ type: "removeIngredient", id }) : undefined
            }
          />
        ))}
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
          onClick={() => dispatch({ type: "addFlour" })}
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
