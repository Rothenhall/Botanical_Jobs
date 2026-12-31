"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { queries } from "@/api/queries";
import { Icon } from "@/components/icon/icon";
import { Failed } from "@/components/notice/notice";
import { Bone } from "@/components/skeleton/skeleton";
import { Spoken } from "@/components/spoken/spoken";
import { classes } from "@/lib/classes";
import { count } from "@/lib/format";
import { routes } from "@/lib/routes";
import { useDraft } from "@/lib/use-draft";
import { Brand } from "./brand";
import { DRAFT, type Choices, type StepProps } from "./choices";
import { LAST, questions, says, steps } from "./content";
import { DetailsStep } from "./details-step";
import styles from "./flow.module.css";
import { FormatsStep } from "./formats-step";
import { QuestionsStep } from "./questions-step";
import { ReadyStep, useMatches } from "./ready-step";
import { ResumeStep } from "./resume-step";
import { RulesStep } from "./rules-step";
import { StepFrame } from "./step-frame";
import { useResume } from "./use-resume";
import { WishesStep } from "./wishes-step";

/** The agent on the left, saying what it needs. One step at a time on the right. */
export function Flow({ step: asked }: { step: number }) {
  const router = useRouter(), resume = useResume(), [choices, choose] = useDraft<Choices>(DRAFT, {});
  // Every later step needs a résumé, so an old link can't skip it
  const step = resume.loading || resume.failed || resume.state === "ready" ? asked : 1, matches = useMatches(step === LAST), profile = useQuery(queries.profile()).data, facts = useQuery(queries.facts()).data?.items;
  const [last, setLast] = useState({ step, from: 0 });
  if (last.step !== step) setLast({ step, from: step > last.step ? 1 : -1 });

  // Moving on puts a keyboard at the start of the new step
  const moved = useRef(false), stage = useRef<HTMLElement>(null);
  useEffect(() => { if (moved.current) stage.current?.querySelector<HTMLElement>("[data-step]")?.focus({ preventScroll: true }); moved.current = false; }, [step]);
  const go = (to: number) => { moved.current = true; router.push(to ? routes.setup(to) : routes.welcome); };

  const common: StepProps = { from: last.from, choices, choose, onNext: () => go(step + 1), onBack: () => go(step - 1) };
  const answered = facts?.filter((fact) => questions.some(({ label }) => label === fact.label)).length ?? 0, wanted = profile?.profile.preferences;
  const done = [
    resume.name, facts?.length ? count(facts.length, "fact") : "", answered ? `${answered} answered` : "Skipped",
    wanted && `${wanted.targetRoles.length ? count(wanted.targetRoles.length, "role") : "Any role"}, ${wanted.locations.length ? count(wanted.locations.length, "place") : "anywhere"}`,
    profile && count(profile.formats.length, "format"), profile && (profile.autoSubmit ? "Asks when unsure" : "You approve each one"),
  ];
  const line = step === 1 && (resume.state === "reading" || resume.revealing) ? "Reading it now. This takes a moment." : step === 1 && resume.state === "ready" ? "Got it. Next, check that I read it right." : step === LAST ? matches.line : says[step - 1];

  const wait = resume.loading || !profile || !facts ? <StepFrame key="wait" {...common} title={resume.failed ? "Something didn’t load" : ""} label="Loading">{resume.failed ? <Failed what="Your setup" error={resume.failed.error!} onRetry={() => resume.failed!.refetch()} retrying={resume.failed.isFetching} /> : <div className={styles.wait} aria-hidden="true"><Bone width="46%" height={36} /><Bone height={180} radius={18} /></div>}</StepFrame> : null;
  return (
    <main className={classes(styles.flow, step === 5 && styles.roomy)}>
      <aside className={styles.aside}>
        <Brand className={styles.brand} />
        <p className={styles.says} role="status"><Spoken key={line}>{line}</Spoken></p>
        <ol className={styles.progress} aria-label="Steps">
          {steps.map((name, i) => (
            <li key={name} className={i + 1 < step ? styles.past : i + 1 === step ? styles.now : undefined} aria-current={i + 1 === step ? "step" : undefined}>
              {i + 1 < step ? <button type="button" onClick={() => go(i + 1)}><i><Icon name="check" /></i><b>{name}</b><span>{done[i]}</span></button> : <div><i>{i + 1}</i><b>{name}</b></div>}
            </li>
          ))}
        </ol>
      </aside>
      <section ref={stage} className={styles.stage}>
        {wait ?? (step === 1 ? <ResumeStep key="1" {...common} resume={resume} />
          : step === 2 ? <DetailsStep key="2" {...common} profile={profile!} facts={facts!} />
          : step === 3 ? <QuestionsStep key="3" {...common} profile={profile!} facts={facts!} />
          : step === 4 ? <WishesStep key="4" {...common} profile={profile!} facts={facts!} />
          : step === 5 ? <FormatsStep key="5" {...common} saved={profile!.formats} />
          : step === 6 ? <RulesStep key="6" {...common} profile={profile!} />
          : <ReadyStep key="7" {...common} matches={matches} />)}
      </section>
    </main>
  );
}
