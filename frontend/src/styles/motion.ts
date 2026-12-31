import type { Transition } from "motion/react";

/**
 * The same timings as tokens.css, for movement that CSS cannot do: springs, lists that make room, things that leave.
 * Prefer CSS and `var(--t-*)` for hover, press and colour.
 */
export const timing = {
  /** Highlights that slide between tabs */
  pill: { type: "spring", visualDuration: 0.38, bounce: 0.16 },
  /** Rows gliding to a new place */
  list: { type: "spring", visualDuration: 0.4, bounce: 0 },
  /** One thing replacing another */
  swap: { type: "spring", visualDuration: 0.6, bounce: 0.06 },
  arrive: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
  leave: { duration: 0.18, ease: [0.4, 0, 1, 1] },
} satisfies Record<string, Transition>;

/** Seconds between one row and the next */
export const STAGGER = 0.022;
/** How far new content slides in, in pixels */
export const SLIDE = 14;
