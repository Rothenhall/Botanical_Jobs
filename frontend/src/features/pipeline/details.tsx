"use client";

import { useQuery } from "@tanstack/react-query";
import * as m from "motion/react-m";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type UIEvent } from "react";
import { ApiError, type Schemas } from "@/api/client";
import { queries } from "@/api/queries";
import { Button, ButtonLink, IconButton } from "@/components/button/button";
import { Cover } from "@/components/cover/cover";
import { Failed } from "@/components/notice/notice";
import { Segmented } from "@/components/segmented/segmented";
import { Bone } from "@/components/skeleton/skeleton";
import { SkipDialog } from "@/components/skip-dialog/skip-dialog";
import { classes } from "@/lib/classes";
import { land, takeOff } from "@/lib/fly";
import { routes } from "@/lib/routes";
import { stageName } from "@/lib/stages";
import { useSwipe } from "@/lib/use-swipe";
import { SLIDE, timing } from "@/styles/motion";
import { riseInTurn } from "@/styles/play";
import styles from "./details.module.css";
import { HeardBack } from "./heard-back";
import { Job, Sent, Timeline } from "./details-tabs";
import { Prepare } from "./prepare";
import { useSettleApplication } from "./use-settle-application";
import { useMoves } from "./use-progress";

type Detail = Schemas["ApplicationDetail"];
type Tab = "prepare" | "timeline" | "job" | "sent";

/** Everything about one application, in a panel beside the board */
export function Details({ id, onClose }: { id: string; onClose: () => void }) {
  const loaded = useQuery(queries.application(id)), move = useMoves().filter((x) => x.application.id === id).at(-1);
  const panel = useRef<HTMLElement>(null), cover = useRef<HTMLDivElement>(null), pull = useSwipe(panel, { axis: "y", can: (way) => way === 1, onSwipe: onClose });
  const close = () => { takeOff(id, cover.current?.querySelector("img")); onClose(); };

  // What was just recorded shows at once
  const a: Detail | undefined = loaded.data && move ? { ...loaded.data, ...(move.to === "offer" || move.to === "rejected" ? { stage: "finished", outcome: move.to } : { stage: move.to, outcome: null }), dueAt: null, note: "" } : loaded.data;

  // The picture flies in from the card that was pressed, and the reader's place follows it
  useLayoutEffect(() => { land(id, cover.current?.querySelector("img"), "expand"); panel.current?.focus({ preventScroll: true }); }, [id]);
  const ready = Boolean(a);
  useEffect(() => { if (ready && panel.current) riseInTurn(panel.current.querySelectorAll("[data-rise]")); }, [id, ready]);

  const missing = loaded.error instanceof ApiError && loaded.error.status === 404;
  return (
    <m.aside ref={panel} className={styles.details} aria-label={a ? `${a.company}, ${a.role}` : "Application details"} tabIndex={-1} data-details
      onKeyDown={(event) => { if (event.key === "Escape" && !event.defaultPrevented && !(event.target as Element).closest("dialog")) close(); }}
      initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0, transition: timing.collapse }} exit={{ opacity: 0, x: 60, transition: timing.side }}>
      <Body key={id} application={a} cover={cover} onPull={pull} onClose={close}
        instead={missing ? <div className={styles.missing}><h2>This application isn’t here</h2><p>The link may be old, or the application was removed.</p><Button onClick={close}>Close</Button></div>
          : loaded.isError && !a ? <Failed what="This application" error={loaded.error} retrying={loaded.isFetching} onRetry={() => loaded.refetch()} /> : null} id={id} />
    </m.aside>
  );
}

