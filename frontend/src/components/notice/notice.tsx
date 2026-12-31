import type { ReactNode } from "react";
import { Button } from "../button/button";
import styles from "./notice.module.css";

/** Nothing here yet: says what will appear, or what to do next */
export const Empty = ({ children }: { children: ReactNode }) => <p className={styles.notice}>{children}</p>;

/** Something did not load: says what, why, and offers to try again */
export const Failed = ({ what, error, onRetry, retrying = false }: { what: string; error: Error; onRetry: () => void; retrying?: boolean }) => (
  <div className={styles.notice} role="alert">
    <p><b>{what} didn’t load.</b> {error.message}</p>
    <Button icon="again" busy={retrying} onClick={onRetry}>Try again</Button>
  </div>
);
