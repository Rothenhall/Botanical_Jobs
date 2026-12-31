"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

/** A number that rolls to its new value when it changes. The first value is shown at once. */
export function RollingNumber({ value }: { value: number }) {
  const span = useRef<HTMLSpanElement>(null), shown = useRef(value), still = useReducedMotion();
  useEffect(() => {
    if (shown.current === value) return;
    const rolling = animate(shown.current, value, {
      duration: still ? 0 : 0.5,
      ease: "easeOut",
      onUpdate: (now) => { shown.current = Math.round(now); if (span.current) span.current.textContent = String(shown.current); },
    });
    return () => rolling.stop();
  }, [value, still]);
  return <span ref={span}>{value}</span>;
}
