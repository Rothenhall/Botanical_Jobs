"use client";

import { useFormatPicks } from "@/api/use-format-picks";
import { Button } from "@/components/button/button";
import { FormatPicker } from "@/components/formats/format-picker";
import type { StepProps } from "./choices";
import { StepFrame } from "./step-frame";

/** The same picker as in Profile. Every tick saves itself, so Continue has nothing to wait for. */
export function FormatsStep({ saved, onNext, ...step }: StepProps & { saved: string[] }) {
  const save = useFormatPicks(), picks = save.picks ?? saved;
  return (
    <StepFrame {...step} wide title="Pick your résumé formats" note={save.failed ? "Your picks aren’t saved." : undefined} extra={save.failed && <Button onClick={save.again}>Try again</Button>} next={{ words: "Continue", disabled: !picks.length, onPress: onNext }}>
      <FormatPicker picks={picks} onChange={save.change} />
    </StepFrame>
  );
}
