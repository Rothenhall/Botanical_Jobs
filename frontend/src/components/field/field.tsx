"use client";

import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from "react";
import { classes } from "@/lib/classes";
import { shake } from "@/styles/play";
import styles from "./field.module.css";

interface Shared {
  label: string;
  /** What is wrong with it, in one sentence. The field shakes once when this appears. */
  problem?: ReactNode;
  hint?: ReactNode;
}

function useProblem(problem: ReactNode) {
  const field = useRef<HTMLDivElement>(null), wrong = Boolean(problem);
  useEffect(() => { if (wrong) shake(field.current); }, [wrong]);
  return field;
}

/** One line of text. Its label sits inside, and steps up when there is something to read. */
export function TextField({ label, problem, hint, className, ...rest }: Shared & ComponentProps<"input">) {
  const id = useId(), field = useProblem(problem), under = problem ?? hint;
  return (
    <div ref={field} className={classes(styles.field, className)}>
      <div className={styles.floating}><input id={id} placeholder=" " aria-invalid={problem ? true : undefined} aria-describedby={under ? `${id}-under` : undefined} {...rest} /><label htmlFor={id}>{label}</label></div>
      {under && <p id={`${id}-under`} className={classes(styles.under, Boolean(problem) && styles.problem)} role={problem ? "alert" : undefined}>{under}</p>}
    </div>
  );
}

/** One of a list. The same shape as `TextField`. */
export function SelectField({ label, problem, hint, className, children, ...rest }: Shared & ComponentProps<"select">) {
  const id = useId(), field = useProblem(problem), under = problem ?? hint;
  return (
    <div ref={field} className={classes(styles.field, className)}>
      <div className={styles.floating}><select id={id} aria-invalid={problem ? true : undefined} aria-describedby={under ? `${id}-under` : undefined} {...rest}>{children}</select><label htmlFor={id}>{label}</label></div>
      {under && <p id={`${id}-under`} className={classes(styles.under, Boolean(problem) && styles.problem)}>{under}</p>}
    </div>
  );
}

/** Several lines of text, with the label above */
export function AreaField({ label, problem, hint, className, ...rest }: Shared & ComponentProps<"textarea">) {
  const id = useId(), field = useProblem(problem), under = problem ?? hint;
  return (
    <div ref={field} className={classes(styles.field, className)}>
      <label className={styles.above} htmlFor={id}>{label}</label>
      <textarea id={id} aria-invalid={problem ? true : undefined} aria-describedby={under ? `${id}-under` : undefined} {...rest} />
      {under && <p id={`${id}-under`} className={classes(styles.under, Boolean(problem) && styles.problem)} role={problem ? "alert" : undefined}>{under}</p>}
    </div>
  );
}
