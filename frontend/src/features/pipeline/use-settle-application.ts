"use client";

import { answer, api, type Schemas } from "@/api/client";
import { useChange } from "@/api/use-change";
import type { SkipReason } from "@/components/skip-dialog/skip-dialog";

type Action = { action: "applied" } | { action: "skip"; reason: SkipReason; never: boolean };

/** Ends an application that the agent has not sent yet. Both can be undone. */
export function useSettleApplication({ id, company }: Schemas["Application"]) {
  const params = { path: { id } };
  const change = useChange({
    run: (input: Action) => input.action === "applied"
      ? answer(api.POST("/applications/{id}/mark-submitted", { params }))
      : answer(api.POST("/applications/{id}/skip", { params, body: { reason: input.reason, neverApplyToCompany: input.never } })),
    done: (input) => (input.action === "applied" ? `${company} is recorded as submitted by you.` : input.never ? `Skipped. The agent won’t apply to ${company} again.` : `Skipped ${company}.`),
  });
  return { send: (input: Action) => { if (!change.isPending) change.mutate(input); }, sending: change.isPending ? change.variables.action : null };
}
