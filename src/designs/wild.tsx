import { use } from "react";
import { MoveVertical, Plus } from "lucide-react";
import { LanguageContext } from "@/language-context";
import type { Ingredient } from "@/recipe/recipe";
import { cn } from "@/lib/utils";
import HydrationRange from "@/designs/hydration-range";
import { useHydrationDrag } from "@/designs/use-hydration-drag";
import { MULTIPLIERS, formatPercentage, useRecipe } from "@/designs/use-recipe";
import WeightButton from "@/designs/weight-button";

/** How tall the whole jar's contents are, in pixels, before the smallest layers get their minimum. */
const JAR = 540;
const MIN_LAYER = 68;

/** Each layer looks like what it is: speckled flours, a bubbly starter, salt crystals, water. */
const layer = ({ type, label }: Ingredient) => {
  if (type === "water") return "wild-water text-white";
  if (type === "starter") return "wild-starter text-[#3b2a1a]";
  if (type === "salt") return "wild-salt text-[#3b2a1a]";
  if (label === "ryeFlour") return "wild-rye text-white";
  if (label === "wholemealFlour") return "wild-wholemeal text-[#2b1d10]";
  return "wild-flour text-[#3b2a1a]";
};

const STICKERS = [
  "bg-[#ffd23f] -rotate-6",
  "bg-[#ff8fab] rotate-3",
  "bg-[#9be564] -rotate-3",
  "bg-[#ff9f1c] rotate-6",
];

/**
 * Wild: the dough as a jar, filled in the order things are weighed. Each layer is as tall as its
 * weight, and the side of the jar reads what the scale shows after it. The hydration is a huge
 * number you pull up or down; scaling is a sheet of stickers.
 */
