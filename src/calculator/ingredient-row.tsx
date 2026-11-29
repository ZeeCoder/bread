import { useId } from "react";
import { Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { parseWeight } from "@/recipe/recipe";

type Props = {
  label: string;
  weight: number;
  scaleWeight: number;
  percentage: string;
  onChange: (weight: number) => void;
  onRemove?: () => void;
};

/**
 * Phones: two lines per ingredient, so the input gets real width.
 *   [label ............. ] [−]
 *   [input   ] [scale / %] [−]
 * From `sm` up: one table-like line, as in the original design.
 *   [input] [label] [scale (%)] [−]
 * The columns belong to the parent grid (`calculator.tsx`), so rows line up with each other.
 */
const IngredientRow = ({ label, weight, scaleWeight, percentage, onChange, onRemove }: Props) => {
  const id = useId();

  return (
    <div
      data-testid="ingredient"
      className="col-span-full grid grid-cols-subgrid items-center gap-y-1 px-2.5 py-2.5 [grid-template-areas:'label_label_remove'_'input_weight_remove'] odd:bg-black/5 sm:[grid-template-areas:'input_label_weight_weight_remove']"
    >
      <label htmlFor={id} className="truncate font-bold [grid-area:label] sm:text-right">
        {label}
      </label>
      <Input
        id={id}
        // Not `type="number"`, which lets decimals, signs and exponents be typed.
        type="text"
        inputMode="numeric"
        enterKeyHint="done"
        autoComplete="off"
        value={weight || ""}
        // Refusing a typed character before it lands keeps the selection.
        onBeforeInput={(event) => {
          if (parseWeight(event.data) === null) event.preventDefault();
        }}
        // This also catches what gets past that, such as a paste.
        onChange={(event) => {
          const typed = parseWeight(event.target.value);
          if (typed !== null) onChange(typed);
        }}
        onFocus={(event) => event.currentTarget.select()}
        className="h-11 border-none bg-white/40 text-xl shadow-none [grid-area:input] md:text-xl"
      />
      <div className="flex flex-col items-end font-bold whitespace-nowrap tabular-nums [grid-area:weight] sm:grid sm:grid-cols-subgrid sm:items-baseline sm:justify-items-end sm:gap-x-2.5">
        <span data-testid="scale-weight">{scaleWeight}g</span>
        <span data-testid="percentage" className="text-sm font-normal italic opacity-60">
          ({percentage})
        </span>
      </div>
      <div className="[grid-area:remove]">
        {onRemove && (
          <Button
            variant="destructive"
            size="icon-lg"
            aria-label={`Remove ${label}`}
            className="size-11"
            onClick={onRemove}
          >
            <Minus strokeWidth={3} />
          </Button>
        )}
      </div>
    </div>
  );
};

export default IngredientRow;
