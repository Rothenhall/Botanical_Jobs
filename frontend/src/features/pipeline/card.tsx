"use client";

import Link from "next/link";
import type { PointerEvent } from "react";
import type { Schemas } from "@/api/client";
import { Cover } from "@/components/cover/cover";
import { classes } from "@/lib/classes";
import { takeOff } from "@/lib/fly";
import { steps } from "@/lib/steps";
import styles from "./pipeline.module.css";
import { StatusLine } from "./status-line";

interface Props {
  application: Schemas["Application"];
  href: string;
  current?: boolean;
  /** It is being carried, so only its place is left */
  held?: boolean;
  onGrab?: (event: PointerEvent<HTMLElement>) => void;
}

/** One application on the board. Pressing it anywhere opens its details. */
export function Card({ application: a, href, current, held, onGrab }: Props) {
  return (
    <div className={classes(styles.card, held && styles.held)} data-application={a.id} data-movable={onGrab ? "" : undefined} data-current={current || undefined} onPointerDown={onGrab}>
      <Link className={styles.hit} href={href} scroll={false} draggable={false} aria-current={current || undefined} onClick={(event) => takeOff(a.id, event.currentTarget.querySelector("img"))}>
        <Cover id={a.id} /><span><b>{a.company}</b>{a.role}</span>
      </Link>
      {a.step && !a.decisionId && <Steps application={a} />}
      <footer><span>{a.score === null ? "Added by you" : `${a.score}% match`}</span><StatusLine application={a} /></footer>
    </div>
  );
}

function Steps({ application: { step, held } }: { application: Schemas["Application"] }) {
  const at = steps.findIndex((s) => s.id === step);
  return (
    <div className={classes(styles.steps, held && styles.paused)} role="img" aria-label={`Step ${at + 1} of ${steps.length}: ${steps[at].full}`}>
      {steps.map((s, i) => <i key={s.id} data-is={i < at ? "past" : i === at ? "now" : undefined} />)}
    </div>
  );
}
