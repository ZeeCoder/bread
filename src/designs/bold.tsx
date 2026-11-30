import { use } from "react";
import { Minus, Plus } from "lucide-react";
import { LanguageContext } from "@/language-context";
import type { IngredientType } from "@/recipe/recipe";
import { cn } from "@/lib/utils";
import HydrationRange from "@/designs/hydration-range";
import { useHydrationDrag } from "@/designs/use-hydration-drag";
import { MULTIPLIERS, formatPercentage, useRecipe } from "@/designs/use-recipe";
import WeightButton from "@/designs/weight-button";

const CARD: Record<IngredientType, string> = {
  starter: "bg-[var(--bold-starter)]",
  flour: "bg-[var(--bold-flour)]",
  salt: "bg-[var(--bold-salt)]",
  water: "bg-[var(--bold-water)] text-white",
};

const SHADOW = "shadow-[4px_4px_0_var(--foreground)] border-[2.5px] border-foreground";
const PRESS =
  "active:translate-x-[3px] active:translate-y-[3px] active:shadow-[1px_1px_0_var(--foreground)] transition-[translate,box-shadow] duration-75";

/**
 * Bold: chunky type, a colour per kind of ingredient, black outlines and hard shadows. The
 * hydration is a big blue block at the bottom that fills with water as you drag across it.
 */
const Bold = ({ toggle }: { toggle: React.ReactNode }) => {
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
    <div className="flex min-h-dvh flex-col font-[Bricolage_Grotesque_Variable,sans-serif]">
      <header className="flex items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <h1 className="text-[2rem] leading-none font-extrabold tracking-tighter uppercase [font-stretch:80%]">
          Sour<span className="text-[var(--bold-water)]">dough</span>
        </h1>
        {toggle}
      </header>

      <main className="flex-1 px-4 pt-4">
        <ul className="flex flex-col gap-3">
          {r.rows.map(({ ingredient: { id, type, label }, grams, scaleWeight, percentage }) => {
            const name = trans[label];
            return (
              <li
                key={id}
                data-testid="ingredient"
                className={cn("relative rounded-2xl px-3.5 pt-2.5 pb-2", SHADOW, CARD[type])}
              >
                <div className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-sm font-extrabold tracking-wide uppercase">
                    {name}
                  </span>
                  <span
                    data-testid="percentage"
                    className="rounded-full bg-foreground px-2 py-0.5 text-sm font-bold text-background tabular-nums"
                  >
                    {formatPercentage(percentage)}
                  </span>
                </div>
                <div className="flex items-end gap-2">
                  <div className="flex items-baseline">
                    <WeightButton
                      label={name}
                      weight={grams}
                      percentage={formatPercentage(percentage)}
                      hydration={r.hydration}
                      onChange={(weight) => r.dispatch({ type: "setWeight", id, weight })}
                      className="h-14 text-5xl leading-none font-extrabold tracking-tighter tabular-nums underline decoration-[3px] decoration-dotted underline-offset-[6px]"
                    />
                    <span className="ml-0.5 text-2xl font-extrabold">g</span>
                  </div>
                  <div className="mb-2 ml-auto text-right text-xs leading-tight font-semibold opacity-75">
                    <div className="text-base font-extrabold tabular-nums opacity-100">
                      <span data-testid="scale-weight">{scaleWeight}g</span>
                    </div>
                    {trans.onScale}
                  </div>
                  {type === "flour" && (
                    <button
                      type="button"
                      aria-label={`Remove ${name}`}
                      className={cn(
                        "mb-1 grid size-11 shrink-0 place-items-center rounded-full bg-background",
                        "border-[2.5px] border-foreground shadow-[2px_2px_0_var(--foreground)]",
                        PRESS,
                      )}
                      onClick={() => r.dispatch({ type: "removeIngredient", id })}
                    >
                      <Minus strokeWidth={3.5} className="size-5" />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          aria-label={trans.addFlour}
          className="mt-3 flex h-14 w-full items-center justify-center gap-2 rounded-2xl border-[2.5px] border-dashed border-foreground text-lg font-extrabold uppercase active:bg-[var(--bold-flour)]"
          onClick={() => r.dispatch({ type: "addFlour" })}
        >
          <Plus strokeWidth={3.5} className="size-5" />
          {trans.addFlour}
        </button>

        <h2 className="mt-6 mb-2 text-sm font-extrabold tracking-wide uppercase">
          {trans.makeMore}
        </h2>
        <div className="grid grid-cols-4 gap-2.5">
          {MULTIPLIERS.map(({ multiplier, label }) => (
            <button
              key={multiplier}
              type="button"
              aria-label={`Multiply by ${multiplier}`}
              className={cn(
                "h-14 rounded-xl bg-[var(--bold-starter)] text-2xl font-extrabold tracking-tight",
                SHADOW,
                PRESS,
              )}
              onClick={() => r.dispatch({ type: "multiply", multiplier })}
            >
              ×{label}
            </button>
          ))}
        </div>

        <footer className="mt-8 mb-4 flex flex-wrap items-center justify-center gap-x-4 text-sm font-bold">
          <span className="w-full text-center">{trans.madeBy}</span>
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
        className="sticky bottom-0 z-10 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        {r.hydration === null || r.minHydration === null ? (
          <div
            className={cn(
              "rounded-2xl bg-background p-4 text-center text-2xl font-extrabold",
              SHADOW,
            )}
          >
            ?
          </div>
        ) : (
          <div
            data-testid="hydration-bar"
            className={cn(
              "relative cursor-ew-resize touch-pan-y overflow-hidden rounded-2xl bg-[var(--bold-flour)] select-none has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring",
              SHADOW,
            )}
            {...drag.handlers}
          >
            <HydrationRange
              label={trans.hydration}
              hydration={r.hydration}
              min={r.minHydration}
              max={drag.max}
              onChange={r.setHydration}
            />
            {/* The water, with a wavy edge. */}
            <div
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-y-0 left-0 bg-[var(--bold-water)]",
                !drag.dragging && "transition-[width] duration-300",
              )}
              style={{ width: `${fill}%` }}
            >
              <svg
                viewBox="0 0 12 48"
                preserveAspectRatio="none"
                className="absolute inset-y-0 -right-3 h-full w-3 fill-[var(--bold-water)]"
              >
                <path d="M0 0 C 12 6, 12 18, 6 24 C 0 30, 0 42, 12 48 L 0 48 Z" />
              </svg>
            </div>
            <div className="pointer-events-none relative flex items-center gap-3 px-4 py-2 text-white">
              <div>
                <div className="text-xs font-extrabold tracking-widest uppercase [text-shadow:0_1px_0_rgb(0_0_0/0.4)]">
                  {trans.hydration}
                </div>
                <div
                  data-testid="hydration"
                  className="text-6xl leading-[0.9] font-extrabold tracking-tighter tabular-nums [-webkit-text-stroke:2px_var(--foreground)] [paint-order:stroke_fill] [text-shadow:3px_3px_0_var(--foreground)]"
                >
                  {r.hydration}%
                </div>
              </div>
              <div className="ml-auto flex flex-col gap-1 text-right text-sm font-extrabold tabular-nums">
                <span
                  data-testid="water-total"
                  className="rounded-md bg-foreground px-2 py-0.5 text-background"
                >
                  {trans.water} {r.water}g
                </span>
                <span
                  data-testid="flour-total"
                  className="rounded-md bg-background px-2 py-0.5 text-foreground"
                >
                  {trans.flour} {r.flour}g
                </span>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default Bold;
