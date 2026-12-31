import type { FormEvent, ReactNode } from "react";
import styles from "./dialog-form.module.css";

/** The fields of a window, with its buttons below. It never sends the page away. */
export const DialogForm = ({ onSend, actions, children }: { onSend: () => void; actions?: ReactNode; children: ReactNode }) => (
  <form className={styles.form} noValidate onSubmit={(event: FormEvent) => { event.preventDefault(); onSend(); }}>
    {children}
    {actions && <div className={styles.actions}>{actions}</div>}
  </form>
);
