"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { queries } from "@/api/queries";
import { Segmented } from "@/components/segmented/segmented";
import { CurrentApplication } from "./current-application";
import { ActivityList, ComingUpList, NeedsYouList, SentTodayList, UpNextList } from "./lists";
import styles from "./live-activity.module.css";
import { Today } from "./today";

type List = "needs" | "due" | "next" | "activity";

/**
 * The first page. Wide screens show three lists, narrower ones two, and phones one at a time.
 * CSS decides which are visible, and a hidden list makes no calls.
 */
export function LiveActivity() {
  const [list, setList] = useState<List>("needs"), [side, setSide] = useState<"due" | "sent">("due");
  // The same call as the line about what comes next, so both share one answer
  const queued = useQuery(queries.applications({ stage: ["queued"], sort: "next", pageSize: 3 })).data?.total;
  const middle = list === "needs" ? "activity" : list;

  return (
    <div className={styles.live} data-phone={list === "needs" ? "needs" : "middle"}>
      <h1 className="visually-hidden">Live Activity</h1>
      <CurrentApplication />
      <Today />
      <Segmented label="Choose a list" className={styles.phoneTabs} value={list} onChange={setList}
        options={[{ value: "needs", label: "Needs you" }, { value: "due", label: "Coming up" }, { value: "next", label: "Up next" }, { value: "activity", label: "Activity" }]} />

      <section data-panel className={styles.needs} aria-label="Needs attention"><NeedsYouList head={<h2>Needs attention</h2>} /></section>

      <section data-panel className={styles.middle} aria-label="What the agent does">
        <MiddleList list={middle} head={<>
          <h2 className={styles.phoneTitle}>{{ activity: "Recent activity", next: "Up next", due: "Coming up" }[middle]}</h2>
          <Segmented label="Choose a list" className={styles.tabs} value={middle} onChange={setList}
            options={[{ value: "activity", label: "Activity" }, { value: "next", label: "Up next", count: queued }, { value: "due", label: "Coming up", className: styles.onlyMedium }]} />
        </>} />
      </section>

      <section data-panel className={styles.side} aria-label="Dates and sent applications">
        <SideList list={side} head={
          <Segmented label="Choose a list" value={side} onChange={setSide} options={[{ value: "due", label: "Coming up" }, { value: "sent", label: "Sent today" }]} />
        } />
      </section>
    </div>
  );
}

type Head = { head: React.ReactNode };
const MiddleList = ({ list, head }: { list: "activity" | "next" | "due" } & Head) =>
  list === "activity" ? <ActivityList head={head} /> : list === "next" ? <UpNextList head={head} /> : <ComingUpList head={head} />;
const SideList = ({ list, head }: { list: "due" | "sent" } & Head) => (list === "due" ? <ComingUpList head={head} /> : <SentTodayList head={head} />);
