"use client";

import { animate, cubicBezier, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { timing } from "@/styles/motion";

const settle = cubicBezier(0.16, 1, 0.3, 1);

/**
 * Everything a chart draws comes from one row of numbers. When they change, the drawing blends from what is on screen
 * now, so it can change its mind halfway. The first time, each number starts from `start`, a little after the one before it.
 */
export function useBlend(target: number[], start: number[], late: number[]) {
  const [shown, setShown] = useState(start), now = useRef(start), first = useRef(true), still = useReducedMotion(), key = target.join();
  useEffect(() => {
    const from = now.current, to = key.split(",").map(Number), set = (next: number[]) => { now.current = next; setShown(next); };
    const mix = (share: (i: number) => number) => set(to.map((value, i) => from[i] + (value - from[i]) * share(i)));
    if (from.every((value, i) => value === to[i])) return;
    const opening = first.current, most = opening ? Math.max(...late) : 0;
    const blend = still ? animate(1, 1, { duration: 0, onUpdate: () => mix(() => 1), onComplete: () => mix(() => 1) })
      : opening ? animate(0, 1 + most, { duration: timing.mark.duration * (1 + most), ease: "linear", onUpdate: (at) => mix((i) => settle(Math.min(1, Math.max(0, at - late[i])))) })
      : animate(0, 1, { ...timing.morph, onUpdate: (at) => mix(() => at) });
    const done = blend.then(() => { first.current = false; });
    void done;
    return () => blend.stop();
    // `late` only matters the first time, and `key` stands for `target`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, still]);
  return shown;
}
