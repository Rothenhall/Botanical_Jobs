"use client";

import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "motion/react";
import { useEffect, useRef } from "react";
import { queries } from "@/api/queries";
import { Icon } from "@/components/icon/icon";
import { MakeRoom } from "@/components/make-room";
import { Segmented } from "@/components/segmented/segmented";
import { classes } from "@/lib/classes";
import { land } from "@/lib/fly";
import { AddJob } from "./add-job";
import { Board, BoardLoading } from "./board";
import { CheckIn, CheckInLoading } from "./check-in";
import { Details } from "./details";
import styles from "./pipeline.module.css";
import { Results } from "./results/results";
import { Table } from "./table";
import { useView, type View } from "./use-view";

/** Every application, as columns, as a list, or as charts. One can be open beside them. */
export function Pipeline() {
  const view = useView(), { layout, open } = view, last = useRef(open);

  // Closing the details puts the reader, and the picture, back on the card they came from
  useEffect(() => {
    const closed = last.current;
    last.current = open;
    if (open || !closed) return;
    const card = [...document.querySelectorAll<HTMLElement>("#screen [data-application]")].find((x) => x.dataset.application === closed);
    land(closed, card?.querySelector("img"), "collapse");
    card?.querySelector("a")?.focus({ preventScroll: true });
  }, [open]);

  return (
    <MakeRoom when={Boolean(open)}>
      <div className={classes(styles.pipeline, open && styles.opened)}>
        <div className={styles.main}>
          <div className={styles.page}>
            <Top view={view} />
            {layout === "board" && <><CheckIn /><Board view={view} /></>}
            {(layout === "list" || layout === "finished") && <Table view={view} finished={layout === "finished"} />}
            {layout === "results" && <Results />}
          </div>
        </div>
        <AnimatePresence initial={false}>{open && <Details key="details" id={open} onClose={view.close} />}</AnimatePresence>
      </div>
    </MakeRoom>
  );
}

function Top({ view }: { view: View }) {
  const number = (query: Parameters<typeof queries.applications>[0]) => ({ ...queries.applications({ ...query, pageSize: 1 }), select: (page: { total: number }) => page.total });
  const waiting = useQuery(number({ needsAttention: true })).data ?? 0, today = useQuery(number({ submitted: "today" })).data ?? 0, finished = useQuery(number({ stage: ["finished"] })).data;
  const results = view.layout === "results", chip = (to: "attention" | "today", label: string, n: number) => (
    <button type="button" data-fill aria-pressed={view.show === to} onClick={() => view.setShow(view.show === to ? null : to)}>{label} <b>{n}</b></button>
  );
  return (
    <header className={styles.top}>
      <h1>Pipeline</h1>
      <div className={styles.tools}>
        {!results && (
          <>
            <label className={styles.find}><Icon name="search" /><input type="search" placeholder="Company or role" aria-label="Search by company or role" value={view.typed} onChange={(event) => view.search(event.target.value)} /></label>
            <div className={styles.chips} role="group" aria-label="Show only">{chip("attention", "Needs attention", waiting)}{chip("today", "Sent today", today)}</div>
          </>
        )}
        <Segmented label="Layout" className={styles.layouts} value={view.layout} onChange={view.setLayout} options={[{ value: "board", label: "Board" }, { value: "list", label: "List" }, { value: "finished", label: "Finished", count: finished }, { value: "results", label: "Results" }]} />
        <AddJob />
      </div>
    </header>
  );
}

/** Shown until the browser knows the address, at the same sizes */
export const PipelineLoading = () => (
  <div className={styles.pipeline}><div className={styles.main}><div className={styles.page}><header className={styles.top}><h1>Pipeline</h1><div className={styles.tools} style={{ minHeight: 44 }} /></header><CheckInLoading /><BoardLoading /></div></div></div>
);
