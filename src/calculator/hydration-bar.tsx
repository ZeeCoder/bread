import { useRef, useState, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

/** How far a finger moves sideways before it counts as a drag, in pixels. */
const SLOP = 6;
/** Where dragging stops, in percent: the full bar. */
const MAX = 100;

type Props = {
  label: string;
  /** In whole percent. */
  hydration: number;
  /** The hydration with no water added, where dragging stops. */
  min: number;
  /** The water ingredient's exact weight. */
  water: number;
  onChange: (hydration: number) => void;
  /** Puts the water back to a weight it had. */
  onRestore: (water: number) => void;
};

type Gesture = {
  pointerId: number;
  x: number;
  y: number;
  dragging: boolean;
  /** The recipe as the finger came down. */
  hydration: number;
  water: number;
};

/**
 * The water against the flour. Dragging sideways anywhere on it moves the water's edge along with
 * the finger, a percent of hydration at a time; a tap does nothing, and a vertical swipe scrolls.
 * An invisible range input over it serves the keyboard and screen readers.
 */
const HydrationBar = ({ label, hydration, min, water, onChange, onRestore }: Props) => {
  const gesture = useRef<Gesture | null>(null);
  const [dragging, setDragging] = useState(false);
  // A typed weight can go past the full bar: dragging from there doesn't jump back to it.
  const max = Math.max(MAX, hydration);
  const width = Math.min(hydration, MAX);
  // Where the grip passes the number in the middle, on bars as narrow as a 320px screen's.
  const parted = width >= 44 && width <= 61;

  const start = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    gesture.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dragging: false,
      hydration,
      water,
    };
  };

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const current = gesture.current;
    if (current?.pointerId !== event.pointerId) return;

    if (!current.dragging) {
      const x = event.clientX - current.x;
      if (Math.abs(x) < SLOP || Math.abs(x) < Math.abs(event.clientY - current.y)) return;
      current.dragging = true;
      // Counting from the end of the slop, the water doesn't jump by it.
      current.x += Math.sign(x) * SLOP;
      setDragging(true);
    }

    const barWidth = event.currentTarget.getBoundingClientRect().width;
    const moved = Math.round(((event.clientX - current.x) / barWidth) * 100);
    const highest = Math.max(MAX, current.hydration);
    const next = Math.min(highest, Math.max(min, current.hydration + moved));
    // Back where it started, the water gets the very weight it had.
    if (next === current.hydration) onRestore(current.water);
    else onChange(next);
  };

  const end = (event: PointerEvent<HTMLDivElement>) => {
    const current = gesture.current;
    if (current?.pointerId !== event.pointerId) return;
    // Cancelled: the browser took the touch over, to scroll or zoom.
    if (event.type === "pointercancel" && current.dragging) onRestore(current.water);
    gesture.current = null;
    setDragging(false);
  };

  return (
    <div
      data-testid="hydration-bar"
      className="relative mb-2 h-11 cursor-ew-resize touch-pan-y touch-pinch-zoom overflow-hidden rounded-md bg-flour select-none has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring"
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <input
        type="range"
        aria-label={label}
        aria-valuetext={`${hydration}%`}
        min={min}
        max={max}
        value={hydration}
        onChange={(event) => onChange(Number(event.target.value))}
        className="pointer-events-none absolute inset-0 size-full opacity-0"
      />
      <div
        className={cn(
          "pointer-events-none h-full bg-water",
          !dragging && "transition-[width] motion-reduce:transition-none",
        )}
        style={{ width: `${width}%` }}
      />
      {/* The grip, just inside the water's edge. It parts to clear the number. */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute flex w-1.5 flex-col justify-between *:bg-white/85",
          parted
            ? "inset-y-1 *:h-2.5 *:rounded-full"
            : "inset-y-2.5 *:h-1/2 *:first:rounded-t-full *:last:rounded-b-full",
          !dragging && "transition-[left] motion-reduce:transition-none",
        )}
        style={{ left: `max(0.375rem, calc(${width}% - 0.75rem))` }}
      >
        <div />
        <div />
      </div>
      <div
        data-testid="hydration"
        className="pointer-events-none absolute inset-0 flex items-center justify-center font-bold text-white drop-shadow"
      >
        {hydration}%
      </div>
    </div>
  );
};

export default HydrationBar;
