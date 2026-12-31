"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Schemas } from "@/api/client";
import { queries } from "@/api/queries";
import { Button } from "@/components/button/button";
import { RollingNumber } from "@/components/number/number";
import { Bone } from "@/components/skeleton/skeleton";
import { statusName } from "@/lib/agent-status";
import { classes } from "@/lib/classes";
import { clock, dayInSentence } from "@/lib/format";
import { routes } from "@/lib/routes";
import { stepOf } from "@/lib/steps";
import { useCrossfade } from "@/lib/use-crossfade";
import styles from "./top-bar.module.css";
import { useAgentControls } from "./use-agent-controls";

type Agent = Schemas["Agent"];

/** What the agent is doing, in one line */
function doing({ status, task, nextRunAt, blockedReason, today }: Agent, applyingNow: number): ReactNode {
  switch (status) {
    case "running": {
      if (!task) return "Picking the next job";
      const step = stepOf(task.step), others = applyingNow - 1;
      return `${step.doing} ${step.with} ${task.company}${others > 0 ? `, plus ${others} more` : ""}`;
    }
    case "paused": return "Applications wait until you resume";
    case "sleeping": {
      const next = nextRunAt ? `Next run ${dayInSentence(nextRunAt)} at ${clock(nextRunAt)}` : "Waiting for its next run";
      return today.submitted >= today.limit ? `Daily limit reached. ${next}` : next;
    }
    case "blocked": return <>{blockedReason?.message ?? "The agent can’t work."} <Link href={routes.profile}>Open Profile</Link></>;
    case "stopping": return "Halting every application";
    case "stopped": return "Nothing runs until you resume";
  }
}

export function TopBar() {
  const agent = useQuery(queries.agent()), overview = useQuery(queries.overview());
  const { send, sending, result } = useAgentControls();
  const now = agent.data;

  if (!now) return agent.isError ? (
    <header className={styles.bar}>
      <div className={styles.status} role="alert"><p className={classes(styles.state, styles.stopped)}><i />No status</p><div className={styles.say}><p>{agent.error.message}</p></div></div>
      <div className={styles.controls}><Button icon="again" busy={agent.isFetching} onClick={() => agent.refetch()}>Try again</Button></div>
    </header>
  ) : <LoadingBar />;

  const { status, today } = now, words = doing(now, overview.data?.applyingNow ?? 0), held = status === "paused" || status === "stopped";
  const stale = agent.isError ? `Can’t reach the agent. This is from ${clock(new Date(agent.dataUpdatedAt).toISOString())}.` : null;

  return (
    <header className={styles.bar}>
      <div className={styles.status}>
        <State status={status} />
        <div className={styles.say}>
          <Doing running={status === "running"} words={typeof words === "string" ? words : status}>{words}</Doing>
          <p className={classes(styles.result, (stale || result?.failed) && styles.failed)} role="status">{stale ?? result?.text}</p>
        </div>
      </div>
      <Quota {...today} />
      <div className={styles.controls}>
        {held
          ? <Button look="primary" icon="play" busy={sending === "resume"} onClick={() => send("resume")}>Resume</Button>
          : <Button icon="pause" className={styles.compact} busy={sending === "pause"} disabled={status !== "running" && status !== "sleeping"} onClick={() => send("pause")}>Pause</Button>}
        <Button icon="again" className={styles.compact} busy={sending === "run"} disabled={status === "stopping"} onClick={() => send("run")}>Run once now</Button>
        <Button look="danger" icon="stop" disabled={status === "stopping" || status === "stopped"} onClick={() => send("stop")}>Stop all</Button>
      </div>
    </header>
  );
}

// Their words change often, so each fades into the next
function State({ status }: { status: Agent["status"] }) {
  return <p ref={useCrossfade<HTMLParagraphElement>(status)} className={classes(styles.state, styles[status])}><i />{statusName[status]}</p>;
}
function Doing({ words, running, children }: { words: string; running: boolean; children: ReactNode }) {
  return <p ref={useCrossfade<HTMLParagraphElement>(words)} className={styles.doing}><span data-sheen={running || undefined}>{children}</span></p>;
}

/** How many went out today, out of the most allowed. One mark for each, until there are too many to see. */
function Quota({ submitted, limit }: Agent["today"]) {
  return (
    <div className={styles.quota}>
      <p id="quota"><b><RollingNumber value={submitted} /> / {limit}</b> submitted today</p>
      <div className={styles.marks} role="progressbar" aria-labelledby="quota" aria-valuemin={0} aria-valuemax={limit} aria-valuenow={Math.min(submitted, limit)}>
        {limit <= 40
          ? Array.from({ length: limit }, (_, i) => <i key={i} data-on={i < submitted || undefined} />)
          : <i data-on style={{ flex: "none", width: `${Math.min(100, (submitted / limit) * 100)}%` }} />}
      </div>
    </div>
  );
}

// The same shapes at the same sizes, so nothing moves when the status arrives
const LoadingBar = () => (
  <header className={styles.bar} aria-busy="true">
    <div className={styles.status}><p className={styles.state}><i />Loading…</p><div className={styles.say}><p className={styles.doing}><Bone width={200} height="1.3em" /></p></div></div>
    <div className={styles.quota}><p><Bone width={130} height="1.3em" /></p><div className={styles.marks}>{Array.from({ length: 25 }, (_, i) => <i key={i} />)}</div></div>
    <div className={styles.controls}><Bone width={90} height={44} radius={22} /><Bone width={110} height={44} radius={22} /></div>
  </header>
);
