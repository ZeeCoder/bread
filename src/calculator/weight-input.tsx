import { useState, type ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { parseWeight } from "@/recipe/recipe";
import { cn } from "@/lib/utils";

type Props = Omit<ComponentProps<"input">, "value" | "onChange"> & {
  weight: number;
  onChange: (weight: number) => void;
};

/** A field for a weight in whole grams: a numeric keypad, digits only (decision 021). */
const WeightInput = ({ weight, onChange, className, ...props }: Props) => {
  // A weight of 0 shows as 0, except in a field just emptied by typing, which stays empty to be
  // typed into (decision 023).
  const [emptied, setEmptied] = useState(false);
  if (emptied && weight !== 0) setEmptied(false);

  return (
    <Input
      // Not `type="number"`, which lets decimals, signs and exponents be typed.
      type="text"
      inputMode="numeric"
      enterKeyHint="done"
      autoComplete="off"
      value={emptied && weight === 0 ? "" : weight}
      // Refusing a typed character before it lands keeps the selection.
      onBeforeInput={(event) => {
        if (parseWeight(event.data) === null) event.preventDefault();
      }}
      // This also catches what gets past that, such as a paste.
      onChange={(event) => {
        const typed = parseWeight(event.target.value);
        if (typed === null) return;
        setEmptied(event.target.value === "");
        onChange(typed);
      }}
      onBlur={() => setEmptied(false)}
      onFocus={(event) => event.currentTarget.select()}
      className={cn("h-11 border-none bg-white/40 text-xl shadow-none md:text-xl", className)}
      {...props}
    />
  );
};

export default WeightInput;
