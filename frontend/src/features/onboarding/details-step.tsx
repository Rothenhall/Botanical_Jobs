"use client";

import { useState } from "react";
import { answer, api, type Schemas } from "@/api/client";
import { useAct } from "@/api/use-act";
import { useSaveProfile } from "@/api/use-save-profile";
import { classes } from "@/lib/classes";
import type { StepProps } from "./choices";
import { StepFrame } from "./step-frame";
import styles from "./steps.module.css";

const NAME = "name";

/** What was read from the résumé, to check and correct. What the agent wasn't sure of is marked. */
export function DetailsStep({ profile, facts, choices, choose, onNext, ...step }: StepProps & { profile: Schemas["ProfileResponse"]; facts: Schemas["Fact"][] }) {
  const written = choices.details ?? {}, person = useSaveProfile(), [checked, setChecked] = useState(false);
  const value = (id: string, saved: string) => written[id] ?? saved, name = value(NAME, profile.profile.name).trim();
  const save = useAct({
    quiet: true,
    run: async () => {
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone; // decides when a new day starts, and the currency on the next steps
      if (name !== profile.profile.name || timeZone !== profile.profile.timeZone) await person.mutateAsync({ name, timeZone });
      // Going on says that all of it is right, so nothing is left to check
      await Promise.all(facts.map((fact) => {
        const now = value(fact.id, fact.value).trim(), path = { params: { path: { id: fact.id } } };
        return !now ? answer(api.DELETE("/facts/{id}", path)) : now !== fact.value || fact.unsure || fact.conflict ? answer(api.PATCH("/facts/{id}", { ...path, body: { value: now } })) : null;
      }));
    },
    onDone: () => { choose({ details: undefined }); onNext(); },
  });
  const change = (id: string, to: string) => { save.reset(); choose({ details: { ...written, [id]: to } }); };
  const field = (id: string, label: string, saved: string, unsure = false, problem?: string) => {
    const check = unsure && written[id] === undefined;
    return (
      <li key={id} className={classes(check && styles.unsure)}>
        <label htmlFor={`setup-${id}`}>{label}{check && <em>Check this</em>}</label>
        <input id={`setup-${id}`} value={value(id, saved)} maxLength={id === NAME ? 120 : 200} autoComplete={id === NAME ? "name" : "off"} aria-invalid={problem ? true : undefined} aria-describedby={problem ? `setup-${id}-problem` : undefined} onChange={(event) => change(id, event.target.value)} />
        {problem && <p id={`setup-${id}-problem`} className={styles.wrong} role="alert">{problem}</p>}
      </li>
    );
  };
  return (
    <StepFrame {...step} title="Is this right?" note={save.error?.message} next={{ words: "Continue", busy: save.isPending, onPress: () => { setChecked(true); if (name) save.mutate(undefined); } }}>
      <ul className={styles.check}>
        {field(NAME, "Name", profile.profile.name, false, checked && !name ? "Write your name." : undefined)}
        {facts.map((fact) => field(fact.id, fact.label, fact.value, fact.unsure || Boolean(fact.conflict)))}
      </ul>
      {facts.length > 0 && <p className={styles.soft}>Empty a box to leave it out. You can add more in Profile.</p>}
    </StepFrame>
  );
}
