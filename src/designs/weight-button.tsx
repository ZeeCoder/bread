import { useState, type ReactNode } from "react";
import WeightEditor from "@/calculator/weight-editor";

type Props = {
  label: string;
  weight: number;
  percentage: string;
  hydration: number | null;
  onChange: (weight: number) => void;
  onRemove?: () => void;
  className?: string;
  children?: ReactNode;
};

/** An ingredient's weight, as a button that opens the weight editor (decision 024). */
const WeightButton = ({ className, children, ...editor }: Props) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        data-testid="weight"
        aria-label={editor.label}
        className={className}
        onClick={() => setOpen(true)}
      >
        {children ?? editor.weight}
      </button>
      <WeightEditor open={open} onOpenChange={setOpen} {...editor} />
    </>
  );
};

export default WeightButton;
