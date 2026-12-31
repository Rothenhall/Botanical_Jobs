import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Icon, type IconName } from "../icon/icon";
import { classes } from "@/lib/classes";
import styles from "./button.module.css";

interface Look {
  /** `primary` for the one main action, `danger` for stopping things, `outline` for the least important */
  look?: "plain" | "primary" | "danger" | "outline";
  icon?: IconName;
  children: ReactNode;
}

const Inside = ({ icon, busy, children }: { icon?: IconName; busy?: boolean; children: ReactNode }) => (
  <>{busy ? <i className={styles.spinner} /> : icon && <Icon name={icon} />}<span className={styles.label}>{children}</span></>
);

/** `busy` shows a spinner and ignores further presses, but keeps keyboard focus where it is. */
export function Button({ look = "plain", icon, busy = false, className, onClick, children, ...rest }: Look & { busy?: boolean } & ComponentProps<"button">) {
  return (
    <button type="button" className={classes(styles.button, styles[look], className)} aria-disabled={busy || undefined} aria-busy={busy || undefined} onClick={busy ? undefined : onClick} {...rest}>
      <Inside icon={icon} busy={busy}>{children}</Inside>
    </button>
  );
}

/** Goes to another screen */
export const ButtonLink = ({ look = "plain", icon, className, children, ...rest }: Look & ComponentProps<typeof Link>) => (
  <Link className={classes(styles.button, styles[look], className)} {...rest}><Inside icon={icon}>{children}</Inside></Link>
);

/** Opens another website in a new tab */
export const OutsideLink = ({ look = "outline", href, children }: Omit<Look, "icon"> & { href: string }) => (
  <a className={classes(styles.button, styles[look])} href={href} target="_blank" rel="noopener noreferrer">
    <Inside icon="external">{children}<span className="visually-hidden"> (opens in a new tab)</span></Inside>
  </a>
);

/** A round button with only an icon. `label` is what a screen reader says. */
export const IconButton = ({ icon, label, className, ...rest }: { icon: IconName; label: string } & Omit<ComponentProps<"button">, "children">) => (
  <button type="button" className={classes(styles.button, styles.round, className)} aria-label={label} {...rest}><Icon name={icon} /></button>
);
