"use client";

import { useMutationState } from "@tanstack/react-query";
import { answer, api, type Schemas } from "@/api/client";
import { useChange } from "@/api/use-change";
import { boardStages, type BoardStage } from "@/lib/stages";

type Application = Schemas["Application"];
/** What a person can record about an application that was sent */
export type Progress = Exclude<BoardStage, "applying"> | "offer" | "rejected";
interface Move { application: Application; to: Progress }

/** Also for notes, so a note never arrives before the move it belongs to */
export const progressKey = ["progress"];

/** Records what came back. The page shows it at once, and puts it back if saving fails. */
export const useProgress = () => useChange({
  key: progressKey,
  run: ({ application: { id }, to }: Move) => answer(api.PATCH("/applications/{id}", {
    params: { path: { id } }, body: to === "offer" || to === "rejected" ? { stage: "finished", outcome: to } : { stage: to },
  })),
  done: ({ application: { company }, to }) => to === "offer" ? `Congratulations. ${company} is in Finished.` : to === "rejected" ? `${company} moved to Finished.` : `${company} moved to ${boardStages.find((s) => s.id === to)!.name}.`,
});

/** Moves still being saved, newest last */
export const useMoves = () => useMutationState({ filters: { mutationKey: progressKey, status: "pending" }, select: (change) => change.state.variables as Move });

/** Where an application stands, as one word: its stage, or how it ended */
export const progressOf = ({ stage, outcome }: Pick<Application, "stage" | "outcome">) => (stage === "finished" ? outcome : stage);