function Body({ id, application: a, cover, instead, onPull, onClose }: { id: string; application?: Detail; cover: React.RefObject<HTMLDivElement | null>; instead: React.ReactNode; onPull: (event: React.PointerEvent<HTMLElement>) => void; onClose: () => void }) {
  const [chosen, setChosen] = useState<Tab | null>(null), [slim, setSlim] = useState(false), [read, setRead] = useState(0);
  const waiting = a?.stage === "reply" || a?.stage === "interview", dated = waiting || a?.outcome === "offer";
  const tabs: { value: Tab; label: string }[] = [...(waiting ? [{ value: "prepare" as const, label: "Prepare" }] : []), { value: "timeline", label: "Timeline" }, { value: "job", label: "The job" }, { value: "sent", label: waiting ? "Sent" : "What was sent" }];
  const tab = chosen && tabs.some((t) => t.value === chosen) ? chosen : "timeline", place = tabs.findIndex((t) => t.value === tab);
  const [from, setFrom] = useState(0);
  const show = (to: Tab) => { setFrom(Math.sign(tabs.findIndex((t) => t.value === to) - place)); setChosen(to); setSlim(false); setRead(0); };

  // The picture folds away as the person reads down. It needs enough to read, or folding it would undo itself.
  const scroll = ({ currentTarget: { scrollTop, scrollHeight, clientHeight } }: UIEvent<HTMLElement>) => {
    setRead(Math.min(scrollTop, 150));
    if (scrollTop > 40 && scrollHeight - clientHeight > 140) setSlim(true); else if (scrollTop < 4) setSlim(false);
  };

  return (
    <>
      <div ref={cover} className={classes(styles.art, dated && styles.short, slim && styles.slim)} style={{ "--read": read } as CSSProperties} onPointerDown={onPull}>
        <Cover id={id} /><IconButton icon="close" label="Close details" onClick={onClose} />
      </div>
      {instead ?? (!a ? <Loading /> : (
        <>
          <header className={styles.heading} data-rise onPointerDown={onPull}>
            <h2>{a.company}</h2><p>{a.role}</p>
            <div className={styles.meta}>
              <span className={classes(styles.tag, a.outcome === "offer" && styles.offer)}>{stageName(a)}</span>
              {a.submittedBy === "you" && <span>Submitted by you</span>}
              {a.score === null ? <span>Added by you</span> : <button type="button" onClick={() => show("job")}>{a.score}% match</button>}
            </div>
          </header>
          {a.submittedAt && <HeardBack application={a} onHeard={(to) => { if (to === "reply" || to === "interview") show("prepare"); }} />}
          <div className={styles.tabs} data-rise><Segmented label="Details" value={tab} options={tabs} onChange={show} /></div>
          {/* It scrolls, so the keyboard has to be able to reach it */}
          <div className={styles.body} tabIndex={0} role="region" aria-label={tabs[place].label} onScroll={scroll} data-rise>
            <m.div key={tab} initial={from ? { opacity: 0, x: from * SLIDE, filter: "blur(4px)" } : false} animate={{ opacity: 1, x: 0, filter: "blur(0px)" }} transition={timing.swap}>
              {tab === "prepare" ? <Prepare application={a} /> : tab === "timeline" ? <Timeline application={a} /> : tab === "job" ? <Job application={a} /> : <Sent application={a} />}
            </m.div>
          </div>
          <Foot application={a} />
        </>
      ))}
    </>
  );
}

/** What can still be done about an application that isn't sent: settle what it waits for, or drop it */
function Foot({ application: a }: { application: Detail }) {
  const decisions = useQuery({ ...queries.decisions({ pageSize: 100 }), enabled: Boolean(a.decisionId) }), settle = useSettleApplication(a), [skipping, setSkipping] = useState(false);
  if (a.decisionId) return (
    <footer className={styles.waiting} data-rise>
      <p><b>Needs you</b>{decisions.data?.items.find((d) => d.id === a.decisionId)?.title ?? "The agent is waiting for you."}</p>
      <ButtonLink href={routes.decision(a.decisionId)}>Resolve</ButtonLink>
    </footer>
  );
  if (a.stage !== "queued" && a.stage !== "applying") return null;
  return (
    <footer className={styles.foot} data-rise>
      <Button busy={settle.sending === "applied"} onClick={() => settle.send({ action: "applied" })}>I applied myself</Button>
      <Button busy={settle.sending === "skip"} onClick={() => setSkipping(true)}>{a.stage === "queued" ? "Don’t apply to this" : "Stop this application"}</Button>
      <SkipDialog open={skipping} onClose={() => setSkipping(false)} title={`Skip ${a.company}?`} company={a.company} onSkip={(reason, never) => { setSkipping(false); settle.send({ action: "skip", reason, never }); }}>
        It will move to Finished. You can undo this. A reason helps the agent choose better.
      </SkipDialog>
    </footer>
  );
}

const Loading = () => (
  <div className={styles.loading} aria-busy="true" aria-label="Loading this application">
    <Bone width="58%" height={28} radius={9} /><Bone width="74%" height={16} radius={7} /><Bone height={44} radius={22} /><Bone height={16} radius={7} /><Bone width="86%" height={16} radius={7} /><Bone width="64%" height={16} radius={7} />
  </div>
);
