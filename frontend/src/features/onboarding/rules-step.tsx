"use client";

import type { Schemas } from "@/api/client";
import { useSaveProfile } from "@/api/use-save-profile";
import { Icon } from "@/components/icon/icon";
import type { StepProps } from "./choices";
import { Slide } from "./picks";
import { StepFrame } from "./step-frame";
import styles from "./steps.module.css";

const modes = [
  { alone: false, title: "Show me each one first", detail: "I fill in everything, then wait for your OK before sending.", note: "Good for the first week" },
  { alone: true, title: "Ask only when unsure", detail: "I send on my own and stop when your profile doesn’t cover a question.", note: null },
];
const vows = ["Never guesses an answer", "Never applies twice to the same job", "Stops everything with one button"];

/** How much the agent may do by itself */
export function RulesStep({ profile, choices, choose, onNext, ...step }: StepProps & { profile: Schemas["ProfileResponse"] }) {
  const alone = choices.alone ?? profile.autoSubmit, limit = choices.limit ?? profile.profile.preferences.dailyLimit;
  const save = useSaveProfile({ onSaved: () => { choose({ alone: undefined, limit: undefined }); onNext(); } });
  const change = (part: Parameters<typeof choose>[0]) => { save.reset(); choose(part); };
  return (
    <StepFrame {...step} title="How much should it do alone?" note={save.error?.message} next={{ words: "Continue", busy: save.isPending, onPress: () => save.mutate({ autoSubmit: alone, preferences: { dailyLimit: limit } }) }}>
      <div className={styles.modes} role="group" aria-label="Before sending">
        {modes.map((mode) => <button key={mode.title} type="button" data-fill aria-pressed={alone === mode.alone} onClick={() => change({ alone: mode.alone })}><b>{mode.title}</b><span>{mode.detail}</span>{mode.note && <em>{mode.note}</em>}</button>)}
      </div>
      <Slide legend="Most applications in one day" label="Daily limit" min={5} max={50} step={5} value={limit} words={`${limit} a day`} onChange={(to) => change({ limit: to })} />
      <ul className={styles.vows}>{vows.map((vow) => <li key={vow}><Icon name="check" />{vow}</li>)}</ul>
    </StepFrame>
  );
}
