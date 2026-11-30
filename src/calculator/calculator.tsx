import { use, useReducer, type ReactNode } from "react";
import { Plus } from "lucide-react";
import { LanguageContext } from "@/language-context";
import { cn } from "@/lib/utils";
import { defaultRecipe } from "@/recipe/default-recipe";
import { summarizeRecipe } from "@/recipe/recipe";
import { recipeReducer } from "@/recipe/reducer";
import HydrationBar from "@/calculator/hydration-bar";
import IngredientRow from "@/calculator/ingredient-row";
import { useReorder } from "@/calculator/use-reorder";

const MULTIPLIERS = [
  { multiplier: 0.25, label: "¼" },
  { multiplier: 0.5, label: "½" },
  { multiplier: 1.5, label: "1.5" },
  { multiplier: 2, label: "2" },
];

/** A baker's percentage with at most one decimal: 25%, 62.5% (decision 025). */
const formatPercentage = (percentage: number | null) =>
  percentage === null ? "–" : `${Number(percentage.toFixed(1))}%`;

const sectionTitle = "text-xs font-medium tracking-wider text-muted-foreground uppercase";

/**
 * The recipe as one quiet list, scaling under it, and the hydration as the one big number,
 * pinned to the bottom with its slider (decision 025). `footer` goes at the end of the page,
 * above the pinned hydration.
 */
const Calculator = ({ footer }: { footer?: ReactNode }) => {
  const { trans } = use(LanguageContext);
  const [recipe, dispatch] = useReducer(recipeReducer, defaultRecipe);
  const { rows, flour, water, hydration, minHydration } = summarizeRecipe(recipe);
  const waterIngredient = recipe.find(({ type }) => type === "water");
  const dough = rows.at(-1)?.scaleWeight ?? 0;
  const reorder = useReorder(
    recipe.map(({ id }) => id),
    (id, to) => dispatch({ type: "move", id, to }),
  );

  return (
    <>
      <main className="flex-1 px-5">
        <div className={`mt-4 mb-1 flex items-baseline justify-between ${sectionTitle}`}>
          <h2>{trans.recipe}</h2>
          <span className="tracking-normal normal-case tabular-nums">
            {dough} g {trans.dough}
          </span>
        </div>

        <ul
          ref={reorder.list}
          className={cn(
            "divide-y divide-border border-y border-border",
            reorder.dragging !== undefined && "select-none",
          )}
        >
          {rows.map(
            ({ ingredient: { id, type, label, name }, grams, scaleWeight, percentage }, index) => (
              <IngredientRow
                key={id}
                handle={reorder.handleProps(id)}
                dragging={reorder.dragging === id}
                row={reorder.rowProps(id, index)}
                type={type}
                label={name?.trim() || trans[label]}
                weight={grams}
                scaleWeight={scaleWeight}
                percentage={formatPercentage(percentage)}
                hydration={hydration}
                onChange={(weight) => dispatch({ type: "setWeight", id, weight })}
                // Only flours can be removed or renamed.
                onRemove={
                  type === "flour" ? () => dispatch({ type: "removeIngredient", id }) : undefined
                }
                rename={
                  type === "flour"
                    ? {
                        name: name ?? "",
                        placeholder: trans[label],
                        onChange: (next) => dispatch({ type: "rename", id, name: next }),
                      }
                    : undefined
                }
              />
            ),
          )}
        </ul>

        <button
          type="button"
          className="mt-1 flex h-11 items-center gap-2 text-sm font-medium text-muted-foreground active:text-foreground"
          onClick={() => dispatch({ type: "addFlour" })}
        >
          <Plus className="size-4" />
          {trans.addFlour}
        </button>

        <h2 className={`mt-5 mb-2 ${sectionTitle}`}>{trans.makeMore}</h2>
        <div className="grid grid-cols-4 rounded-xl border border-border p-1">
          {MULTIPLIERS.map(({ multiplier, label }) => (
            <button
              key={multiplier}
              type="button"
              aria-label={`Multiply by ${multiplier}`}
              className="h-11 rounded-lg text-base font-medium tabular-nums active:bg-secondary"
              onClick={() => dispatch({ type: "multiply", multiplier })}
            >
              ×{label}
            </button>
          ))}
        </div>

        {footer}
      </main>

      {/* Sticky so the result stays visible while editing. */}
      <section
        aria-label={trans.hydration}
        className="sticky bottom-0 z-10 rounded-t-2xl border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgb(0_0_0/0.06)]"
      >
        {hydration === null || minHydration === null ? (
          <div className="py-3 text-center text-muted-foreground">?</div>
        ) : (
          <>
            <div className="flex items-end justify-between">
              <div>
                <div className={sectionTitle}>{trans.hydration}</div>
                <div
                  data-testid="hydration"
                  className="text-4xl leading-none font-semibold tracking-tight tabular-nums"
                >
                  {hydration}%
                </div>
              </div>
              <div className="text-right text-sm text-muted-foreground tabular-nums">
                <div data-testid="water-total">
                  {trans.water} <b className="font-semibold text-foreground">{water}g</b>
                </div>
                <div data-testid="flour-total">
                  {trans.flour} <b className="font-semibold text-foreground">{flour}g</b>
                </div>
              </div>
            </div>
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
          </>
        )}
      </section>
    </>
  );
};

export default Calculator;
