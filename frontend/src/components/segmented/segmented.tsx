"use client";

import { useLayoutEffect, useRef } from "react";
import { classes } from "@/lib/classes";
import { play } from "@/styles/play";
import styles from "./segmented.module.css";

interface Option<Value extends string> { value: Value; label: string; count?: number; className?: string }

/** Picks one of a few views. The white highlight slides to the chosen one. */
export function Segmented<Value extends string>({ label, options, value, onChange, className }: {
  label: string; options: Option<Value>[]; value: Value; onChange: (value: Value) => void; className?: string;
}) {
  const highlight = useRef<HTMLElement>(null), last = useRef<{ left: number; width: number } | null>(null);
  // Measured against its own track, so it stays on it while the page around it moves
  const place = () => { const now = highlight.current; return now && { left: now.parentElement!.offsetLeft + now.offsetLeft, width: now.offsetWidth }; };
  useLayoutEffect(() => {
    const from = last.current, to = place();
    if (from && to?.width) play(highlight.current, [{ left: `${from.left - to.left}px`, width: `${from.width}px` }, { left: "0px", width: `${to.width}px` }], "pill");
    last.current = null;
  }, [value]);
  return (
    <div className={classes(styles.group, className)} role="group" aria-label={label}>
      {options.map((option) => (
        <button key={option.value} type="button" className={classes(styles.option, option.className)} aria-pressed={option.value === value} onClick={() => { last.current = place(); onChange(option.value); }}>
          {option.value === value && <i ref={highlight} className={styles.highlight} />}
          <span>{option.label}{option.count ? <b>{option.count}</b> : null}</span>
        </button>
      ))}
    </div>
  );
}
