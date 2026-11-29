import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { useFling } from "@/calculator/use-fling";
import { cn } from "@/lib/utils";

/** The space between two grams on the ruler, in pixels. */
const GRAM = 10;
/** The heaviest weight the ruler goes to. */
export const MAX_WEIGHT = 99_999;

type Props = {
  label: string;
  value: number;
  onChange: (value: number) => void;
};

const KEYS: Record<string, (value: number) => number> = {
  ArrowRight: (value) => value + 1,
  ArrowUp: (value) => value + 1,
  ArrowLeft: (value) => value - 1,
  ArrowDown: (value) => value - 1,
  PageUp: (value) => value + 10,
  PageDown: (value) => value - 10,
  Home: () => 0,
};

/**
 * A tape of grams under a fixed mark. Pulling it left adds; a flick keeps it rolling, and it stops
 * on a whole gram. The arrow keys move it a gram, Page Up and Down ten.
 */
const Ruler = ({ label, value, onChange }: Props) => {
  const { position, moving, handlers } = useFling({
    value,
    onChange,
    pixelsPerUnit: GRAM,
    direction: -1,
    max: MAX_WEIGHT,
  });
  const element = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(320);

  useLayoutEffect(() => {
    const ruler = element.current;
    if (!ruler) return;
    const observer = new ResizeObserver(() => setWidth(ruler.clientWidth));
    observer.observe(ruler);
    return () => observer.disconnect();
  }, []);

  const half = width / 2 / GRAM;
  const ticks: number[] = [];
  for (let tick = Math.max(0, Math.floor(position - half)); tick <= position + half; tick++) {
    ticks.push(tick);
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const key = KEYS[event.key];
    if (!key) return;
    event.preventDefault();
    onChange(Math.min(MAX_WEIGHT, Math.max(0, key(value))));
  };

  return (
    <div
      ref={element}
      data-testid="ruler"
      className="relative h-20 cursor-ew-resize touch-pan-y overflow-hidden rounded-md bg-white/50 select-none has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring"
      {...handlers}
    >
      {/* For the keyboard and screen readers. */}
      <input
        type="range"
        aria-label={label}
        aria-valuetext={`${value} g`}
        min={0}
        max={MAX_WEIGHT}
        value={value}
        onKeyDown={onKeyDown}
        onChange={(event) => onChange(Number(event.target.value))}
        className="pointer-events-none absolute inset-0 size-full opacity-0"
      />
      {ticks.map((tick) => {
        const major = tick % 10 === 0;
        return (
          <div
            key={tick}
            aria-hidden
            className="absolute top-0 flex -translate-x-1/2 flex-col items-center"
            style={{ left: width / 2 + (tick - position) * GRAM }}
          >
            <div
              className={cn(
                "w-px bg-foreground/50",
                major ? "h-8 w-0.5 bg-foreground" : tick % 5 === 0 ? "h-6" : "h-4",
              )}
            />
            {major && <div className="mt-1 text-sm font-bold tabular-nums">{tick}</div>}
          </div>
        );
      })}
      {/* The mark the tape is read against. */}
      <div
        aria-hidden
        className={cn(
          "absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 rounded-full bg-water",
          moving && "w-1.5",
        )}
      />
      {/* Fading the ends, so the tape seems to roll on. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--background),transparent_25%,transparent_75%,var(--background))]"
      />
    </div>
  );
};

export default Ruler;
