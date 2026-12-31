"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/button/button";
import { Icon } from "@/components/icon/icon";
import { classes } from "@/lib/classes";
import { count } from "@/lib/format";
import type { StepProps } from "./choices";
import { StepFrame } from "./step-frame";
import styles from "./steps.module.css";
import type { useResume } from "./use-resume";

const ACCEPT = ".pdf,.doc,.docx,.txt,.md";

/** Takes the résumé, then shows what was found in it, one thing after another */
export function ResumeStep({ resume, onNext, ...step }: StepProps & { resume: ReturnType<typeof useResume> }) {
  const [over, setOver] = useState(false), files = useRef<HTMLInputElement>(null);
  const { state, name, problem, found, revealing } = resume, reading = state === "reading" || revealing, choose = () => files.current?.click();
  return (
    <StepFrame {...step} title="Add your résumé" next={{ words: "Continue", busy: state === "reading", disabled: state !== "ready" && state !== "reading", onPress: onNext }}
      extra={state === "ready" && !revealing && <Button look="outline" onClick={choose}>Use another file</Button>} note={state === "ready" ? problem : undefined}>
      <input ref={files} type="file" hidden accept={ACCEPT} aria-label="Your résumé" onChange={(event) => { const [file] = event.target.files ?? []; event.target.value = ""; if (file) resume.take(file); }} />
      {state === "none" || state === "failed" ? (
        <div className={classes(styles.drop, over && styles.over)} onClick={choose} onDragOver={(event) => { event.preventDefault(); setOver(true); }} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false); }} onDrop={(event) => { event.preventDefault(); setOver(false); const [file] = event.dataTransfer.files; if (file) resume.take(file); }}>
          <span className={styles.large}>{state === "failed" ? "I couldn’t read that one" : "Drop your résumé here"}</span>
          {problem ? <span className={styles.wrong} role="alert">{problem}</span> : <span>PDF, Word or text, up to 10 MB</span>}
          <Button look="primary" onClick={(event) => { event.stopPropagation(); choose(); }}>{problem ? "Choose another file" : "Choose a file"}</Button>
        </div>
      ) : (
        <div className={classes(styles.reading, reading && styles.on)}>
          <div className={styles.sheet}><i /><b>{name}</b><span>{reading ? "Reading your résumé" : `Read. ${count(found.length, "fact")} found`}</span></div>
          <ul aria-label="Found so far">
            {(state === "reading" ? [] : found).map(({ label, value }) => <li key={label}><Icon name="check" /><span>{label}</span><b>{value}</b></li>)}
            {state === "ready" && !found.length && !revealing && <li className={styles.nothing}>I couldn’t pick out any details. You can write them yourself on the next steps.</li>}
          </ul>
        </div>
      )}
    </StepFrame>
  );
}
