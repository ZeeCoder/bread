import { use } from "react";
import { Plus } from "lucide-react";
import { LanguageContext } from "@/language-context";
import { cn } from "@/lib/utils";
import HydrationRange from "@/designs/hydration-range";
import { useHydrationDrag } from "@/designs/use-hydration-drag";
import { MULTIPLIERS, formatPercentage, useRecipe } from "@/designs/use-recipe";
import WeightButton from "@/designs/weight-button";

/**
 * Clean: paper and ink. One list, quiet type, a single blue for water, and the hydration as the
 * one big number, pinned to the bottom with its slider.
 */
const Clean = ({ toggle }: { toggle: React.ReactNode }) => {
  const { trans } = use(LanguageContext);
  const r = useRecipe();
  const drag = useHydrationDrag({
    axis: "x",
    hydration: r.hydration ?? 0,
    min: r.minHydration ?? 0,
    water: r.waterWeight,
    pixelsPerPercent: (element) => element.getBoundingClientRect().width / 100,
    onChange: r.setHydration,
    onRestore: r.restoreWater,
  });
  const fill = Math.min(r.hydration ?? 0, 100);

  return (
    <div className="flex min-h-dvh flex-col font-[Inter_Variable,sans-serif]">
      <header className="flex items-center justify-between px-5 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <h1 className="text-lg font-semibold tracking-tight">Sourdough</h1>
        {toggle}
      </header>

      <main className="flex-1 px-5">
        <div className="mt-4 mb-1 flex items-baseline justify-between text-xs font-medium tracking-wider text-muted-foreground uppercase">
          <span>{trans.recipe}</span>
          <span className="tabular-nums normal-case tracking-normal">
            {r.dough} g {trans.dough}
          </span>
        </div>

        <ul className="divide-y divide-border border-y border-border">
          {r.rows.map(({ ingredient: { id, type, label }, grams, scaleWeight, percentage }) => {
            const name = trans[label];
            return (
              <li
                key={id}
                data-testid="ingredient"
                className="flex min-h-16 items-center gap-3 py-2"
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-2.5 shrink-0 rounded-full",
                    type === "water" && "bg-water",
                    type === "flour" && "bg-flour",
                    type === "starter" &&
                      "bg-[linear-gradient(90deg,var(--flour)_50%,var(--water)_50%)]",
                    type === "salt" && "border border-foreground/40",
                  )}
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{name}</div>
                  <div className="text-[13px] text-muted-foreground tabular-nums">
                    <span data-testid="percentage">{formatPercentage(percentage)}</span>
                    <span aria-hidden> · </span>
                    <span>
                      <span data-testid="scale-weight">{scaleWeight}g</span> {trans.onScale}
                    </span>
                  </div>
                </div>
                <div className="flex items-baseline">
                  <WeightButton
                    label={name}
                    weight={grams}
                    percentage={formatPercentage(percentage)}
                    hydration={r.hydration}
                    onChange={(weight) => r.dispatch({ type: "setWeight", id, weight })}
                    onRemove={
                      type === "flour"
                        ? () => r.dispatch({ type: "removeIngredient", id })
                        : undefined
                    }
                    className="h-11 min-w-16 rounded-lg px-2 text-right text-2xl font-semibold tabular-nums active:bg-secondary"
                  />
                  <span className="text-muted-foreground">g</span>
                </div>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          aria-label={trans.addFlour}
          className="mt-1 flex h-11 items-center gap-2 text-sm font-medium text-muted-foreground active:text-foreground"
          onClick={() => r.dispatch({ type: "addFlour" })}
        >
          <Plus className="size-4" />
          {trans.addFlour}
        </button>

        <div className="mt-5 mb-2 text-xs font-medium tracking-wider text-muted-foreground uppercase">
          {trans.makeMore}
        </div>
        <div className="grid grid-cols-4 rounded-xl border border-border p-1">
          {MULTIPLIERS.map(({ multiplier, label }) => (
            <button
              key={multiplier}
              type="button"
              aria-label={`Multiply by ${multiplier}`}
              className="h-11 rounded-lg text-base font-medium tabular-nums active:bg-secondary"
              onClick={() => r.dispatch({ type: "multiply", multiplier })}
            >
              ×{label}
            </button>
          ))}
        </div>

        <footer className="mt-8 mb-4 flex flex-wrap items-center justify-center gap-x-4 text-xs text-muted-foreground">
          <span>{trans.madeBy}</span>
          <a
            className="flex h-11 min-w-11 items-center justify-center underline"
            href="mailto:contact@hubertviktor.com"
          >
            E-mail
          </a>
          <a
            className="flex h-11 min-w-11 items-center justify-center underline"
            href="https://twitter.com/zeecoder"
            rel="noopener noreferrer"
            target="_blank"
          >
            Twitter
          </a>
        </footer>
      </main>

      <section
        aria-label={trans.hydration}
        className="sticky bottom-0 z-10 rounded-t-2xl border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgb(0_0_0/0.06)]"
      >
        {r.hydration === null || r.minHydration === null ? (
          <div className="py-3 text-center text-muted-foreground">?</div>
        ) : (
          <>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                  {trans.hydration}
                </div>
                <div
                  data-testid="hydration"
                  className="text-4xl leading-none font-semibold tracking-tight tabular-nums"
                >
                  {r.hydration}%
                </div>
              </div>
              <div className="text-right text-sm text-muted-foreground tabular-nums">
                <div data-testid="water-total">
                  {trans.water} <b className="font-semibold text-foreground">{r.water}g</b>
                </div>
                <div data-testid="flour-total">
                  {trans.flour} <b className="font-semibold text-foreground">{r.flour}g</b>
                </div>
              </div>
            </div>
            <div
              data-testid="hydration-bar"
              className="relative mt-1 h-11 cursor-ew-resize touch-pan-y select-none has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring rounded-md"
              {...drag.handlers}
            >
              <HydrationRange
                label={trans.hydration}
                hydration={r.hydration}
                min={r.minHydration}
                max={drag.max}
                onChange={r.setHydration}
              />
              <div className="pointer-events-none absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-flour/60">
                <div
                  className={cn("h-full bg-water", !drag.dragging && "transition-[width]")}
                  style={{ width: `${fill}%` }}
                />
              </div>
              <div
                aria-hidden
                className={cn(
                  "pointer-events-none absolute top-1/2 size-6 -translate-1/2 rounded-full border border-border bg-white shadow-md",
                  drag.dragging && "scale-110",
                  !drag.dragging && "transition-[left]",
                )}
                style={{ left: `clamp(12px, ${fill}%, calc(100% - 12px))` }}
              />
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export default Clean;
