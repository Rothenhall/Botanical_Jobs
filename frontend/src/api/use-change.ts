"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { answer, api, type Schemas } from "./client";
import { refreshAll } from "./queries";
import { useToast } from "@/components/toast/toast";

interface Change<Input, Result> {
  /** Make the change through the API. */
  run: (input: Input) => Promise<Result>;
  /** What to tell the person once it is done. */
  done: (input: Input) => string;
}

/** A change the person can take back. Shows a message with Undo for as long as the backend allows it. */
export function useChange<Input, Result extends { undo?: Schemas["Undo"] | null }>({ run, done }: Change<Input, Result>) {
  const client = useQueryClient(), toast = useToast();

  const undo = async (token: string) => {
    try { await answer(api.POST("/undo/{token}", { params: { path: { token } } })); toast.show("Undone."); }
    catch (error) { toast.show((error as Error).message, { tone: "error" }); }
    await refreshAll(client);
  };

  return useMutation({
    mutationFn: run,
    onSuccess: ({ undo: back }, input) => {
      toast.show(done(input), back ? { undo: () => undo(back.token), until: Date.parse(back.until) } : {});
    },
    onError: (error) => toast.show(error.message, { tone: "error" }),
    onSettled: () => refreshAll(client),
  });
}
