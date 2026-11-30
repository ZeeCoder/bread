import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

type Drag = {
  id: number;
  pointerId: number;
  /** Where the pointer came down. */
  y: number;
  /** How far the row has moved, in pixels. */
  offset: number;
  from: number;
  to: number;
  /** The rows' tops and heights as the drag started. */
  tops: number[];
  heights: number[];
};

/** Where the dragged row lands: the place of the first other row whose middle is below its own. */
const target = ({ from, offset, tops, heights }: Omit<Drag, "to">) => {
  const middle = tops[from] + heights[from] / 2 + offset;

  return tops.filter((top, index) => index !== from && top + heights[index] / 2 < middle).length;
};

/**
 * Reordering a list's rows by dragging a handle (task 009): the row follows the finger or the
 * mouse, the rows it passes slide out of its way, and it is moved when let go. Arrow keys on the
 * handle move it one place up or down.
 *
 * `ids` are the rows in order; `onMove` puts one at index `to`.
 */
export const useReorder = (ids: number[], onMove: (id: number, to: number) => void) => {
  const list = useRef<HTMLUListElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);

  const start = (id: number) => (event: PointerEvent<HTMLElement>) => {
    if (!event.isPrimary || event.button !== 0 || !list.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const rects = [...list.current.children].map((row) => row.getBoundingClientRect());
    const from = ids.indexOf(id);

    setDrag({
      id,
      pointerId: event.pointerId,
      y: event.clientY,
      offset: 0,
      from,
      to: from,
      tops: rects.map(({ top }) => top),
      heights: rects.map(({ height }) => height),
    });
  };

  const move = (event: PointerEvent<HTMLElement>) => {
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
    if (drag?.pointerId !== event.pointerId) return;
    // Cancelled, the browser took the pointer over: the row goes back.
    if (event.type === "pointerup" && drag.to !== drag.from) onMove(drag.id, drag.to);
    setDrag(null);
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
    rowStyle,
    handleProps: (id: number) => ({
      onPointerDown: start(id),
      onPointerMove: move,
      onPointerUp: end,
      onPointerCancel: end,
      onKeyDown: keyDown(id),
    }),
  };
};
