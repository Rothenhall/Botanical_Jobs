"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { play } from "@/styles/play";

const SWEEP_MS = 1_900, at = (from: string, size: string) => `linear-gradient(var(--marker), var(--marker)) ${from} 60% / ${size} 100% no-repeat`;

/** A marker pen passes over something the agent has just added */
export function Swept({ now, children }: { now: boolean; children: ReactNode }) {
  const words = useRef<HTMLElement>(null);
  useEffect(() => { if (now) play(words.current, [{ background: at("0", "0%") }, { background: at("0", "100%"), offset: 0.4 }, { background: at("100%", "100%"), offset: 0.75 }, { background: at("100%", "0%") }], "gauge", { duration: SWEEP_MS }); }, [now]);
  return <b ref={words} data-cut>{children}</b>;
}
