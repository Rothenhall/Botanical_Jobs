"use client";

import * as m from "motion/react-m";
import { useId } from "react";
import { classes } from "@/lib/classes";
import { timing } from "@/styles/motion";
import styles from "./segmented.module.css";

interface Option<Value extends string> { value: Value; label: string; count?: number; className?: string }

/** Picks one of a few views. The white highlight slides to the chosen one. */
export function Segmented<Value extends string>({ label, options, value, onChange, className }: {
  label: string; options: Option<Value>[]; value: Value; onChange: (value: Value) => void; className?: string;
}) {
  const id = useId();
  return (
    <div className={classes(styles.group, className)} role="group" aria-label={label}>
      {options.map((option) => (
        <button key={option.value} type="button" className={classes(styles.option, option.className)} aria-pressed={option.value === value} onClick={() => onChange(option.value)}>
          {option.value === value && <m.i layoutId={id} className={styles.highlight} transition={timing.pill} />}
          <span>{option.label}{option.count ? <b>{option.count}</b> : null}</span>
        </button>
      ))}
    </div>
  );
}
