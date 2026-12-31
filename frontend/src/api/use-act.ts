"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { refreshAll } from "./queries";
import { useToast } from "@/components/toast/toast";

/** A change with nothing to take back. Says what happened, and refreshes the page. Use `useChange` when the backend gives an `undo`. */
export function useAct<Input, Result>({ run, done, onDone, quiet = false }: { run: (input: Input) => Promise<Result>; done?: (input: Input, result: Result) => string; onDone?: (input: Input, result: Result) => void; /** Leaves the message about a failure to the screen */ quiet?: boolean }) {
  const client = useQueryClient(), toast = useToast();
  return useMutation({
    mutationFn: run,
    onSuccess: (result, input) => { onDone?.(input, result); if (done) toast.show(done(input, result)); },
    onError: (error) => { if (!quiet) toast.show(error.message, { tone: "error" }); },
    onSettled: () => refreshAll(client),
  });
}
