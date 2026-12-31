"use client";

import { useLayoutEffect, useRef } from "react";
import { play } from "@/styles/play";

/** Words that replace other words in the same place fade in, a little blurred. Give the result to `ref`. */
export function useCrossfade<E extends Element>(words: string) {
  const element = useRef<E>(null), before = useRef(words);
  useLayoutEffect(() => {
    if (before.current === words) return;
    before.current = words;
    play(element.current, [{ opacity: 0, filter: "blur(3px)" }, { opacity: 1, filter: "none" }], "arrive");
  }, [words]);
  return element;
}
