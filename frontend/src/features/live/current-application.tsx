"use client";

import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import agentRing from "@/assets/agent-ring.webp";
import type { Schemas } from "@/api/client";
import { queries } from "@/api/queries";
import { Button, ButtonLink, OutsideLink } from "@/components/button/button";
import { Cover } from "@/components/cover/cover";
import { Failed } from "@/components/notice/notice";
import { Pager } from "@/components/pager/pager";
import { Bone } from "@/components/skeleton/skeleton";
import { useAgentControls } from "@/features/shell/use-agent-controls";
import { count, names } from "@/lib/format";
import { routes } from "@/lib/routes";
import { stepOf, steps } from "@/lib/steps";
import { SLIDE, timing } from "@/styles/motion";
import styles from "./current-application.module.css";

type Agent = Schemas["Agent"];
type Application = Schemas["Application"];

/** The biggest thing on the page: the application in progress, or what comes next when there is none. */
export function CurrentApplication() {
  const agent = useQuery(queries.agent());
  const applying = useQuery(queries.applications({ stage: "applying", pageSize: 100 }));
  const [chosen, setChosen] = useState<string | null>(null), [from, setFrom] = useState(1);

  // One that waits for the person is under Needs attention, not here. A fixed order keeps the pages still while they move.
  const moving = applying.data?.items.filter((job) => !job.decisionId).sort((a, b) => a.id.localeCompare(b.id));
  const at = Math.max(0, moving?.findIndex((job) => job.id === chosen) ?? 0), job = moving?.[at];

  let shown: { key: string; content: ReactNode };
  if (!agent.data || !moving) {
    const failed = [agent, applying].find((x) => x.isError && !x.data);
    shown = failed
      ? { key: "failed", content: <Failed what="The current application" error={failed.error!} retrying={failed.isFetching} onRetry={() => { agent.refetch(); applying.refetch(); }} /> }
      : { key: "loading", content: <Loading /> };
  } else if (job) {
    shown = {
      key: job.id,
      content: <InProgress job={job} status={agent.data.status} pager={
        <Pager of="application" loop page={at + 1} pages={moving.length} onChange={(to) => { setFrom(to > at + 1 ? 1 : -1); setChosen(moving[to - 1].id); }} />
      } />,
    };
  } else shown = { key: "idle", content: <Idle agent={agent.data} /> };

  return (
    <section className={styles.stage} aria-label="Current application">
      <i className={styles.joint} />
      <Image className={styles.art} src={agentRing} alt="" preload sizes="(max-width: 699px) 60vw, 50vw" />
      <AnimatePresence mode="wait" initial={false}>
        <m.div key={shown.key} className={styles.copy}
          initial={{ opacity: 0, x: from * SLIDE, filter: "blur(4px)" }} animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, x: -from * SLIDE, filter: "blur(4px)", transition: timing.leave }} transition={timing.arrive}>
          {shown.content}
        </m.div>
      </AnimatePresence>
    </section>
  );
}

function InProgress({ job, status, pager }: { job: Application; status: Agent["status"]; pager: ReactNode }) {
  const running = status === "running" && !job.held, step = stepOf(job.step ?? "posting"), index = steps.indexOf(step);
  return (
    <>
      <div className={styles.over}>{running ? "Applying now" : status === "stopping" ? "Stopping" : "On hold"}{pager}</div>
      <div className={styles.job}>
        <Cover id={job.id} className={styles.cover} />
        <div>
          <h2>{job.company}</h2>
          <p><span className={styles.role}>{job.role}</span>{job.score !== null && <span className={styles.score}>{job.score}% match</span>}</p>
        </div>
      </div>
      <ol className={styles.track} data-moving={running || undefined}>
        {steps.map(({ id, name }, i) => (
          <li key={id} aria-current={i === index ? "step" : undefined} data-past={i < index || undefined}><i />{name}{i < index && <span className="visually-hidden"> done</span>}</li>
        ))}
      </ol>
      <div className={styles.actions}>
        <p className={styles.now} role="status">{running ? step.doing : `Holding at ${step.name.toLowerCase()}`}</p>
        <ButtonLink href={routes.application(job.id)}>View application</ButtonLink>
        <OutsideLink href={job.url}>Open posting</OutsideLink>
      </div>
    </>
  );
}

function Idle({ agent: { status, today } }: { agent: Agent }) {
  const next = useQuery(queries.applications({ stage: "queued", sort: "next", pageSize: 3 })).data;
  const { send, sending } = useAgentControls();
  const full = today.submitted >= today.limit;
  const title = { running: "Picking your next job", sleeping: full ? "Done for today" : "Resting between runs", paused: "Paused", blocked: "Waiting for you", stopping: "Stopping", stopped: "Stopped" }[status];
  return (
    <>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.lead}>
        {today.submitted > 0 && `${count(today.submitted, "application")} went out today. `}
        {!next ? "" : next.total ? `Up next: ${names(next.items.map((x) => x.company)).replace(/and \d+ more$/, `and ${next.total - 1} more`)}.` : "The agent looks for new roles on its next run."}
      </p>
      {(status === "paused" || status === "stopped") && <div className={styles.actions}><Button look="primary" icon="play" busy={sending === "resume"} onClick={() => send("resume")}>Resume the agent</Button></div>}
      {status === "sleeping" && !full && <div className={styles.actions}><Button look="primary" icon="again" busy={sending === "run"} onClick={() => send("run")}>Look for jobs now</Button></div>}
      {status === "blocked" && <div className={styles.actions}><ButtonLink look="primary" href={routes.profile}>Open Profile</ButtonLink></div>}
    </>
  );
}

// The same shapes at the same sizes, so nothing moves when the real thing arrives
const Loading = () => (
  <>
    <div className={styles.over} aria-busy="true" role="status" aria-label="Loading the current application"><Bone width={120} /></div>
    <div className={styles.job}><i className={styles.cover}><Bone height="100%" radius={20} /></i><div><h2><Bone width={220} height="0.8em" radius={12} /></h2><p><Bone width={180} /></p></div></div>
    <div className={styles.track}>{steps.map(({ id }) => <span key={id}><i />{"\u00a0"}</span>)}</div>
    <div className={styles.actions}><Bone width={300} height={44} radius={22} /></div>
  </>
);
