"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import agentRing from "@/assets/agent-ring.webp";
import { queries } from "@/api/queries";
import { Button, ButtonLink, OutsideLink } from "@/components/button/button";
import { Cover, CoverStack } from "@/components/cover/cover";
import { Failed } from "@/components/notice/notice";
import { Pager } from "@/components/pager/pager";
import { Bone, BoneRow } from "@/components/skeleton/skeleton";
import { SkipDialog } from "@/components/skip-dialog/skip-dialog";
import { classes } from "@/lib/classes";
import { count, names } from "@/lib/format";
import { land } from "@/lib/fly";
import { routes } from "@/lib/routes";
import { useSwap } from "@/lib/use-swap";
import { useSwipe } from "@/lib/use-swipe";
import { steps } from "@/lib/steps";
import { whatNext, type Decision } from "./decisions";
import { DecisionList } from "./decision-list";
import { ManualStep } from "./manual-step";
import styles from "./needs-attention.module.css";
import { QuestionForm } from "./question-form";
import { ReviewStep } from "./review-step";
import { useInbox, type Inbox } from "./use-inbox";
import { useSettle } from "./use-settle";

export function NeedsAttention() {
  const inbox = useInbox(), { list, decisions, all, current, at, select } = inbox;
  const sheet = useRef<HTMLElement>(null), shown = useRef(current?.id), id = current?.id;

  // The cover flies up from the row that was pressed, and the next decision comes in from the side
  useLayoutEffect(() => { if (id) land(id, sheet.current?.querySelector("header img"), "collapse"); }, [id]);
  useSwap(sheet, id, inbox.from);
  const step = (by: number) => select((at + by + decisions.length) % decisions.length);
  const swipe = useSwipe(sheet, { axis: "x", can: () => decisions.length > 1, onSwipe: step });

  // J and K move. Typing in a field, or a question in front of the page, comes first.
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || decisions.length < 2) return;
      if ((event.target as Element).closest("input, textarea, select, dialog") || document.querySelector("dialog[open]")) return;
      const by = { j: 1, k: -1 }[event.key.toLowerCase()];
      if (by) { event.preventDefault(); select((at + by + decisions.length) % decisions.length); }
    };
    document.addEventListener("keydown", press);
    return () => document.removeEventListener("keydown", press);
  }, [decisions.length, at, select]);

  // When the one being read is settled, focus follows to the next, instead of getting lost
  useEffect(() => {
    if (shown.current && current && shown.current !== current.id && document.activeElement === document.body) sheet.current?.focus({ preventScroll: true });
    shown.current = current?.id;
  }, [current]);

  if (list.isError && !list.data) return <section className={styles.whole}><Failed what="What needs you" error={list.error} onRetry={() => list.refetch()} /></section>;
  if (!list.data) return <NeedsAttentionLoading />;
  if (!current) return <CaughtUp filtered={all.length > 0} onShowAll={() => inbox.setShow("all")} />;

  return (
    <div className={styles.inbox}>
      <DecisionList inbox={inbox} current={current} />
      <article ref={sheet} data-panel className={styles.case} tabIndex={-1} aria-label={current.title} onPointerDown={swipe}>
        <Heading decision={current} />
        <div className={styles.place}><Pager of="decision" loop page={at + 1} pages={decisions.length} onChange={(to) => select(to - 1)} /></div>
        <div className={styles.sheet}>
          <div key={current.id} className={styles.moving}><Current decision={current} inbox={inbox} /></div>
        </div>
      </article>
    </div>
  );
}

function Heading({ decision: { applications } }: { decision: Decision }) {
  const [first] = applications, one = applications.length === 1;
  return (
    <header className={styles.heading}>
      <CoverStack ids={applications.map((a) => a.id)} />
      <div><h2>{one ? first.company : count(applications.length, "application")}</h2><p>{one ? first.role : names(applications.map((a) => a.company))}</p></div>
      <i className={styles.joint} />
    </header>
  );
}

