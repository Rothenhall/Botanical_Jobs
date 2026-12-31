import { Button } from "@/components/button/button";
import { Dialog } from "@/components/dialog/dialog";
import { names } from "@/lib/format";
import styles from "./needs-attention.module.css";
import type { SkipReason } from "./use-settle";

export function SkipDialog({ open, onClose, companies, onSkip }: { open: boolean; onClose: () => void; companies: string[]; onSkip: (reason: SkipReason, never: boolean) => void }) {
  const one = companies.length === 1;
  return (
    <Dialog open={open} onClose={onClose} title={one ? `Skip ${companies[0]}?` : `Skip ${companies.length} applications?`}>
      <p>{names(companies)} will move to Finished. You can undo this. A reason helps the agent choose better.</p>
      <div className={styles.reasons}>
        <Button look="primary" onClick={() => onSkip(null, false)}>Just skip</Button>
        <Button onClick={() => onSkip("wrong_role", false)}>Wrong kind of role</Button>
        <Button onClick={() => onSkip("pay_too_low", false)}>Pay too low</Button>
        <Button onClick={() => onSkip("posting_closed", false)}>Posting is closed</Button>
        {one && <Button onClick={() => onSkip(null, true)}>Never apply to {companies[0]}</Button>}
      </div>
    </Dialog>
  );
}
