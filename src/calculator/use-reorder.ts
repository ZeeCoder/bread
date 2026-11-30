import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";

/** How long a row is pressed before it can be dragged, in milliseconds. */
export const HOLD = 400;
/** How far a pressed finger may move and still count as holding, in pixels. */
const SLOP = 8;

type Drag = {
  id: number;
  pointerId: number;
  /** Where the pointer was as the drag started. */
  y: number;
  /** How far the row has moved, in pixels. */
  offset: number;
  from: number;
  to: number;
  /** The rows' tops and heights as the drag started. */
  tops: number[];
  heights: number[];
};

type Hold = { pointerId: number; x: number; y: number; timer: number };

/** Where the dragged row lands: the place of the first other row whose middle is below its own. */
const target = ({ from, offset, tops, heights }: Omit<Drag, "to">) => {
  const middle = tops[from] + heights[from] / 2 + offset;

  return tops.filter((top, index) => index !== from && top + heights[index] / 2 < middle).length;
};

/**
 * Reordering a list's rows by dragging (task 009): the row follows the finger or the mouse, the
 * rows it passes slide out of its way, and it is moved when let go. A drag starts at once on a
 * row's handle, or anywhere on the row after pressing it for `HOLD` ms without moving; moving
 * sooner scrolls the page as usual. Arrow keys on the handle move the row one place up or down.
 *
 * `ids` are the rows in order; `onMove` puts one at index `to`.
 */
export const useReorder = (ids: number[], onMove: (id: number, to: number) => void) => {
  const list = useRef<HTMLUListElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const hold = useRef<Hold | null>(null);
  /** Set while dragging, for the touch listener below. */
  const dragging = useRef(false);
  /** A drag ended on this row: the click that follows mustn't open its editor. */
  const swallowClick = useRef(false);

  // Once a held row is being dragged the finger mustn't scroll the page, and only a non-passive
  // native listener can stop that (the handle has `touch-action: none` instead).
  useEffect(() => {
    const element = list.current;
    if (!element) return;
    const stop = (event: TouchEvent) => {
      if (dragging.current && event.cancelable) event.preventDefault();
    };
    element.addEventListener("touchmove", stop, { passive: false });
    return () => element.removeEventListener("touchmove", stop);
  }, []);

  const cancelHold = () => {
    if (hold.current) window.clearTimeout(hold.current.timer);
    hold.current = null;
  };

  const begin = (id: number, pointerId: number, y: number, element: Element) => {
    if (!list.current) return;
    element.setPointerCapture(pointerId);
    const rects = [...list.current.children].map((row) => row.getBoundingClientRect());
    const from = ids.indexOf(id);
    swallowClick.current = true;
    dragging.current = true;

    setDrag({
      id,
      pointerId,
      y,
      offset: 0,
      from,
      to: from,
      tops: rects.map(({ top }) => top),
      heights: rects.map(({ height }) => height),
    });
  };

  const handleDown = (id: number) => (event: PointerEvent<HTMLElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    // The row's own press-and-hold isn't needed.
    event.stopPropagation();
    swallowClick.current = false;
    begin(id, event.pointerId, event.clientY, event.currentTarget);
  };

  const rowDown = (id: number) => (event: PointerEvent<HTMLElement>) => {
    swallowClick.current = false;
    if (!event.isPrimary || event.button !== 0 || drag) return;
    // React passes on the events of the weight editor, which is portalled out of the row.
    if (!event.currentTarget.contains(event.target as Node)) return;
    cancelHold();
    const { pointerId, clientX: x, clientY: y } = event;
    const row = event.currentTarget;
    hold.current = {
      pointerId,
      x,
      y,
      timer: window.setTimeout(() => {
        hold.current = null;
        navigator.vibrate?.(10);
        begin(id, pointerId, y, row);
      }, HOLD),
    };
  };

  const move = (event: PointerEvent<HTMLElement>) => {
    const pending = hold.current;
    if (pending?.pointerId === event.pointerId) {
      const moved = Math.hypot(event.clientX - pending.x, event.clientY - pending.y);
      if (moved > SLOP) cancelHold();
      return;
    }
    if (drag?.pointerId !== event.pointerId) return;
    const { from, tops, heights } = drag;
    const last = tops.length - 1;
    // It stays within the list.
    const offset = Math.min(
      Math.max(event.clientY - drag.y, tops[0] - tops[from]),
      tops[last] + heights[last] - tops[from] - heights[from],
    );

    setDrag({ ...drag, offset, to: target({ ...drag, offset }) });
  };

  const end = (event: PointerEvent<HTMLElement>) => {
    if (hold.current?.pointerId === event.pointerId) cancelHold();
    if (drag?.pointerId !== event.pointerId) return;
    // Cancelled, the browser took the pointer over: the row goes back.
    if (event.type === "pointerup" && drag.to !== drag.from) onMove(drag.id, drag.to);
    dragging.current = false;
    setDrag(null);
  };

  const click = (event: MouseEvent<HTMLElement>) => {
    if (!swallowClick.current) return;
    swallowClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  const keyDown = (id: number) => (event: KeyboardEvent<HTMLElement>) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const to = ids.indexOf(id) + step;
    if (to >= 0 && to < ids.length) onMove(id, to);
  };

  /** Where a row sits while another is dragged: moved aside, or following the pointer. */
  const rowStyle = (index: number): CSSProperties | undefined => {
    if (!drag) return undefined;
    const { from, to, offset, heights } = drag;
    if (index === from) return { transform: `translateY(${offset}px)` };

    const shift =
      from < index && index <= to
        ? -heights[from]
        : to <= index && index < from
          ? heights[from]
          : 0;
    return { transform: `translateY(${shift}px)`, transition: "transform 150ms ease-out" };
  };

  return {
    list,
    /** The id of the row being dragged, if any. */
    dragging: drag?.id,
    /** Props for the row at `index`: its press-and-hold, and where it sits during a drag. */
    rowProps: (id: number, index: number) => ({
      style: rowStyle(index),
      onPointerDown: rowDown(id),
      onPointerMove: move,
      onPointerUp: end,
      onPointerCancel: end,
      onClickCapture: click,
      // A long press would otherwise open the browser's menu.
      onContextMenu: (event: MouseEvent<HTMLElement>) => event.preventDefault(),
    }),
    /** Props for the row's handle; its pointer events bubble to the row's. */
    handleProps: (id: number) => ({
      onPointerDown: handleDown(id),
      onKeyDown: keyDown(id),
    }),
  };
};
