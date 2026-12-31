"use client";

import { answer, api, type Schemas } from "@/api/client";
import { useAct } from "@/api/use-act";
import { Button } from "@/components/button/button";
import { homeOf } from "@/lib/home";
import { questions } from "./content";
import type { StepProps } from "./choices";
import { Picks } from "./picks";
import { StepFrame } from "./step-frame";
import styles from "./steps.module.css";

/** The four things most forms ask, answered once */
export function QuestionsStep({ profile, facts, choices, choose, onNext, ...step }: StepProps & { profile: Schemas["ProfileResponse"]; facts: Schemas["Fact"][] }) {
  const home = homeOf(profile.profile.timeZone), written = choices.answers ?? {};
  const saved = (label: string) => facts.find((fact) => fact.label.toLowerCase() === label.toLowerCase()), value = (label: string) => written[label] ?? saved(label)?.value ?? "";
  const save = useAct({
    quiet: true,
    run: () => Promise.all(questions.map(({ label }) => {
      const now = value(label), before = saved(label), path = { params: { path: { id: before?.id ?? "" } } };
      if (now === (before?.value ?? "")) return null;
      return !before ? answer(api.POST("/facts", { body: { label, value: now } })) : now ? answer(api.PATCH("/facts/{id}", { ...path, body: { value: now } })) : answer(api.DELETE("/facts/{id}", path));
    })),
    onDone: () => { choose({ answers: undefined }); onNext(); },
  });
  return (
    <StepFrame {...step} title="Four quick answers" note={save.error?.message} extra={<Button look="outline" onClick={onNext}>Skip</Button>} next={{ words: "Continue", busy: save.isPending, onPress: () => save.mutate(undefined) }}>
      <div className={styles.gaps}>
        {questions.map(({ label, ask, options }) => <Picks key={label} legend={ask(home)} options={options(home)} chosen={value(label) ? [value(label)] : []} other="Something else" maxLength={200} onToggle={(to) => { save.reset(); choose({ answers: { ...written, [label]: to === value(label) ? "" : to } }); }} />)}
      </div>
    </StepFrame>
  );
}
