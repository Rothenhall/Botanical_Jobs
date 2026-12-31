"use client";

import { useEffect, useRef, useState } from "react";
import { play, stillPreferred } from "@/styles/play";
import styles from "./cycling-hint.module.css";

const EVERY_MS = 3_400;

/** Examples of what to write, one after another, over an empty field. Decoration: give the field its own label, and `placeholder=" "`. */
export function CyclingHint({ hints }: { hints: string[] }) {
  const [{ at, was }, setAt] = useState<{ at: number; was: number | null }>({ at: 0, was: null }), now = useRef<HTMLElement>(null), before = useRef<HTMLElement>(null), many = hints.length;
  useEffect(() => {
    const turn = setInterval(() => { if (!document.hidden && !stillPreferred()) setAt((x) => ({ at: (x.at + 1) % many, was: x.at })); }, EVERY_MS);
    return () => clearInterval(turn);
  }, [many]);
  useEffect(() => {
    if (was === null) return;
    play(now.current, [{ opacity: 0, transform: "translateY(90%)" }, { opacity: 1, transform: "none" }], "cycle");
    play(before.current, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-90%)" }], "cycle", { fill: "both" });
  }, [at, was]);
  return <span className={styles.hint} data-hint aria-hidden="true">{was !== null && <i key={`${was}-`} ref={before} className={styles.gone}>{hints[was % many]}</i>}<i ref={now}>{hints[at % many]}</i></span>;
}
