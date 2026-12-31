"use client";

import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";
import type { Schemas } from "@/api/client";
import { queries } from "@/api/queries";
import { Button } from "@/components/button/button";
import { Cover } from "@/components/cover/cover";
import { count, daysSince } from "@/lib/format";
import { SLIDE, timing } from "@/styles/motion";
import { FollowUp } from "./follow-up";
import styles from "./pipeline.module.css";
import { useCheckIn } from "./use-check-in";
import { useProgress, type Progress } from "./use-progress";

/** The four things an employer can come back with */
export const heard: { to: Progress; label: string }[] = [{ to: "reply", label: "Reply" }, { to: "interview", label: "Interview" }, { to: "offer", label: "Offer" }, { to: "rejected", label: "Rejection" }];

/** Asks about one application that has been quiet. No email is connected, so only the person knows. */
export function CheckIn() {
  const list = useQuery(queries.applications({ checkIn: true, sort: "submitted", pageSize: 10 })), checkIn = useCheckIn(), progress = useProgress();
  const [following, setFollowing] = useState<Schemas["Application"] | null>(null);
  const answered = [checkIn, progress].filter((change) => change.isPending).map((change) => change.variables?.application.id);
  const quiet = list.data?.items.find((a) => !answered.includes(a.id));
  return (
    <>
      <AnimatePresence mode="popLayout" initial={false}>
        {quiet && (
          <m.section key={quiet.id} className={styles.checkIn} data-panel aria-label={`Heard back from ${quiet.company}?`} initial={{ opacity: 0, x: SLIDE }} animate={{ opacity: 1, x: 0, transition: timing.swap }} exit={{ opacity: 0, x: -SLIDE, transition: timing.leave }}>
            <Cover id={quiet.id} />
            <p><b>Heard back from {quiet.company}?</b><span>Sent {count(daysSince(quiet.submittedAt!), "day")} ago</span></p>
            <div>
              <Button look="outline" onClick={() => checkIn.mutate({ application: quiet, result: "no_reply" })}>Not yet</Button>
              {daysSince(quiet.submittedAt!) > 7 && <Button onClick={() => setFollowing(quiet)}>Follow up</Button>}
              {heard.map(({ to, label }) => <Button key={to} className={to === "offer" ? styles.lessLikely : undefined} onClick={() => progress.mutate({ application: quiet, to })}>{label}</Button>)}
            </div>
          </m.section>
        )}
      </AnimatePresence>
      <FollowUp application={following} onClose={() => setFollowing(null)} />
    </>
  );
}
