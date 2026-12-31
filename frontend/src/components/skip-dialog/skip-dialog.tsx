import type { ReactNode } from "react";
import { Button } from "../button/button";
import { Dialog } from "../dialog/dialog";
import styles from "./skip-dialog.module.css";

export type SkipReason = "wrong_role" | "pay_too_low" | "posting_closed" | null;

/** Asks why, before a job is dropped. `company` adds the choice never to apply there again. */
export const SkipDialog = ({ open, onClose, title, company, onSkip, children }: {
  open: boolean; onClose: () => void; title: string; company?: string; onSkip: (reason: SkipReason, never: boolean) => void; children: ReactNode;
}) => (
  <Dialog open={open} onClose={onClose} title={title}>
    <p>{children}</p>
    <div className={styles.reasons}>
      <Button look="primary" onClick={() => onSkip(null, false)}>Just skip</Button>
      <Button onClick={() => onSkip("wrong_role", false)}>Wrong kind of role</Button>
      <Button onClick={() => onSkip("pay_too_low", false)}>Pay too low</Button>
      <Button onClick={() => onSkip("posting_closed", false)}>Posting is closed</Button>
      {company && <Button onClick={() => onSkip(null, true)}>Never apply to {company}</Button>}
    </div>
  </Dialog>
);
