"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import { SLIDE } from "@/styles/motion";
import { play } from "@/styles/play";

/** When one thing takes another's place, it comes in from the side the person moved towards. `from` is 1 for the next one, -1 for the one before. */
export function useSwap(element: RefObject<HTMLElement | null>, id: string | undefined, from: number) {
  const before = useRef(id);
  useLayoutEffect(() => {
    if (before.current && id && before.current !== id) play(element.current, [{ opacity: 0, transform: `translateX(${from * SLIDE}px)`, filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "none" }], "swap");
    before.current = id;
  }, [element, id, from]);
}
