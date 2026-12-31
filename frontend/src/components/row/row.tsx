import Link from "next/link";
import type { ReactNode } from "react";
import { classes } from "@/lib/classes";
import styles from "./row.module.css";

interface Props {
  picture: ReactNode;
  title: ReactNode;
  detail?: ReactNode;
  /** On the right, such as a time */
  aside?: ReactNode;
  /** `warn` when it needs the person */
  tone?: "normal" | "warn";
  /** Where it goes. Without one, the row is plain text. */
  href?: string;
}

/** One line of a list: a picture, a title and a detail */
export function Row({ picture, title, detail, aside, tone, href }: Props) {
  const inside = <>{picture}<span className={styles.text}><b className={classes(!detail && styles.sentence)}>{title}</b>{detail && <span>{detail}</span>}</span>{aside && <span className={styles.aside}>{aside}</span>}</>;
  const look = classes(styles.row, tone === "warn" && styles.warn);
  return href ? <Link className={classes(look, styles.link)} href={href}>{inside}</Link> : <div className={look}>{inside}</div>;
}
