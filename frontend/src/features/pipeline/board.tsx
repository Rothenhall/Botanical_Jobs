"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { Schemas } from "@/api/client";
import { queries } from "@/api/queries";
import { Button } from "@/components/button/button";
import { Empty, Failed } from "@/components/notice/notice";
import { Segmented } from "@/components/segmented/segmented";
import { BoneRow } from "@/components/skeleton/skeleton";
import { classes } from "@/lib/classes";
import { boardStages, type BoardStage } from "@/lib/stages";
import { SLIDE, timing } from "@/styles/motion";
import { Card } from "./card";
import { quietOnes } from "./check-in";
import styles from "./pipeline.module.css";
import { useCarry, type Carried } from "./use-carry";
import { useMoves, useProgress } from "./use-progress";
import type { View } from "./use-view";

type Application = Schemas["Application"];

const nothing: Record<BoardStage, string> = {
  applying: "Nothing in progress", applied: "Nothing sent yet", reply: "Drag a card here when you hear back", interview: "Drag a card here when you get an interview",
};
const lanes: { title: string; stages: BoardStage[] }[] = [{ title: "The agent updates these", stages: ["applying", "applied"] }, { title: "You update these", stages: ["reply", "interview"] }];

/** One column, with the moves that are still being saved already in place */
function useColumn(stage: BoardStage, filter: View["filter"]) {
  const list = useInfiniteQuery(queries.column({ ...filter, stage: [stage] })), moves = useMoves();
  const saved = list.data?.pages.flatMap((page) => page.items) ?? [], latest = new Map(moves.map((move) => [move.application.id, move]));
  const staying = saved.filter((a) => (latest.get(a.id)?.to ?? stage) === stage), here = new Set(staying.map((a) => a.id));
  const coming = [...latest.values()].filter((move) => move.to === stage && !here.has(move.application.id)).map((move): Application => ({ ...move.application, stage, dueAt: null, note: "" }));
  return { list, items: [...coming.reverse(), ...staying], total: (list.data?.pages.at(-1)?.total ?? 0) - (saved.length - staying.length) + coming.length };
}
type Column = ReturnType<typeof useColumn>;

/** The four stages side by side. The agent moves cards through the first two, the person through the rest. */
export function Board({ view }: { view: View }) {
  const applying = useColumn("applying", view.filter), applied = useColumn("applied", view.filter), reply = useColumn("reply", view.filter), interview = useColumn("interview", view.filter);
  const columns: Record<BoardStage, Column> = { applying, applied, reply, interview }, all = Object.values(columns);
  const waiting = useQuery(quietOnes()).isPending, { mutate } = useProgress(), { carried, layer, grab } = useCarry((application, to) => mutate({ application, to }));

  const failed = all.find((c) => c.list.isError && !c.list.data);
  if (failed) return <section className={styles.whole}><Failed what="Your Pipeline" error={failed.list.error!} retrying={all.some((c) => c.list.isFetching)} onRetry={() => all.forEach((c) => { if (c.list.isError) void c.list.refetch(); })} /></section>;
  if (view.filtered && all.every((c) => c.list.data && !c.items.length)) return <section className={styles.whole}><NoMatch view={view} /></section>;

  return (
    <>
      <Segmented label="Stage" className={styles.stages} value={view.stage} onChange={view.setStage} options={boardStages.map(({ id, short }) => ({ value: id, label: short, count: columns[id].total }))} />
      <div className={styles.board}>
        {lanes.map(({ title, stages }) => (
          <section key={title} className={styles.lane} aria-label={title} data-panel>
            <h2>{title}</h2>
            <div>{stages.map((id) => <Stage key={id} id={id} column={columns[id]} view={view} waiting={waiting} carried={carried} grab={grab} />)}</div>
          </section>
        ))}
      </div>
      {carried && createPortal(
        <div ref={layer} className={styles.carried} data-landing={carried.landing || undefined} style={{ left: carried.left, top: carried.top, width: carried.width, height: carried.height }} aria-hidden="true" inert>
          <Card application={carried.application} href="#" />
        </div>, document.body)}
    </>
  );
}

export const NoMatch = ({ view }: { view: View }) => <div className={styles.noMatch}><Empty>No applications match.</Empty><Button onClick={view.clear}>Clear filters</Button></div>;

function Stage({ id, column: { list, items, total }, view, waiting, carried, grab }: { id: BoardStage; column: Column; view: View; /** Something above is still loading */ waiting: boolean; carried: Carried | null; grab: ReturnType<typeof useCarry>["grab"] }) {
  const { name } = boardStages.find((s) => s.id === id)!, over = carried?.over === id, ready = Boolean(list.data) && !waiting;
  // Cards glide when their order changes, and otherwise move with their column
  const order = `${over}${items.map((a) => a.id)}`;
  return (
    <section className={classes(styles.column, view.stage === id && styles.chosen, over && styles.over)} data-stage={id} aria-label={name}>
      <h3>{name}<b>{list.data ? total : ""}</b></h3>
      {/* It scrolls, so the keyboard has to be able to reach it */}
      <m.ul tabIndex={0} layoutScroll aria-label={list.data ? `${name}, ${total}` : name} aria-busy={!ready}>
        {over && <li className={styles.slot} style={{ height: carried.height }} />}
        {!ready ? [0, 1, 2].map((i) => <li key={i} className={styles.waiting}><BoneRow /></li>) : (
          <AnimatePresence mode="popLayout" initial={false}>
            {items.map((a) => (
              <m.li key={a.id} layout="position" layoutDependency={order} initial={{ opacity: 0, y: 10 }} animate={{ x: 0, scale: 1 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} exit={{ opacity: 0, x: -SLIDE, scale: 0.97, transition: timing.arrive }} transition={{ ...timing.arrive, layout: timing.list }}>
                <Card application={a} href={view.hrefOf(a.id)} current={view.open === a.id} held={carried?.application.id === a.id} onGrab={a.submittedAt ? grab(a) : undefined} />
              </m.li>
            ))}
          </AnimatePresence>
        )}
        {ready && !items.length && !over && <li className={styles.none}>{view.filtered ? "No match here" : nothing[id]}</li>}
        {ready && list.hasNextPage && <More busy={list.isFetchingNextPage} onSeen={() => { if (!list.isFetchingNextPage) void list.fetchNextPage(); }} />}
      </m.ul>
    </section>
  );
}

/** Asks for more once the end of the column comes into view */
function More({ busy, onSeen }: { busy: boolean; onSeen: () => void }) {
  const end = useRef<HTMLLIElement>(null);
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) onSeen(); }, { rootMargin: "200px" });
    if (end.current) watch.observe(end.current);
    return () => watch.disconnect();
  }, [onSeen]);
  return <li ref={end} className={styles.more}><Button busy={busy} onClick={onSeen}>Show more</Button></li>;
}

/** The same shapes at the same sizes, so nothing moves when the cards arrive */
export const BoardLoading = () => (
  <div className={styles.board} aria-busy="true">
    {lanes.map(({ title, stages }) => (
      <section key={title} className={styles.lane}>
        <h2>{title}</h2>
        <div>
          {stages.map((id) => (
            <section key={id} className={classes(styles.column, id === "applying" && styles.chosen)}>
              <h3>{boardStages.find((s) => s.id === id)!.name}</h3>
              <ul>{[0, 1, 2].map((i) => <li key={i} className={styles.waiting}><BoneRow /></li>)}</ul>
            </section>
          ))}
        </div>
      </section>
    ))}
  </div>
);
