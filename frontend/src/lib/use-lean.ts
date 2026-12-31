"use client";

import { useRef, type PointerEvent } from "react";
import { stillPreferred } from "@/styles/play";

/** A large picture leans a few pixels away from the mouse. Spread `over` on the part it moves over, and give the picture `transition: translate var(--t-glide)`. */
export function useLean<E extends HTMLElement>() {
  const picture = useRef<E>(null);
  const place = (to: string) => { if (picture.current) picture.current.style.translate = to; };
  const over = {
    onPointerMove: (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || stillPreferred()) return;
      const box = event.currentTarget.getBoundingClientRect();
      place(`${((event.clientX - box.left) / box.width - 0.5) * -10}px ${((event.clientY - box.top) / box.height - 0.5) * -6}px`);
    },
    onPointerLeave: () => place(""),
  };
  return { picture, over };
}
