"use client";

import Link from "next/link";
import type { Schemas } from "@/api/client";
import { queries } from "@/api/queries";
import { Cover } from "@/components/cover/cover";
import { PagedList } from "@/components/paged-list/paged-list";
import { classes } from "@/lib/classes";
import { takeOff } from "@/lib/fly";
import { when } from "@/lib/format";
import { boardStages, stageName } from "@/lib/stages";
import { NoMatch } from "./board";
import styles from "./pipeline.module.css";
import { StatusLine } from "./status-line";
import type { Sort, View } from "./use-view";

/** The Pipeline as one list, or everything that is over */
export function Table({ view, finished }: { view: View; finished: boolean }) {
  const { filter, sort } = view, name = finished ? "Finished applications" : "Applications in the Pipeline";
  const sortBy = (id: Sort, label: string, className?: string) => (
    <button type="button" className={className} aria-pressed={sort === id} onClick={() => view.setSort(id)}><span className="visually-hidden">Sort by </span>{label}</button>
  );
  return (
    <section className={styles.table} aria-label={name} data-panel>
      <PagedList start={`${finished}${sort}${JSON.stringify(filter)}`} pagerAt="foot" name={name}
        head={<div className={styles.sorts} role="group" aria-label="Sort">{sortBy("company", "Company")}{sortBy("match", "Match", styles.match)}<span className={styles.stage}>Stage</span><span className={styles.latest}>Now</span>{sortBy("updated", "Updated", styles.updated)}</div>}
        query={(page) => queries.applications({ ...filter, stage: finished ? ["finished"] : boardStages.map((s) => s.id), sort, ...page })}
        empty={view.filtered ? <NoMatch view={view} /> : finished ? "Nothing is finished yet. Offers, rejections and skipped jobs end up here." : "Nothing here yet. Applications show here once the agent starts them."}
        row={(a: Schemas["Application"]) => (
          <div className={styles.line} data-application={a.id} data-current={view.open === a.id || undefined}>
            <Link className={styles.hit} href={view.hrefOf(a.id)} scroll={false} aria-current={view.open === a.id || undefined} onClick={(event) => takeOff(a.id, event.currentTarget.querySelector("img"))}>
              <Cover id={a.id} /><span><b>{a.company}</b>{a.role}</span>
            </Link>
            <span className={styles.match}>{a.score === null ? "Yours" : `${a.score}%`}</span>
            <span className={classes(styles.stage, a.outcome === "offer" && styles.offer)}>{stageName(a)}</span>
            <span className={styles.latest}><StatusLine application={a} /></span>
            <time className={styles.updated} dateTime={a.updatedAt}>{when(a.updatedAt)}</time>
          </div>
        )} />
    </section>
  );
}