function Current({ decision, inbox }: { decision: Decision; inbox: Inbox }) {
  const status = useQuery({ ...queries.agent(), select: (agent) => agent.status }).data;
  const settle = useSettle(decision, inbox), [skipping, setSkipping] = useState(false);
  const { applications } = decision, [first] = applications, one = applications.length === 1;
  const next = whatNext(decision, inbox.all, status !== "paused" && status !== "stopped" && status !== "stopping");

  return (
    <>
      {decision.kind === "question" ? <QuestionForm decision={decision} next={next} settle={settle} />
        : decision.kind === "manual" ? <ManualStep decision={decision} next={next} settle={settle} />
        : <ReviewStep decision={decision} others={inbox.all.filter((d) => d.kind === "review" && d.id !== decision.id).length} settle={settle} />}

      <aside className={styles.aside}>
        <h3>{one ? "Where it stopped" : "Waiting on this"}</h3>
        {one
          ? <ol className={styles.steps}>{steps.map(({ id, full }, i) => {
              const here = steps.findIndex((s) => s.id === first.step);
              return <li key={id} className={classes(i < here && styles.past)} aria-current={i === here ? "step" : undefined}><i />{full}</li>;
            })}</ol>
          : <ul className={styles.jobs}>{applications.slice(0, 5).map((a) => (
              <li key={a.id}><Link href={routes.application(a.id)}><Cover id={a.id} /><span><b>{a.company}</b>{a.role}</span></Link></li>
            ))}{applications.length > 5 && <li className={styles.more}>and {applications.length - 5} more</li>}</ul>}
        <div className={styles.other}>
          {one && <OutsideLink href={first.url}>Open posting</OutsideLink>}
          {!decision.postponed && inbox.decisions.length > 1 && <Button look="outline" busy={settle.sending === "postpone"} onClick={() => settle.send({ action: "postpone" })}>Later</Button>}
          <Button look="outline" onClick={() => setSkipping(true)}>{one ? "Skip this job" : "Skip these jobs"}</Button>
        </div>
      </aside>
      <SkipDialog open={skipping} onClose={() => setSkipping(false)} title={one ? `Skip ${first.company}?` : `Skip ${applications.length} applications?`} company={one ? first.company : undefined}
        onSkip={(reason, never) => { setSkipping(false); settle.send({ action: "skip", reason, never }); }}>
        {names(applications.map((a) => a.company))} will move to Finished. You can undo this. A reason helps the agent choose better.
      </SkipDialog>
    </>
  );
}

function CaughtUp({ filtered, onShowAll }: { filtered: boolean; onShowAll: () => void }) {
  return (
    <section className={classes(styles.whole, styles.caughtUp)}>
      <Image src={agentRing} alt="" sizes="70vw" />
      <h1>You’re all caught up</h1>
      <p>{filtered ? "Nothing is open under this filter." : "The agent puts anything it can’t handle here."}</p>
      {filtered ? <Button look="primary" onClick={onShowAll}>Show everything</Button> : <ButtonLink look="primary" href={routes.live}>Back to Live Activity</ButtonLink>}
    </section>
  );
}

/** The same shapes at the same sizes, so nothing moves when the list arrives */
export const NeedsAttentionLoading = () => (
  <div className={styles.inbox} aria-busy="true">
    <section className={styles.list}><h1>Needs attention</h1><p className={styles.sum}><Bone width={240} /></p><div className={styles.filter}><Bone height={44} radius={22} /></div>
      <div className={styles.rows}>{Array.from({ length: 6 }, (_, i) => <div key={i} style={{ height: 68 }}><BoneRow /></div>)}</div></section>
    <div className={styles.case}>
      <header className={styles.heading}><Bone width={60} height={60} radius={15} /><div><h2><Bone width={150} height={24} /></h2><p><Bone width={110} /></p></div><i className={styles.joint} /></header>
      <div className={styles.sheet}><div className={styles.moving}><div className={styles.item}><Bone width="60%" height={30} radius={10} /><Bone width="80%" /></div><aside className={styles.aside} /></div></div>
    </div>
  </div>
);
