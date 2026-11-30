import { use, useId, useState } from "react";
import { LanguageContext } from "@/language-context";
import type { IngredientType } from "@/recipe/recipe";
import { cn } from "@/lib/utils";
import WeightEditor, { type Rename } from "@/calculator/weight-editor";

type Props = {
  type: IngredientType;
  label: string;
  weight: number;
  scaleWeight: number;
  percentage: string;
  hydration: number | null;
  onChange: (weight: number) => void;
  onRemove?: () => void;
  rename?: Rename;
};

/**
 * One ingredient: a dot for what it is, the name with its baker's percentage and what the scale
 * reads after it, and the weight, big, as a button that opens the weight editor. A flour is
 * removed (decision 025) and renamed (task 006) from the editor.
 */
const IngredientRow = ({
  type,
  label,
  weight,
  scaleWeight,
  percentage,
  hydration,
  onChange,
  onRemove,
  rename,
}: Props) => {
  const { trans } = use(LanguageContext);
  const id = useId();
  const [open, setOpen] = useState(false);

  return (
    <li data-testid="ingredient" className="flex min-h-16 items-center gap-3 py-2">
      <span
        aria-hidden
        className={cn(
          "size-2.5 shrink-0 rounded-full",
          type === "water" && "bg-water",
          type === "flour" && "bg-flour",
          type === "starter" && "bg-[linear-gradient(90deg,var(--flour)_50%,var(--water)_50%)]",
          type === "salt" && "border border-foreground/40",
        )}
      />
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="block truncate font-medium">
          {label}
        </label>
        <div className="text-[13px] text-muted-foreground tabular-nums">
          <span data-testid="percentage">{percentage}</span>
          <span aria-hidden> · </span>
          <span data-testid="scale-weight">{scaleWeight}g</span> {trans.onScale}
        </div>
      </div>
      <div className="flex items-baseline">
        <button
          id={id}
          type="button"
          data-testid="weight"
          className="h-11 min-w-16 rounded-lg px-2 text-right text-2xl font-semibold tabular-nums active:bg-secondary"
          onClick={() => setOpen(true)}
        >
          {weight}
        </button>
        <span className="text-muted-foreground">g</span>
      </div>
      <WeightEditor
        open={open}
        onOpenChange={setOpen}
        label={label}
        weight={weight}
        percentage={percentage}
        hydration={hydration}
        onChange={onChange}
        onRemove={onRemove}
        rename={rename}
      />
    </li>
  );
};

export default IngredientRow;
