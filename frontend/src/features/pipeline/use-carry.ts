"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { Schemas } from "@/api/client";
import type { BoardStage } from "@/lib/stages";
import { play } from "@/styles/play";

type Application = Schemas["Application"];
type Target = Exclude<BoardStage, "applying">;
export interface Carried { application: Application; width: number; height: number; left: number; top: number; over: Target | null; landing: boolean }

/** A finger rests this long before a card lifts, so a swipe still scrolls */
const HOLD_MS = 220;
/** A mouse moves this far, so a click stays a click */
const SLACK = 6;
const buzz = (ms: number) => { try { navigator.vibrate?.(ms); } catch { /* Not every device can */ } };
const columnsOnScreen = () => [...document.querySelectorAll<HTMLElement>("[data-stage]")].filter((column) => column.offsetParent);

/** Carrying a card from one column to another, with a mouse or a finger. Escape puts it back. */
export function useCarry(onDrop: (application: Application, to: Target) => void) {
  const [carried, setCarried] = useState<Carried | null>(null), layer = useRef<HTMLDivElement>(null), stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);

  /** The card glides to wherever it now belongs, and only then lets go */
  const settle = (application: Application) => requestAnimationFrame(() => requestAnimationFrame(() => {
    const card = layer.current, home = [...document.querySelectorAll<HTMLElement>("[data-stage] [data-application]")].find((x) => x.dataset.application === application.id)?.getBoundingClientRect();
    const flight = card && home?.width ? play(card, [{ left: card.style.left, top: card.style.top }, { left: `${home.left}px`, top: `${home.top}px` }], "list", { fill: "both" }) : null;
    if (flight) flight.onfinish = flight.oncancel = () => setCarried(null); else setCarried(null);
  }));

  const grab = (application: Application) => (down: ReactPointerEvent<HTMLElement>) => {
    if (down.button !== 0 || carried || columnsOnScreen().length < 2) return;
    const card = down.currentTarget, finger = down.pointerType !== "mouse", from = { x: down.clientX, y: down.clientY };
    let held: { dx: number; dy: number } | null = null, over: Target | null = null;

    const lift = () => {
      const box = card.getBoundingClientRect();
      held = { dx: from.x - box.left, dy: from.y - box.top };
      setCarried({ application, width: box.width, height: box.height, left: box.left, top: box.top, over: null, landing: false });
      document.body.style.cursor = "grabbing";
      buzz(12);
      return held;
    };
    const move = (event: PointerEvent) => {
      if (!held && Math.hypot(event.clientX - from.x, event.clientY - from.y) < SLACK) return;
      if (!held && finger) return done(); // it is a scroll
      const { dx, dy } = held ?? lift();
      if (layer.current) Object.assign(layer.current.style, { left: `${event.clientX - dx}px`, top: `${event.clientY - dy}px` });
      const stage = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-stage]")?.dataset.stage as BoardStage | undefined;
      const now = stage && stage !== "applying" && stage !== application.stage ? stage : null;
      if (now === over) return;
      over = now;
      if (now) buzz(6);
      setCarried((c) => c && { ...c, over: now });
    };
    const done = () => {
      clearTimeout(hold);
      document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", drop); document.removeEventListener("pointercancel", putBack);
      document.removeEventListener("touchmove", still); document.removeEventListener("keydown", escape, true);
      document.body.style.cursor = "";
      stop.current = null;
    };
    const end = (to: Target | null) => {
      done();
      if (!held) return;
      // The click that follows letting go is not a press on the card
      document.addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(() => document.removeEventListener("click", swallow, true), 50);
      const box = layer.current?.getBoundingClientRect();
      setCarried((c) => c && { ...c, ...(box && { left: parseFloat(layer.current!.style.left), top: parseFloat(layer.current!.style.top) }), over: null, landing: true });
      if (to) { onDrop(application, to); buzz(16); }
      settle(application);
    };
    const drop = () => end(over), putBack = () => end(null);
    const still = (event: Event) => { if (held) event.preventDefault(); };
    const swallow = (event: Event) => { event.preventDefault(); event.stopPropagation(); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape" && held) { event.stopPropagation(); end(null); } };

    const hold = finger ? setTimeout(lift, HOLD_MS) : undefined;
    document.addEventListener("pointermove", move); document.addEventListener("pointerup", drop); document.addEventListener("pointercancel", putBack);
    document.addEventListener("touchmove", still, { passive: false }); document.addEventListener("keydown", escape, true);
    stop.current = done;
  };

  return { carried, layer, grab };
}
