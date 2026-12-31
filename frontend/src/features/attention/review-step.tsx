"use client";

import { fileUrl } from "@/api/client";
import { Button } from "@/components/button/button";
import { DownloadButton } from "@/components/download-button";
import { classes } from "@/lib/classes";
import { count } from "@/lib/format";
import type { Review } from "./decisions";
import styles from "./needs-attention.module.css";
import type { Settle } from "./use-settle";

/** Everything is filled in, and the person sees it before it goes. */
export function ReviewStep({ decision: { title, detail, answers, applications: [job] }, others, settle }: { decision: Review; others: number; settle: Settle }) {
  return (
    <div className={styles.item}>
      <h2>{title}</h2>
      <p>{detail}</p>
      <div className={styles.filled} tabIndex={0} role="region" aria-label="What will be sent">
        <dl>{answers.map(({ question, answer }) => <div key={question}><dt>{question}</dt><dd>{answer}</dd></div>)}</dl>
      </div>
      <p className={classes(styles.next, styles.keep)}>“Submit and stop asking” also sends {others ? `the ${count(others, "other")} waiting, and ` : ""}later ones, without showing you first.</p>
      <div className={styles.actions}>
        <Button look="primary" busy={settle.sending === "approve"} onClick={() => settle.send({ action: "approve", always: false })}>Submit it</Button>
        <Button busy={settle.sending === "approve"} onClick={() => settle.send({ action: "approve", always: true })}>Submit and stop asking</Button>
        <DownloadButton address={fileUrl.applicationResume(job.id)} name={`resume_${job.company.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.pdf`}>Résumé</DownloadButton>
      </div>
    </div>
  );
}
