import { useRef, useState, type PointerEvent } from "react";

const SLOP = 6;

type Options = {
  axis: "x" | "y";
  hydration: number;
  min: number;
  water: number;
  /** Pixels per percent of hydration, measured on the element at the start of a drag. */
  pixelsPerPercent: (element: HTMLElement) => number;
  onChange: (hydration: number) => void;
  onRestore: (water: number) => void;
};

type Gesture = {
  pointerId: number;
  x: number;
  y: number;
  dragging: boolean;
  hydration: number;
  water: number;
  scale: number;
};

/**
 * A relative drag that sets the hydration, as the hydration bar's (task 024), along either axis.
 * Right and up add water. Back where it started, the water gets the very weight it had.
 */
export const useHydrationDrag = ({
  axis,
  hydration,
  min,
  water,
  pixelsPerPercent,
  onChange,
  onRestore,
}: Options) => {
  const gesture = useRef<Gesture | null>(null);
  const [dragging, setDragging] = useState(false);
  const max = Math.max(100, hydration);

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    gesture.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dragging: false,
      hydration,
      water,
      scale: pixelsPerPercent(event.currentTarget),
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const current = gesture.current;
    if (current?.pointerId !== event.pointerId) return;
    const along = axis === "x" ? event.clientX - current.x : current.y - event.clientY;
    const across = axis === "x" ? event.clientY - current.y : event.clientX - current.x;

    if (!current.dragging) {
      if (Math.abs(along) < SLOP || Math.abs(along) < Math.abs(across)) return;
      current.dragging = true;
      if (axis === "x") current.x += Math.sign(along) * SLOP;
      else current.y -= Math.sign(along) * SLOP;
      setDragging(true);
      return;
    }

    const moved = Math.round(along / current.scale);
    const next = Math.min(
      Math.max(100, current.hydration),
      Math.max(min, current.hydration + moved),
    );
    if (next === current.hydration) onRestore(current.water);
    else onChange(next);
  };

  const onPointerEnd = (event: PointerEvent<HTMLElement>) => {
    const current = gesture.current;
    if (current?.pointerId !== event.pointerId) return;
    if (event.type === "pointercancel" && current.dragging) onRestore(current.water);
    gesture.current = null;
    setDragging(false);
  };

  return {
    dragging,
    max,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
    },
  };
};
