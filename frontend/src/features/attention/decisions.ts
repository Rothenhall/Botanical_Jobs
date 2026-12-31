import type { Schemas } from "@/api/client";
import { count, isSoon } from "@/lib/format";

export type Decision = Schemas["Decision"];
export type Question = Schemas["QuestionDecision"];
export type Manual = Schemas["ManualDecision"];
export type Review = Schemas["ReviewDecision"];

/** `steps` is everything that is not a question: manual steps, and applications waiting for an OK */
export type Show = "all" | "questions" | "steps";
export const filtered = (all: Decision[], show: Show) => all.filter((d) => show === "all" || (show === "questions") === (d.kind === "question"));

/** A rough guess at the work left, so the list feels finite */
export function effort(all: Decision[]) {
  const minutes = all.reduce((sum, d) => sum + (d.kind === "question" ? (d.options.length || d.conflict ? 0.5 : 3) : 1), 0);
  const closing = new Set(all.flatMap((d) => d.applications).filter((a) => isSoon(a.closesAt)).map((a) => a.id)).size;
  return `About ${count(Math.max(1, Math.round(minutes)), "minute")} to clear.${closing ? ` ${closing} ${closing === 1 ? "closes" : "close"} by tomorrow.` : ""}`;
}

/** What happens after this one is settled */
export function whatNext(decision: Decision, all: Decision[], agentWorks: boolean) {
  const jobs = decision.applications, left = all.filter((d) => d.id !== decision.id && d.applications.some((a) => a.id === jobs[0].id)).length;
  if (!agentWorks) return `This is saved. ${jobs.length > 1 ? "The applications continue" : "The application continues"} when you resume the agent.`;
  if (jobs.length > 1) return `Goes to ${jobs.length === 2 ? "both applications" : `all ${jobs.length} applications`}.`;
  if (left) return `${jobs[0].company} needs ${count(left, "more thing")} after this one.`;
  return "The agent takes over as soon as you’re done.";
}
