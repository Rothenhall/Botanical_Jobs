import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Icon, type IconName } from "../icon/icon";
import { classes } from "@/lib/classes";
import styles from "./button.module.css";

interface Look {
  /** `primary` for the one main action, `danger` for stopping things, `outline` for the least important */
  look?: "plain" | "primary" | "danger" | "outline";
  icon?: IconName;
  size?: "normal" | "small";
  children: ReactNode;
}

const Inside = ({ icon, busy, children }: { icon?: IconName; busy?: boolean; children: ReactNode }) => (
  <>{busy ? <i className={styles.spinner} /> : icon && <Icon name={icon} />}<span className={styles.label}>{children}</span></>
);

/** `busy` shows a spinner and ignores further presses, but keeps keyboard focus where it is. */
export function Button({ look = "plain", size, icon, busy = false, className, onClick, children, ...rest }: Look & { busy?: boolean } & ComponentProps<"button">) {
  return (
    <button type="button" data-fill data-light={look === "primary" || undefined} className={classes(styles.button, styles[look], size === "small" && styles.small, className)} aria-disabled={busy || undefined} aria-busy={busy || undefined} onClick={busy ? undefined : onClick} {...rest}>
      <Inside icon={icon} busy={busy}>{children}</Inside>
    </button>
  );
}

/** Goes to another screen */
export const ButtonLink = ({ look = "plain", size, icon, className, children, ...rest }: Look & ComponentProps<typeof Link>) => (
  <Link data-fill data-light={look === "primary" || undefined} className={classes(styles.button, styles[look], size === "small" && styles.small, className)} {...rest}><Inside icon={icon}>{children}</Inside></Link>
);

/** Opens another website in a new tab */
export const OutsideLink = ({ look = "outline", href, children }: Omit<Look, "icon" | "size"> & { href: string }) => (
  <a data-fill className={classes(styles.button, styles[look])} href={href} target="_blank" rel="noopener noreferrer">
    <Inside icon="external">{children}<span className="visually-hidden"> (opens in a new tab)</span></Inside>
  </a>
);

/** A round button with only an icon. `label` is what a screen reader says. */
export const IconButton = ({ icon, label, className, ...rest }: { icon: IconName; label: string } & Omit<ComponentProps<"button">, "children">) => (
  <button type="button" data-fill data-tip={label} className={classes(styles.button, styles.round, className)} aria-label={label} {...rest}><Icon name={icon} /></button>
);

/** Opens another website in a new tab, with only an icon */
export const IconLink = ({ icon, label, href }: { icon: IconName; label: string; href: string }) => (
  <a data-fill data-tip={label} className={classes(styles.button, styles.round)} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} (opens in a new tab)`}><Icon name={icon} /></a>
);

/** Goes to another screen, with only an icon */
export const IconButtonLink = ({ icon, label, href }: { icon: IconName; label: string; href: string }) => (
  <Link data-fill data-tip={label} className={classes(styles.button, styles.round)} href={href} aria-label={label}><Icon name={icon} /></Link>
);