const Wild = ({ toggle }: { toggle: React.ReactNode }) => {
  const { trans } = use(LanguageContext);
  const r = useRecipe();
  const drag = useHydrationDrag({
    axis: "y",
    hydration: r.hydration ?? 0,
    min: r.minHydration ?? 0,
    water: r.waterWeight,
    pixelsPerPercent: () => 4,
    onChange: r.setHydration,
    onRestore: r.restoreWater,
  });
  const total = r.rows.reduce((sum, { ingredient }) => sum + ingredient.weight, 0) || 1;

  return (
    <div className="wild-grain flex min-h-dvh flex-col font-[Fraunces_Variable,serif]">
      <header className="flex items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <h1 className="text-xl italic [font-variation-settings:'SOFT'_100,'WONK'_1]">
          sourdough<span className="text-[#ffd23f]">*</span>
        </h1>
        {toggle}
      </header>

      <main className="flex-1 px-4">
        {/* The hero: pull the number up for wetter dough, down for drier. */}
        {r.hydration !== null && r.minHydration !== null && (
          <div
            data-testid="hydration-bar"
            className="relative mx-auto mt-2 mb-4 flex cursor-ns-resize touch-pan-x flex-col items-center select-none has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring rounded-3xl"
            {...drag.handlers}
          >
            <HydrationRange
              label={trans.hydration}
              hydration={r.hydration}
              min={r.minHydration}
              max={drag.max}
              onChange={r.setHydration}
            />
            <div
              className={cn(
                "pointer-events-none text-[9.5rem] leading-[0.85] font-black tracking-tighter text-[#8ecbff] tabular-nums [font-variation-settings:'SOFT'_100,'WONK'_1,'opsz'_144] transition-transform",
                drag.dragging && "scale-105 text-white",
              )}
            >
              {r.hydration}
              <span className="align-top text-6xl text-[#ffd23f]">%</span>
            </div>
            <div className="pointer-events-none mt-1 flex items-center gap-2 text-lg italic opacity-80">
              {trans.hydration.toLowerCase()}
              <span className="flex items-center gap-1 rounded-full border border-current px-2 text-xs not-italic">
                <MoveVertical className="size-3" /> {trans.dragToSet}
              </span>
            </div>
          </div>
        )}

        {/* The jar. Layers stack from the bottom up, in the order they are weighed. */}
        <div className="relative mr-16">
          <div
            aria-hidden
            className="mx-[-6px] h-3 rounded-full border-2 border-white/40 bg-white/5"
          />
          <ol className="flex flex-col-reverse">
            {r.rows.map(({ ingredient, grams, scaleWeight, percentage }) => {
              const { id, type, label } = ingredient;
              const name = trans[label];
              const height = Math.max(MIN_LAYER, (ingredient.weight / total) * JAR);
              return (
                <li
                  key={id}
                  data-testid="ingredient"
                  className={cn(
                    "relative flex items-center gap-2 border-x-2 border-white/40 px-4 first:rounded-b-[3rem] first:border-b-2 first:pb-3",
                    layer(ingredient),
                  )}
                  style={{ height, transition: "height 400ms cubic-bezier(.3,1.4,.5,1)" }}
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm italic [font-variation-settings:'SOFT'_100]">
                      {name}
                    </div>
                    <div className="flex items-baseline gap-1">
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
                        className="h-11 min-w-11 text-left text-4xl leading-none font-extrabold tracking-tight tabular-nums"
                      />
                      <span className="text-lg italic">g</span>
                    </div>
                  </div>
                  <span
                    data-testid="percentage"
                    className="rounded-full bg-black/25 px-2 py-0.5 text-sm font-semibold text-white tabular-nums backdrop-blur-sm"
                  >
                    {formatPercentage(percentage)}
                  </span>
                  {/* What the scale reads with this layer in, on the side of the jar. */}
                  <div className="absolute top-0 -right-16 flex w-16 -translate-y-1/2 items-center gap-1 text-[#f6e7cf]">
                    <span aria-hidden className="h-0.5 w-3 bg-white/60" />
                    <span data-testid="scale-weight" className="text-sm font-semibold tabular-nums">
                      {scaleWeight}g
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
        <p className="mt-2 mr-16 text-center text-sm italic opacity-70">{trans.jarHint}</p>

        {/* Stickers. */}
        <h2 className="mt-8 text-center text-2xl italic [font-variation-settings:'SOFT'_100,'WONK'_1]">
          {trans.makeMore}
        </h2>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          {MULTIPLIERS.map(({ multiplier, label }, index) => (
            <button
              key={multiplier}
              type="button"
              aria-label={`Multiply by ${multiplier}`}
              className={cn(
                "grid size-16 place-items-center rounded-full text-2xl font-black text-[#1d140c] shadow-[0_6px_0_rgb(0_0_0/0.35)] transition-transform active:translate-y-1 active:scale-95",
                STICKERS[index],
              )}
              onClick={() => r.dispatch({ type: "multiply", multiplier })}
            >
              ×{label}
            </button>
          ))}
          <button
            type="button"
            aria-label={trans.addFlour}
            className="flex h-16 items-center gap-1 rounded-full border-2 border-dashed border-[#f6e7cf] px-4 text-lg italic rotate-2 active:scale-95"
            onClick={() => r.dispatch({ type: "addFlour" })}
          >
            <Plus className="size-5" /> {trans.flourShort}
          </button>
        </div>

        <footer className="mt-10 mb-4 flex flex-wrap items-center justify-center gap-4 text-sm italic opacity-70">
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

      {/* A floating capsule keeps the result in view while scrolling. */}
      <section
        aria-label={trans.hydration}
        className="pointer-events-none sticky bottom-0 z-10 flex justify-center px-4 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <div className="flex items-center gap-3 rounded-full border border-white/20 bg-black/60 py-2 pr-4 pl-2 text-sm text-[#f6e7cf] shadow-2xl backdrop-blur-md">
          <span
            data-testid="hydration"
            className="rounded-full bg-[#8ecbff] px-3 py-1 text-lg font-black text-[#0d2236] tabular-nums"
          >
            {r.hydration === null ? "?" : `${r.hydration}%`}
          </span>
          <span data-testid="water-total" className="tabular-nums">
            {r.water}g <i>{trans.water.toLowerCase()}</i>
          </span>
          <span data-testid="flour-total" className="tabular-nums">
            {r.flour}g <i>{trans.flourShort}</i>
          </span>
        </div>
      </section>
    </div>
  );
};

export default Wild;
