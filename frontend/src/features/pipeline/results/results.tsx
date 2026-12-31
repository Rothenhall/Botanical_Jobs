"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import * as m from "motion/react-m";
import { useState } from "react";
import type { Schemas } from "@/api/client";
import { queries } from "@/api/queries";
import { Empty, Failed } from "@/components/notice/notice";
import { Segmented } from "@/components/segmented/segmented";
import { Bone } from "@/components/skeleton/skeleton";
import { count } from "@/lib/format";
import { SLIDE, timing } from "@/styles/motion";
import { Plot, type Group, type Series } from "./plot";
import styles from "./results.module.css";
import { Standing } from "./standing";

type By = "match" | "day";
type ResultGroup = Schemas["Results"]["groups"][number];

/** A date without a time is that day everywhere, so it must not shift with the time zone */
const dateOf = (day: string) => { const [year, month, date] = day.split("-").map(Number); return new Date(year, month - 1, date); };
function named({ minScore, maxScore, day, sent, replied }: ResultGroup, last: boolean): Group {
  if (day) return { sent, replied, label: dateOf(day).toLocaleDateString([], { month: "short", day: "numeric" }), long: last ? "Today so far" : dateOf(day).toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" }) };
  const all = !minScore ? [`<${(maxScore ?? 0) + 1}%`, `Under ${(maxScore ?? 0) + 1}% match`] : (maxScore ?? 100) >= 100 ? [`${minScore}%+`, `${minScore}% match and up`] : [`${minScore}–${maxScore}%`, `${minScore} to ${maxScore}% match`];
  return { sent, replied, label: all[0], long: all[1] };
}

/** One sentence that answers the question in the title */
function finding(groups: ResultGroup[]) {
  const add = (some: ResultGroup[]) => some.reduce((sum, g) => ({ sent: sum.sent + g.sent, replied: sum.replied + g.replied }), { sent: 0, replied: 0 });
  const high = add(groups.filter((g) => (g.minScore ?? 0) >= 90)), low = add(groups.filter((g) => (g.maxScore ?? 100) < 80));
  return high.sent && low.sent ? `At 90% and up, ${high.replied} of ${high.sent} got a reply. Under 80%, ${low.replied} of ${low.sent}.` : "Each bar is a range of match scores.";
}

/** What the sent applications led to */
export function Results() {
  const [by, setBy] = useState<By>("match"), [as, setAs] = useState<"bars" | "line" | "table">("bars"), [days, setDays] = useState<"14" | "30">("14");
  const [hidden, setHidden] = useState<Series[]>([]), [limited, setLimited] = useState(false), [singled, setSingled] = useState<Series | null>(null);
  const results = useQuery({ ...queries.results(by === "day" ? { groupBy: by, days: Number(days) as 14 | 30 } : { groupBy: by }), placeholderData: keepPreviousData });
  const limit = useQuery({ ...queries.agent(), select: (agent) => agent.today.limit }).data;

  if (results.isError && !results.data) return <section className={styles.only}><Failed what="Your results" error={results.error} retrying={results.isFetching} onRetry={() => results.refetch()} /></section>;
  if (!results.data) return <ResultsLoading />;
  const { sent, groups: raw, stages } = results.data;
  if (!sent) return <section className={styles.only}><Empty>Nothing sent yet. Results appear after the first application goes out.</Empty></section>;

  // While the next answer is on its way, the old one stays and is still named for what it shows
  const daily = Boolean(raw[0]?.day), groups = raw.map((g, i) => named(g, i === raw.length - 1));
  // One of the two always stays on screen
  const toggle = (series: Series) => setHidden((was) => (was.includes(series) ? was.filter((s) => s !== series) : was.length ? was : [...was, series]));
  const legend = (series: Series, name: string) => (
    <button type="button" data-fill data-kind={series} aria-label={`${hidden.includes(series) ? "Show" : "Hide"} ${name}`} data-off={hidden.includes(series) || undefined} onClick={() => toggle(series)} onPointerEnter={() => setSingled(series)} onPointerLeave={() => setSingled(null)}><i />{name}</button>
  );
  return (
    <div className={styles.results}>
      <section className={styles.chart} aria-labelledby="results-chart" data-panel>
        <header>
          <div><h2 id="results-chart">{daily ? "Applications by day" : "Does a better match get more replies?"}</h2><p>{daily ? `${raw.reduce((sum, g) => sum + g.sent, 0)} sent in ${raw.length} days` : finding(raw)}</p></div>
          <div className={styles.choices}>
            <Segmented label="Group by" value={by} onChange={setBy} options={[{ value: "match", label: "Match" }, { value: "day", label: "Day" }]} />
            <Segmented label="Show as" value={as} onChange={setAs} options={[{ value: "bars", label: "Bars" }, { value: "line", label: "Line" }, { value: "table", label: "Table" }]} />
          </div>
        </header>
        {(as !== "table" || by === "day") && <div className={styles.legend} role="group" aria-label="Show or hide">
          {as !== "table" && <>{legend("sent", "Sent")}{legend("replied", "Got a reply")}</>}
          {daily && as !== "table" && limit !== undefined && <button type="button" data-fill data-kind="limit" aria-label={`${limited ? "Hide" : "Show"} daily limit`} data-off={!limited || undefined} onClick={() => setLimited(!limited)}><i />Daily limit</button>}
          {by === "day" && <Segmented label="How far back" className={styles.range} value={days} onChange={setDays} options={[{ value: "14", label: "14 days" }, { value: "30", label: "30 days" }]} />}
        </div>}
        {as === "table" ? <Table groups={daily ? groups.toReversed() : groups} by={daily ? "Day" : "Match"} /> : (
          <m.div key={`${daily}${raw.length}`} className={styles.plotBox} initial={{ opacity: 0, x: SLIDE, filter: "blur(4px)" }} animate={{ opacity: 1, x: 0, filter: "blur(0px)" }} transition={timing.swap}>
            <Plot groups={groups} as={as} hidden={hidden} singled={singled} limit={daily && limited ? (limit ?? null) : null} />
          </m.div>
        )}
      </section>
      <section className={styles.where} aria-labelledby="results-where" data-panel><h2 id="results-where">Where they stand</h2><Standing sent={sent} stages={stages} /></section>
    </div>
  );
}

const Table = ({ groups, by }: { groups: Group[]; by: string }) => (
  // It scrolls, so the keyboard has to be able to reach it
  <div className={styles.table} tabIndex={0} role="region" aria-label="Results as a table">
    <table>
      <thead><tr><th scope="col">{by}</th><th scope="col">Sent</th><th scope="col">Got a reply</th><th scope="col">Share</th></tr></thead>
      <tbody>{groups.map((g) => <tr key={g.long}><th scope="row">{g.long}</th><td>{g.sent}</td><td>{g.replied}</td><td>{g.sent ? `${Math.round((g.replied / g.sent) * 100)}%` : count(0, "sent", "sent").replace("0", "None")}</td></tr>)}</tbody>
    </table>
  </div>
);

const ResultsLoading = () => (
  <div className={styles.results} aria-busy="true">
    <section className={styles.chart}><header><div><Bone width={300} height={24} radius={8} /></div></header><div className={styles.bones}>{[58, 74, 46, 88, 66].map((height) => <Bone key={height} width="12%" height={`${height}%`} radius={6} />)}</div></section>
    <section className={styles.where}><h2>Where they stand</h2><div className={styles.standing}><Bone width={120} height={120} radius={60} /><div className={styles.names}>{[0, 1, 2, 3].map((i) => <Bone key={i} height={16} radius={7} />)}</div></div></section>
  </div>
);
