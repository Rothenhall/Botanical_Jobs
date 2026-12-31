"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import { fileUrl } from "@/api/client";
import { Button, OutsideLink } from "@/components/button/button";
import { DownloadButton } from "@/components/download-button";
import { classes } from "@/lib/classes";
import type { Manual } from "./decisions";
import styles from "./needs-attention.module.css";
import type { Settle } from "./use-settle";

const host = (address: string) => { try { return new URL(address).hostname.replace(/^www\./, ""); } catch { return address; } };

/** Only a person can do this. It happens on the employer's own site, in a new tab. Opening that does not settle anything. */
export function ManualStep({ decision, next, settle }: { decision: Manual; next: string; settle: Settle }) {
  const { step, title, detail, openUrl, fileName, applications } = decision, where = host(openUrl), one = applications.length === 1;
  const done = (label: string) => <Button look="primary" icon="check" busy={settle.sending === "clear"} onClick={() => settle.send({ action: "clear" })}>{label}</Button>;
  const open = <OutsideLink look="plain" href={openUrl}>Open<span className={styles.rest}> {where}</span></OutsideLink>;

  return (
    <div className={styles.item}>
      <h2>{title}</h2>
      <p>{detail}</p>
      <ol className={styles.guide}>
        {step === "captcha" && <><Do then={open}>Open the form and complete the check.</Do><Do then={done("I’ve done it")}>Then hand it back.</Do></>}
        {step === "login" && <><Do then={open}>Sign in on their site. The agent never sees your password.</Do><Do then={done("I’ve signed in")}>Then hand it back.</Do></>}
        {step === "upload" && <>
          <Do then={<DownloadButton address={fileUrl.applicationResume(applications[0].id)} name={fileName ?? "resume.pdf"}>Download<span className={styles.rest}> résumé</span></DownloadButton>}>Save the agent’s file{fileName && <span className={styles.rest}>, <b>{fileName}</b></span>}.</Do>
          <Do then={open}>Attach it to the form.</Do><Do then={done("I’ve attached it")}>Then hand it back.</Do>
        </>}
        {step === "email_code" && <Do wide then={<Code settle={settle} />}>Find the code in your email and enter it here.</Do>}
        {step === "unconfirmed" && <>
          <Do then={open}>Look for a confirmation there, or in your email.</Do>
          <Do wide then={<><Button look="primary" busy={settle.sending === "clear"} onClick={() => settle.send({ action: "clear", arrived: true })}>Yes, it arrived</Button><Button busy={settle.sending === "clear"} onClick={() => settle.send({ action: "clear", arrived: false })}>No, submit again</Button></>}>Did your application arrive?</Do>
        </>}
      </ol>
      <div className={styles.actions}>
        <p className={styles.next}>{next}</p>
        {one && step !== "unconfirmed" && <Button busy={settle.sending === "applied"} onClick={() => settle.send({ action: "applied" })}>I submitted it myself</Button>}
      </div>
    </div>
  );
}

/** One step. `wide` puts what to do under the text on narrow screens, when it has no room beside it. */
const Do = ({ children, then, wide }: { children: ReactNode; then: ReactNode; wide?: boolean }) => <li className={classes(wide && styles.wide)}><p>{children}</p><div className={styles.do}>{then}</div></li>;

function Code({ settle }: { settle: Settle }) {
  const [code, setCode] = useState(""), [problem, setProblem] = useState(false), id = useId();
  const submit = (event: FormEvent) => { event.preventDefault(); if (code.trim()) settle.send({ action: "clear", code: code.trim() }); else setProblem(true); };
  return (
    <form className={styles.code} onSubmit={submit}>
      <input value={code} onChange={(event) => { setCode(event.target.value); setProblem(false); }} inputMode="numeric" autoComplete="one-time-code" aria-label="Code from the email" aria-invalid={problem || undefined} aria-describedby={id} />
      <Button type="submit" look="primary" busy={settle.sending === "clear"}>Confirm</Button>
      <p id={id} className={classes(styles.wrong)} role="alert">{problem && "Enter the code first."}</p>
    </form>
  );
}
