import type { ReactNode } from "react";
import styles from "./icon.module.css";

const shapes = {
  activity: <><path d="M3 12h4l3-8 4 16 3-8h4"/></>,
  attention: <><path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 10v4.5M12 17.4v.1"/></>,
  pipeline: <><rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="9.5" y="4" width="5" height="10" rx="1.5"/><rect x="16" y="4" width="5" height="13" rx="1.5"/></>,
  profile: <><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4-6.5 8-6.5s7 2 8 6.5"/></>,
  left: <><path d="m15 5-7 7 7 7"/></>,
  right: <><path d="m9 5 7 7-7 7"/></>,
  pause: <><path d="M8 5v14M16 5v14"/></>,
  play: <><path d="M7 4.5v15l12-7.5-12-7.5Z"/></>,
  again: <><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 3v5h-5"/></>,
  stop: <><rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor"/></>,
  external: <><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></>,
  close: <><path d="M6 6l12 12M18 6 6 18"/></>,
  search: <><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></>,
  file: <><path d="M6 3h8l4 4v14H6V3Z"/><path d="M14 3v4h4"/></>,
  check: <><path d="m5 12.5 4.5 4.5L19 7.5"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  dash: <path d="M7 12h10"/>,
  info: <><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.1"/></>,
  link: <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>,
  send: <path d="M12 19V5M6 11l6-6 6 6"/>,
  upload: <path d="M12 16V4M7 9l5-5 5 5M4 17v3h16v-3"/>,
  trash: <path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>,
  expand: <path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>,
  download: <path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof shapes;

/** A 24-pixel line icon. It is decoration: the label belongs on the button or link around it. */
export const Icon = ({ name, size = 20 }: { name: IconName; size?: number }) => (
  <svg className={styles.icon} viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">{shapes[name]}</svg>
);
