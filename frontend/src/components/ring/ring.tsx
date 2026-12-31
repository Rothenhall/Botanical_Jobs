import { classes } from "@/lib/classes";
import styles from "./ring.module.css";

/** The agent's picture. It turns while the agent works. */
export const Ring = ({ turning = false, size = 34 }: { turning?: boolean; size?: number }) => (
  <i className={classes(styles.ring, turning && styles.turning)} style={{ width: size, height: size }} aria-hidden="true" />
);
