import { useEffect, useRef, useState, type PointerEvent } from "react";

/** How far a finger moves sideways before it counts as a drag, in pixels. */
const SLOP = 6;
/** How quickly a glide slows down: its speed falls to a third in this many ms (as on iOS). */
const GLIDE_MS = 325;
/** Below this speed, in units a second, a glide stops. */
const STOP_SPEED = 3;
/** Finger speed, in pixels a second, at which a pixel counts twice. */
const ACCELERATION = 1800;
/** How far back the release speed is measured, in ms. */
const VELOCITY_WINDOW = 100;

type Options = {
  value: number;
  /** Called with whole units, only when the whole value changes. */
  onChange: (value: number) => void;
  /** How many pixels of a slow drag make one unit. */
  pixelsPerUnit: number;
  /** 1: moving right adds; -1: moving left adds, as when pulling a tape. */
  direction?: 1 | -1;
  min?: number;
  max?: number;
};

type Gesture = {
  pointerId: number;
  x: number;
  y: number;
  dragging: boolean;
  lastX: number;
  lastTime: number;
  /** Recent positions, to measure the speed at release. */
  samples: { time: number; position: number }[];
};

/**
 * Sideways dragging that keeps going after a flick, slowing down as it goes. A fast drag counts
 * for more per pixel, so a flick covers hundreds and a slow drag single units. `position` is the
 * exact, fractional value to draw (a ruler under the finger); `onChange` gets whole units.
 */
export const useFling = ({
  value,
  onChange,
  pixelsPerUnit,
  direction = 1,
  min = 0,
  max = 99_999,
}: Options) => {
  const gesture = useRef<Gesture | null>(null);
  const frame = useRef(0);
  const [moving, setMoving] = useState(false);
  const [position, setPosition] = useState(value);
  const exact = useRef(value);
  const reported = useRef(value);

  // At rest, it follows the value, which can be typed.
  if (!moving && position !== value) setPosition(value);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const moveTo = (next: number) => {
    const clamped = Math.min(max, Math.max(min, next));
    exact.current = clamped;
    setPosition(clamped);
    const whole = Math.round(clamped);
    if (whole !== reported.current) {
      reported.current = whole;
      onChange(whole);
    }
    return clamped;
  };

  const settle = () => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    const whole = Math.round(exact.current);
    moveTo(whole);
    setPosition(whole);
    setMoving(false);
  };

  const glide = (speed: number) => {
    let last = performance.now();
    let current = speed;
    const step = (now: number) => {
      const elapsed = now - last;
      last = now;
      current *= Math.exp(-elapsed / GLIDE_MS);
      const before = exact.current;
      const after = moveTo(before + (current * elapsed) / 1000);
      // Stopped by the end of the range, or slowed down enough.
      if (after === before || Math.abs(current) < STOP_SPEED) return settle();
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    // A finger on a glide catches it, where it is.
    if (frame.current) settle();
    else {
      exact.current = value;
      reported.current = value;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    gesture.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dragging: false,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      samples: [],
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const current = gesture.current;
    if (current?.pointerId !== event.pointerId) return;

    if (!current.dragging) {
      const x = event.clientX - current.x;
      if (Math.abs(x) < SLOP || Math.abs(x) < Math.abs(event.clientY - current.y)) return;
      current.dragging = true;
      current.lastX = event.clientX;
      current.lastTime = event.timeStamp;
      setMoving(true);
      return;
    }

    const moved = event.clientX - current.lastX;
    const elapsed = Math.max(1, event.timeStamp - current.lastTime);
    const speed = (Math.abs(moved) / elapsed) * 1000;
    const gain = 1 + (speed / ACCELERATION) ** 2;
    current.lastX = event.clientX;
    current.lastTime = event.timeStamp;
    const reached = moveTo(exact.current + (direction * moved * gain) / pixelsPerUnit);
    current.samples.push({ time: event.timeStamp, position: reached });
    while (
      current.samples.length > 2 &&
      event.timeStamp - current.samples[0].time > VELOCITY_WINDOW
    )
      current.samples.shift();
  };

  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    const current = gesture.current;
    if (current?.pointerId !== event.pointerId) return;
    gesture.current = null;
    if (!current.dragging) return;

    const first = current.samples[0];
    const last = current.samples.at(-1);
    // A finger held still before lifting doesn't glide.
    const still = !last || event.timeStamp - last.time > 100;
    if (event.type === "pointercancel" || still || !first || first === last) return settle();
    const speed = ((last.position - first.position) / Math.max(1, last.time - first.time)) * 1000;
    if (Math.abs(speed) < STOP_SPEED * 4) return settle();
    glide(speed);
  };

  return {
    /** The exact value, fractional while moving. */
    position,
    /** Dragged or gliding. */
    moving,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
    },
  };
};
