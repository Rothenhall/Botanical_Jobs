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
  /** Runs at once when it worked, before the page has asked again */
  onDone?: (input: Input) => void;
  /** Runs after the person took it back */
  onUndone?: (input: Input) => void;
}

/** A change the person can take back. Shows a message with Undo for as long as the backend allows it. */
export function useChange<Input, Result extends { undo?: Schemas["Undo"] | null }>({ run, done, onDone, onUndone }: Change<Input, Result>) {
  const client = useQueryClient(), toast = useToast();

  const undo = async (token: string, input: Input) => {
    try { await answer(api.POST("/undo/{token}", { params: { path: { token } } })); toast.show("Undone."); onUndone?.(input); }
    catch (error) { toast.show((error as Error).message, { tone: "error" }); }
    await refreshAll(client);
  };

  return useMutation({
    mutationFn: run,
    onSuccess: ({ undo: back }, input) => {
      onDone?.(input);
      toast.show(done(input), back ? { undo: () => undo(back.token, input), until: Date.parse(back.until) } : {});
    },
    onError: (error) => toast.show(error.message, { tone: "error" }),
    onSettled: () => refreshAll(client),
  });
}
