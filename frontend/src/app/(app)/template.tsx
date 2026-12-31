import type { ReactNode } from "react";
import styles from "./template.module.css";

/** Made anew for each screen, so each one fades in. */
export default function Template({ children }: { children: ReactNode }) {
  return <div className={styles.screen}>{children}</div>;
}
