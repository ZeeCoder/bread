import { useId, type ChangeEvent } from "react";
import { Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  label: string;
  weight: number;
  scaleWeight: number;
  percentage: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemove?: () => void;
};

/**
 * Phones: two lines per ingredient, so the input gets real width.
 *   [label ............. ] [−]
 *   [input   ] [scale / %] [−]
 * From `sm` up: one table-like line, as in the original design.
 *   [input] [label] [scale (%)] [−]
 */
const IngredientRow = ({ label, weight, scaleWeight, percentage, onChange, onRemove }: Props) => {
  const id = useId();

  return (
    <div
      data-testid="ingredient"
      className="grid grid-cols-[minmax(0,1fr)_auto_2.75rem] items-center gap-x-3 gap-y-1 px-2.5 py-2.5 [grid-template-areas:'label_label_remove'_'input_weight_remove'] odd:bg-black/5 sm:grid-cols-[7rem_minmax(0,1fr)_auto_2.75rem] sm:gap-x-4 sm:[grid-template-areas:'input_label_weight_remove']"
    >
      <label htmlFor={id} className="truncate font-bold [grid-area:label] sm:text-right">
        {label}
      </label>
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        enterKeyHint="done"
        min={0}
        value={weight || ""}
        onChange={onChange}
        onFocus={(event) => event.currentTarget.select()}
        className="h-11 border-none bg-white/40 text-xl shadow-none [grid-area:input] md:text-xl"
      />
      <div className="flex flex-col items-end font-bold whitespace-nowrap [grid-area:weight] sm:flex-row sm:items-baseline sm:gap-2.5">
        <span data-testid="scale-weight">{scaleWeight}g</span>
        <span className="text-sm font-normal italic opacity-60">({percentage})</span>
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
