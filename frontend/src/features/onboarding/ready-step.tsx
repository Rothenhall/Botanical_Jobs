"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { answer, api } from "@/api/client";
import { queries, refreshAll } from "@/api/queries";
import { Button } from "@/components/button/button";
import { Cover } from "@/components/cover/cover";
import { Failed } from "@/components/notice/notice";
import { Bone } from "@/components/skeleton/skeleton";
import { classes } from "@/lib/classes";
import { count } from "@/lib/format";
import { dropDraft } from "@/lib/use-draft";
import { DRAFT, type StepProps } from "./choices";
import { StepFrame } from "./step-frame";
import styles from "./steps.module.css";

/** The first jobs that fit, and what the agent says about them */
export function useMatches(wanted: boolean) {
  const query = useQuery({ ...queries.firstMatches(), enabled: wanted }), found = query.data?.items;
  const line = query.isError && !found ? "I couldn’t look just now. Try again, or start and I’ll keep looking."
    : !found || query.isFetching ? "Looking for jobs that fit. This takes a moment."
    : found.length ? `I found ${["", "one job that fits", "two jobs that fit", "three jobs that fit"][found.length]}. Take a look before I start.`
    : "Nothing fits yet. Start me, and I’ll keep looking.";
  return { query, line, found: query.isFetching ? undefined : found };
}

/** A last look before the agent starts. Any of the first jobs can be turned down. */
export function ReadyStep({ matches: { query, found }, ...step }: StepProps & { matches: ReturnType<typeof useMatches> }) {
  const client = useQueryClient(), [off, setOff] = useState<string[]>([]), left = (found?.length ?? 0) - off.length;
  const start = useMutation({
    mutationFn: () => answer(api.POST("/onboarding/complete", { body: { skip: off } })),
    // Setup leaves by itself once the profile says it is done
    onSuccess: (profile) => { dropDraft(DRAFT); client.setQueryData(queries.profile().queryKey, profile); return refreshAll(client); },
  });
  return (
    <StepFrame {...step} title="Ready to go" note={start.error?.message} next={{ words: left > 0 ? `Start with ${count(left, "application")}` : "Start looking for jobs", busy: start.isPending || start.isSuccess, disabled: !found && !query.isError, onPress: () => start.mutate() }}>
      {query.isError && !found && !query.isFetching ? <Failed what="The first jobs" error={query.error} onRetry={() => query.refetch()} />
        : !found ? <ul className={styles.found} aria-hidden="true">{[0, 1, 2].map((i) => <li key={i}><span className={styles.boneCover}><Bone height="100%" radius={18} /></span><Bone width="60%" height={20} /><Bone width="80%" /></li>)}</ul>
        : !found.length ? <p className={styles.soft}>Try more roles or places on step 4, or a lower minimum pay. New jobs appear every day, and I look for them while you’re away.</p>
        : (
          <ul className={styles.found}>
            {found.map(({ id, company, role, place, score }) => {
              const skipped = off.includes(id);
              return (
                <li key={id} className={classes(skipped && styles.off)}>
                  <Cover id={id} />
                  <h2>{company}</h2>
                  <p>{[role, place].filter(Boolean).join(", ")}</p>
                  {score !== null && <p className={styles.score}>{score}% match</p>}
                  <Button look={skipped ? "outline" : "primary"} icon={skipped ? undefined : "check"} aria-label={skipped ? `Skipped ${company}. Apply after all` : `Apply to this job at ${company}`} onClick={() => setOff(skipped ? off.filter((it) => it !== id) : [...off, id])}>{skipped ? "Skipped" : "Apply to this"}</Button>
                </li>
              );
            })}
          </ul>
        )}
    </StepFrame>
  );
}
