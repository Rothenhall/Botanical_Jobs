import type { Transition } from "motion/react";

/**
 * The same timings as tokens.css, for movement that CSS cannot do: springs, lists that make room, things that leave.
 * Prefer CSS and `var(--t-*)` for hover, press and colour.
 */
export const timing = {
  /** Highlights that slide between tabs */
  pill: { type: "spring", visualDuration: 0.38, bounce: 0.16 },
  nav: { type: "spring", visualDuration: 0.4, bounce: 0.1 },
  /** Rows gliding to a new place */
  list: { type: "spring", visualDuration: 0.4, bounce: 0 },
  /** One thing replacing another */
  swap: { type: "spring", visualDuration: 0.6, bounce: 0.06 },
  /** Things that open and close in place */
  expand: { duration: 0.55, ease: [0.32, 0.72, 0, 1] },
  collapse: { duration: 0.4, ease: [0.32, 0.72, 0, 1] },
  /** One item coming in */
  content: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
  /** Panels at the side */
  side: { duration: 0.3, ease: [0.32, 0.72, 0, 1] },
  chat: { duration: 0.34, ease: [0.2, 0.9, 0.25, 1] },
  /** Messages in the chat */
  message: { type: "spring", visualDuration: 0.32, bounce: 0.1 },
  /** Charts: drawing in, and turning into another chart */
  mark: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
  morph: { type: "spring", visualDuration: 0.85, bounce: 0.06 },
  arrive: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
  leave: { duration: 0.18, ease: [0.4, 0, 1, 1] },
} satisfies Record<string, Transition>;

/** Seconds between one part of a panel and the next */
export const STAGGER = 0.022;
/** Seconds between one row of a list and the next, for the first eight */
export const STEP = 0.05;
export const stepDelay = (i: number) => Math.min(i, 7) * STEP;
/** How far new content slides in, in pixels */
export const SLIDE = 14;
