"use client";

import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { Button } from "@/components/button/button";
import { classes } from "@/lib/classes";
import { SLIDE } from "@/styles/motion";
import { play } from "@/styles/play";
import styles from "./flow.module.css";

/** What every step shares: its title, its contents, and Back and Continue. The title and contents slide in from the side the person is going to. */
export function StepFrame({ from, title, label, note, extra, next, wide = false, onBack, children }: {
  from: number; title: string; /** For screen readers, when there is no title */ label?: string; /** What went wrong, beside the buttons */ note?: ReactNode; extra?: ReactNode;
  next?: { words: string; busy?: boolean; disabled?: boolean; onPress: () => void }; /** Lets the contents fill the step */ wide?: boolean; onBack: () => void; children: ReactNode;
}) {
  const id = useId(), heading = useRef<HTMLHeadingElement>(null), body = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (from) [heading.current, body.current].forEach((part, i) => play(part, [{ opacity: 0, transform: `translateX(${from * SLIDE}px)`, filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "none" }], "swap", { delay: i * 50 }));
  }, [from]);
  return (
    <form className={classes(styles.step, wide && styles.wide)} noValidate tabIndex={-1} data-step aria-labelledby={title ? id : undefined} aria-label={title ? undefined : label} onSubmit={(event) => { event.preventDefault(); if (next && !next.busy && !next.disabled) next.onPress(); }}>
      {title && <h1 ref={heading} id={id}>{title}</h1>}
      <div ref={body} className={styles.body}>{children}</div>
      <footer>
        <Button icon="left" onClick={onBack}>Back</Button>
        <p role={note ? "alert" : undefined}>{note}</p>
        {extra}
        {next && <Button type="submit" look="primary" className={styles.next} busy={next.busy} disabled={next.disabled}>{next.words}</Button>}
      </footer>
    </form>
  );
}
