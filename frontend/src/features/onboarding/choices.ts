import type { Preferences } from "@/api/use-save-profile";

/** The name the choices below are kept under */
export const DRAFT = "onboarding";

/** What was chosen but not saved yet. Going back and forth, or a reload, doesn't lose it. */
export interface Choices {
  details?: Record<string, string>;
  answers?: Record<string, string>;
  roles?: string[];
  places?: string[];
  pay?: Preferences["minimumPay"];
  alone?: boolean;
  limit?: number;
}

export interface StepProps {
  /** Which way the step comes in from: 1 going on, -1 going back, 0 when the page has just opened */
  from: number;
  choices: Choices;
  choose: (part: Partial<Choices>) => void;
  onNext: () => void;
  onBack: () => void;
}
