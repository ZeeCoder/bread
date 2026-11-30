import { use, useId } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { LanguageContext } from "@/language-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import Ruler, { MAX_WEIGHT } from "@/calculator/ruler";
import WeightInput from "@/calculator/weight-input";

const clamp = (weight: number) => Math.min(MAX_WEIGHT, Math.max(0, weight));

/** An ingredient's own name: blank shows its label, the placeholder. */
export type Rename = {
  name: string;
  placeholder: string;
  onChange: (name: string) => void;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  label: string;
  weight: number;
  percentage: string;
  hydration: number | null;
  onChange: (weight: number) => void;
  /** When given, the sheet offers to remove the ingredient. */
  onRemove?: () => void;
  /** When given, the name at the top can be typed over. */
  rename?: Rename;
};

/**
 * One ingredient's weight, in a sheet from the bottom: a ruler to pull or flick, a field to type
 * the exact grams, and the baker's percentage and hydration changing with it. A flour's name, at
 * the top, can be typed over (task 006).
 */
const WeightEditor = ({
  open,
  onOpenChange,
  label,
  weight,
  percentage,
  hydration,
  onChange,
  onRemove,
  rename,
}: Props) => {
  const { trans } = use(LanguageContext);
  const id = useId();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        // Opening the keyboard straight away would cover the ruler: typing is a tap away.
        onOpenAutoFocus={(event) => event.preventDefault()}
        className="max-h-dvh gap-3 overflow-y-auto rounded-t-xl border-t-2 border-foreground px-3 pt-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <div className="flex items-center gap-3">
          {rename ? (
            <>
              <SheetTitle className="sr-only">{label}</SheetTitle>
              <Input
                type="text"
                aria-label={trans.name}
                value={rename.name}
                placeholder={rename.placeholder}
                maxLength={40}
                autoComplete="off"
                autoCapitalize="words"
                enterKeyHint="done"
                onChange={(event) => rename.onChange(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") event.currentTarget.blur();
                }}
                className="h-11 min-w-0 flex-1 rounded-none border-x-0 border-t-0 border-b-2 border-dashed border-foreground/30 bg-transparent px-0 text-xl font-bold shadow-none placeholder:text-foreground focus-visible:border-foreground focus-visible:ring-0 md:text-xl"
              />
            </>
          ) : (
            <SheetTitle asChild>
              <label htmlFor={id} className="min-w-0 flex-1 truncate text-xl font-bold">
                {label}
              </label>
            </SheetTitle>
          )}
          <div className="relative w-32">
            <WeightInput
              id={id}
              aria-label={label}
              data-testid="editor-weight"
              weight={weight}
              onChange={onChange}
              className="pr-8 text-right text-2xl font-bold tabular-nums md:text-2xl"
            />
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xl font-bold">
              g
            </span>
          </div>
        </div>
        <div className="flex justify-between text-base tabular-nums">
          <span data-testid="editor-percentage" className="italic opacity-70">
            {percentage}
          </span>
          <span data-testid="editor-hydration">
            <b>{trans.hydration}:</b> {hydration === null ? "?" : `${hydration}%`}
          </span>
        </div>
        <Ruler label={label} value={weight} onChange={onChange} />
        <SheetDescription className="text-center text-sm">{trans.slideOrType}</SheetDescription>
        <div className="flex gap-2">
          {onRemove && (
            <Button
              size="icon-lg"
              variant="secondary"
              aria-label={`${trans.remove} ${label}`}
              className="size-11 text-destructive"
              onClick={() => {
                onOpenChange(false);
                onRemove();
              }}
            >
              <Trash2 strokeWidth={2.5} />
            </Button>
          )}
          <Button
            size="icon-lg"
            variant="secondary"
            aria-label={trans.gramLess}
            className="size-11"
            onClick={() => onChange(clamp(weight - 1))}
          >
            <Minus strokeWidth={3} />
          </Button>
          <Button
            size="icon-lg"
            variant="secondary"
            aria-label={trans.gramMore}
            className="size-11"
            onClick={() => onChange(clamp(weight + 1))}
          >
            <Plus strokeWidth={3} />
          </Button>
          <Button className="h-11 flex-1 text-lg font-bold" onClick={() => onOpenChange(false)}>
            {trans.done}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default WeightEditor;
