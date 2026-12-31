"use client";

import { useRef, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { play } from "@/styles/play";

/** A swipe counts past this many pixels, or at this speed in pixels a second. Past the end it gives only a little. */
const COMMIT = 80, SPEED = 500, GIVE = 0.18, SLACK = 8;

/**
 * Follows a finger one to one. Give the result to `onPointerDown` of the part people hold.
 * `can` says whether there is anything that way: 1 is towards the next one, or down.
 * The part needs `touch-action: pan-y` for sideways swipes, and `none` for pulling down.
 */
export function useSwipe(moving: RefObject<HTMLElement | null>, { axis, can, onSwipe }: { axis: "x" | "y"; can: (way: 1 | -1) => boolean; onSwipe: (way: 1 | -1) => void }) {
  const busy = useRef(false);
  return (down: ReactPointerEvent<HTMLElement>) => {
    if (down.pointerType === "mouse" || busy.current || (down.target as Element).closest("input, textarea, [data-no-swipe]")) return;
    const element = moving.current;
    if (!element) return;
    const start = { x: down.clientX, y: down.clientY };
    let last = { at: performance.now(), place: 0 }, speed = 0, going = false, place = 0;
    const shift = (to: number) => (axis === "x" ? `translateX(${to}px)` : `translateY(${to}px)`);
    // A finger moving left goes to the next one; a finger moving down pulls the thing down
    const wayOf = (to: number): 1 | -1 => (axis === "x" ? (to < 0 ? 1 : -1) : to > 0 ? 1 : -1);

    const move = (event: PointerEvent) => {
      const dx = event.clientX - start.x, dy = event.clientY - start.y, along = axis === "x" ? dx : dy, across = axis === "x" ? dy : dx;
      if (!going) {
        if (Math.abs(across) > SLACK && Math.abs(across) > Math.abs(along)) return stop();
        if (Math.abs(along) < SLACK) return;
        going = true;
      }
      place = can(wayOf(along)) ? along : along * GIVE;
      const now = performance.now();
      speed = ((place - last.place) / Math.max(1, now - last.at)) * 1_000;
      last = { at: now, place };
      element.style.transform = shift(place);
    };
    const stop = () => {
      document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", end); document.removeEventListener("pointercancel", cancel);
      busy.current = false;
    };
    const back = () => { element.style.transform = ""; play(element, [{ transform: shift(place) }, { transform: "none" }], "pill"); };
    const cancel = () => { stop(); if (going) back(); };
    const end = () => {
      stop();
      if (!going) return;
      document.addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(() => document.removeEventListener("click", swallow, true), 50);
      const way = wayOf(place);
      if (!can(way) || (Math.abs(place) < COMMIT && Math.abs(speed) < SPEED)) return back();
      try { navigator.vibrate?.(8); } catch { /* Not every device can */ }
      const leaving = axis === "y" ? play(element, [{ transform: shift(place), opacity: 1 }, { transform: shift(place + window.innerHeight * 0.6), opacity: 0 }], "side", { fill: "both" }) : null;
      const done = () => { element.style.transform = ""; onSwipe(way); requestAnimationFrame(() => leaving?.cancel()); };
      if (leaving) leaving.onfinish = done; else done();
    };
    const swallow = (event: Event) => { event.preventDefault(); event.stopPropagation(); };
    busy.current = true;
    document.addEventListener("pointermove", move); document.addEventListener("pointerup", end); document.addEventListener("pointercancel", cancel);
  };
}
