import Link from "next/link";
import type { Schemas } from "@/api/client";
import { classes } from "@/lib/classes";
import { dayInSentence, isSoon, when } from "@/lib/format";
import { routes } from "@/lib/routes";
import { stepOf } from "@/lib/steps";
import styles from "./pipeline.module.css";

/** The one thing worth knowing about an application right now */
export function StatusLine({ application: a }: { application: Schemas["Application"] }) {
  if (a.decisionId) return <Link className={styles.badge} href={routes.decision(a.decisionId)}>Needs attention<span className="visually-hidden">: {a.company}</span></Link>;
  if (a.stage === "applying") return <span>{a.held || !a.step ? "On hold" : stepOf(a.step).full}</span>;
  if (a.dueAt) return <span className={classes(styles.next, isSoon(a.dueAt) && styles.soon)}>{a.note || "Date set"}, {dayInSentence(a.dueAt)}</span>;
  if (a.note) return <span className={styles.next}>{a.note}</span>;
  if (!a.submittedAt) return <span>Nothing was sent</span>;
  return <span>{a.submittedBy === "you" ? "Submitted by you" : "Sent"} {when(a.submittedAt).replace(/^Yesterday$/, "yesterday")}</span>;
}
