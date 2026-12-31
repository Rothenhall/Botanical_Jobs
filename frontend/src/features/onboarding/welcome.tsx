"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import hero from "@/assets/agent-ring.webp";
import { ButtonLink } from "@/components/button/button";
import { Cover } from "@/components/cover/cover";
import { Spoken } from "@/components/spoken/spoken";
import { useLean } from "@/lib/use-lean";
import { play } from "@/styles/play";
import { Brand } from "./brand";
import styles from "./welcome.module.css";

/** Kinds of work, not companies: naming employers here would sound as if they had agreed to it */
const WORK = ["Product engineer", "Data analyst", "UX designer", "Account manager", "Nurse", "Marketing lead", "Teacher", "Site engineer", "Recruiter", "Accountant"];

/** The first page anyone sees. `next` is where setting up starts, or carries on. */
export function Welcome({ next, started }: { next: string; started: boolean }) {
  const copy = useRef<HTMLDivElement>(null), { picture, over } = useLean<HTMLDivElement>();
  useLayoutEffect(() => {
    [...copy.current!.children].forEach((part, i) => play(part, [{ opacity: 0, transform: "translateY(10px)", filter: "blur(3px)" }, { opacity: 1, transform: "none", filter: "none" }], "content", { delay: 100 + i * 50 }));
  }, []);
  return (
    <main className={styles.welcome} {...over}>
      <i className={styles.joint} />
      <div ref={picture} className={styles.picture}><Image src={hero} alt="Résumé pages flowing through a chrome ring" fill sizes="(max-width: 699px) 100vw, 66vw" preload /></div>
      <div ref={copy} className={styles.copy}>
        <Brand />
        <h1><Spoken>Stop filling in job applications</Spoken></h1>
        <p className={styles.lead}>Your agent finds jobs that fit, fills in the forms and sends them. When it isn’t sure, it asks you.</p>
        <div><ButtonLink look="primary" className={styles.go} href={next}>{started ? "Carry on setting up" : "Set up my agent"}</ButtonLink></div>
        <p className={styles.soft}>{started ? "Everything you saved is still here. Nothing is sent until you say so." : "Six short steps. Nothing is sent until you say so."}</p>
        <div className={styles.work} aria-hidden="true"><div>{[0, 1].map((half) => <p key={half}>{WORK.map((kind) => <span key={kind}><Cover id={kind} />{kind}</span>)}</p>)}</div></div>
      </div>
    </main>
  );
}
