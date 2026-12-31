import type { Schemas } from "@/api/client";

type Application = Schemas["Application"];
export type BoardStage = "applying" | "applied" | "reply" | "interview";

/** The four columns of the Pipeline, in order. `short` is for narrow places. */
export const boardStages: { id: BoardStage; name: string; short: string }[] = [
  { id: "applying", name: "Applying", short: "Applying" },
  { id: "applied", name: "Applied", short: "Applied" },
  { id: "reply", name: "Reply / Assessment", short: "Reply" },
  { id: "interview", name: "Interview", short: "Interview" },
];

const outcomes: Record<NonNullable<Application["outcome"]>, string> = { offer: "Offer", rejected: "Rejected", skipped: "Skipped", posting_closed: "Posting closed" };

/** Where an application stands, in the words the person sees everywhere */
export const stageName = ({ stage, outcome }: Pick<Application, "stage" | "outcome">) =>
  stage === "queued" ? "Up next" : stage === "finished" ? (outcome ? outcomes[outcome] : "Finished") : boardStages.find((s) => s.id === stage)!.name;
