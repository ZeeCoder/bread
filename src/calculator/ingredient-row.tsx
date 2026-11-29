import { useId, useState } from "react";
import { Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import WeightEditor from "@/calculator/weight-editor";

type Props = {
  label: string;
  weight: number;
  scaleWeight: number;
  percentage: string;
  hydration: number | null;
  onChange: (weight: number) => void;
  onRemove?: () => void;
};

/**
 * Two lines per ingredient, so the weight gets real width. Tapping it opens the weight editor.
 *   [label ............. ] [−]
 *   [input   ] [scale / %] [−]
 * The columns belong to the parent grid (`calculator.tsx`), so rows line up with each other.
 */
const IngredientRow = ({
  label,
  weight,
  scaleWeight,
  percentage,
  hydration,
  onChange,
  onRemove,
}: Props) => {
  const id = useId();
  const [open, setOpen] = useState(false);

  return (
    <div
      data-testid="ingredient"
      className="col-span-full grid grid-cols-subgrid items-center gap-y-1 px-2.5 py-2.5 [grid-template-areas:'label_label_remove'_'input_weight_remove'] odd:bg-black/5"
    >
      <label htmlFor={id} className="truncate font-bold [grid-area:label]">
        {label}
      </label>
      <button
        id={id}
        type="button"
        data-testid="weight"
        className="flex h-11 items-center rounded-md bg-white/40 px-3 text-left text-xl tabular-nums [grid-area:input]"
        onClick={() => setOpen(true)}
      >
        {weight}
      </button>
      <WeightEditor
        open={open}
        onOpenChange={setOpen}
        label={label}
        weight={weight}
        percentage={percentage}
        hydration={hydration}
        onChange={onChange}
      />
      <div className="flex flex-col items-end font-bold whitespace-nowrap tabular-nums [grid-area:weight]">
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
