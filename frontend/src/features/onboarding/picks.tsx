"use client";

import { useId, useRef, useState } from "react";
import { Icon } from "@/components/icon/icon";
import styles from "./steps.module.css";

/** Answers to press, and a way to write your own. What was written becomes one more answer. */
export function Picks({ legend, options, chosen, other, maxLength = 60, onToggle }: {
  legend: string; options: { value: string; label: string }[]; chosen: string[]; /** The words on the button for writing your own */ other: string; maxLength?: number; onToggle: (value: string) => void;
}) {
  const [text, setText] = useState<string | null>(null), id = useId(), more = useRef<HTMLButtonElement>(null);
  const own = chosen.filter((value) => !options.some((option) => option.value === value));
  const add = () => { const value = text?.trim(); setText(null); if (value && !chosen.some((it) => it.toLowerCase() === value.toLowerCase())) onToggle(options.find((it) => it.label.toLowerCase() === value.toLowerCase())?.value ?? value); };
  return (
    <fieldset className={styles.set} aria-labelledby={id}>
      <legend id={id}>{legend}</legend>
      <div className={styles.picks}>
        {[...options, ...own.map((value) => ({ value, label: value }))].map(({ value, label }) => <button key={value} type="button" data-fill aria-pressed={chosen.includes(value)} onClick={() => onToggle(value)}>{label}</button>)}
        {text === null ? <button ref={more} type="button" data-fill className={styles.other} onClick={() => setText("")}><Icon name="plus" />{other}</button>
          : <input autoFocus value={text} maxLength={maxLength} aria-label={`${legend}: ${other}`} placeholder={other} onChange={(event) => setText(event.target.value)} onBlur={add}
              onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); add(); requestAnimationFrame(() => more.current?.focus()); } if (event.key === "Escape") { setText(null); requestAnimationFrame(() => more.current?.focus()); } }} />}
      </div>
    </fieldset>
  );
}

/** A slider with its value beside it, in words */
export function Slide({ legend, label, value, min, max, step, words, onChange }: { legend: string; label: string; value: number; min: number; max: number; step: number; words: string; onChange: (value: number) => void }) {
  const id = useId();
  return (
    <fieldset className={styles.set} aria-labelledby={id}>
      <legend id={id}>{legend}</legend>
      <div className={styles.slide}>
        <input type="range" min={min} max={max} step={step} value={value} aria-label={label} aria-valuetext={words} style={{ "--part": `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties} onChange={(event) => onChange(Number(event.target.value))} />
        <output>{words}</output>
      </div>
    </fieldset>
  );
}
