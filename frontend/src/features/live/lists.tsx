"use client";

import type { ReactNode } from "react";
import { answer, api, type Schemas } from "@/api/client";
import { queries } from "@/api/queries";
import { useChange } from "@/api/use-change";
import { IconButton } from "@/components/button/button";
import { Cover, CoverStack } from "@/components/cover/cover";
import { Icon, type IconName } from "@/components/icon/icon";
import { PagedList } from "@/components/paged-list/paged-list";
import { Row } from "@/components/row/row";
import { clock, day, dayInSentence, isSoon, names, pay, when } from "@/lib/format";
import { takeOff } from "@/lib/fly";
import { routes } from "@/lib/routes";
import styles from "./lists.module.css";

type Head = { head: ReactNode };

export const NeedsYouList = ({ head }: Head) => (
  <PagedList name="Needs attention" head={head} query={queries.decisions} empty="Nothing needs you right now."
    row={(decision: Schemas["Decision"]) => (
      <Row href={routes.decision(decision.id)} onClick={(event) => takeOff(decision.id, event.currentTarget.querySelector("img"))} picture={<CoverStack ids={decision.applications.map((a) => a.id)} />} title={decision.title}
        detail={<>{decision.postponed ? "Put off. " : isSoon(decision.closesAt) && <em className={styles.soon}>Closes {dayInSentence(decision.closesAt)}. </em>}{names(decision.applications.map((a) => a.company))}</>} />
    )} />
);

const eventIcon: Record<Schemas["ActivityEvent"]["kind"], IconName> = { found: "search", started: "play", submitted: "pipeline", question: "attention", stopped: "attention", agent: "activity", you: "profile" };

export const ActivityList = ({ head }: Head) => (
  <PagedList name="Recent activity" head={head} query={queries.activity} empty="Nothing has happened yet. What the agent does shows here as it works."
    row={(event: Schemas["ActivityEvent"]) => (
      <Row href={event.decisionId ? routes.decision(event.decisionId) : event.applicationId ? routes.application(event.applicationId) : undefined}
        picture={event.applicationId ? <Cover id={event.applicationId} /> : <span className={styles.symbol}><Icon name={eventIcon[event.kind]} /></span>}
        title={event.text} aside={<time dateTime={event.at}>{when(event.at)}</time>} tone={event.decisionId ? "warn" : "normal"} />
    )} />
);

export function UpNextList({ head }: Head) {
  const remove = useChange({
    run: ({ id }: Schemas["Application"]) => answer(api.POST("/applications/{id}/skip", { params: { path: { id } }, body: { reason: null, neverApplyToCompany: false } })),
    done: ({ company }) => `The agent won’t apply to ${company}.`,
  });
  return (
    <PagedList name="Up next" head={head} query={(page) => queries.applications({ stage: ["queued"], sort: "next", ...page })} empty="Nothing is lined up. The agent looks for more on its next run."
      row={(job: Schemas["Application"]) => (
        <div className={styles.removable} data-removing={(remove.isPending && remove.variables.id === job.id) || undefined}>
          <Row href={routes.application(job.id)} picture={<Cover id={job.id} />} title={job.company} detail={[job.score !== null && `${job.score}% match`, (job.pay && pay(job.pay)) ?? "Pay not listed"].filter(Boolean).join(", ")} />
          <IconButton icon="close" label={`Don’t apply to ${job.company}`} disabled={remove.isPending} onClick={() => remove.mutate(job)} />
        </div>
      )} />
  );
}

export const ComingUpList = ({ head }: Head) => (
  <PagedList name="Coming up" head={head} query={(page) => queries.applications({ due: true, sort: "due", ...page })} empty="No interviews or deadlines yet. Add a date to an application and it shows here."
    row={(job: Schemas["Application"]) => (
      <Row href={routes.application(job.id)} picture={<Cover id={job.id} />} title={job.note || job.role} detail={job.company} tone={isSoon(job.dueAt) ? "warn" : "normal"}
        aside={job.dueAt && <time dateTime={job.dueAt}>{day(job.dueAt)}<br />{clock(job.dueAt)}</time>} />
    )} />
);

export const SentTodayList = ({ head }: Head) => (
  <PagedList name="Sent today" head={head} query={(page) => queries.applications({ submitted: "today", sort: "submitted", ...page })} empty="Nothing sent yet today. Applications show here once they are confirmed."
    row={(job: Schemas["Application"]) => (
      <Row href={routes.application(job.id)} picture={<Cover id={job.id} />} title={job.company} detail={job.role} aside={job.submittedAt && <time dateTime={job.submittedAt}>{clock(job.submittedAt)}</time>} />
    )} />
);
