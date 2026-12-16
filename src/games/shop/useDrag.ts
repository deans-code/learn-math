// Dragging with mouse, finger or pen, in stage coordinates. A press that does not move is a tap.
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { STAGE_HEIGHT, STAGE_WIDTH } from '../../app/Stage';
import type { ItemId } from './rules';

export type Dragged = { kind: 'item'; id: ItemId } | { kind: 'coin'; value: number } | { kind: 'basket' };

export interface Point { x: number; y: number }

export function useDrag(onDrop: (dragged: Dragged, at: Point, moved: boolean) => void) {
  const [drag, setDrag] = useState<(Point & { dragged: Dragged; moved: boolean }) | null>(null);
  const drop = useRef(onDrop);
  const stop = useRef(() => {});

  useEffect(() => {
    drop.current = onDrop;
  });
  useEffect(() => () => stop.current(), []);

  function start(event: ReactPointerEvent<HTMLElement>, dragged: Dragged) {
    if (event.button > 0) return;
    event.preventDefault();
    stop.current();
    const stage = event.currentTarget.closest('[data-stage]')!;
    const pointerId = event.pointerId;
    const toStage = (e: { clientX: number; clientY: number }): Point => {
      const box = stage.getBoundingClientRect();
      return { x: ((e.clientX - box.left) * STAGE_WIDTH) / box.width, y: ((e.clientY - box.top) * STAGE_HEIGHT) / box.height };
    };
    const from = toStage(event);
    let moved = false;

    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      const at = toStage(e);
      moved ||= Math.hypot(at.x - from.x, at.y - from.y) > 8;
      setDrag({ ...at, dragged, moved });
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      stop.current();
      drop.current(dragged, toStage(e), moved);
    };
    const cancel = (e: PointerEvent) => {
      if (e.pointerId === pointerId) stop.current();
    };

    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    stop.current = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      setDrag(null);
    };
  }

  return { drag, start };
}
