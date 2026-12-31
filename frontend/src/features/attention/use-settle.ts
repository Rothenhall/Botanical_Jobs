"use client";

import { answer, api, type Schemas } from "@/api/client";
import { useChange } from "@/api/use-change";
import { names } from "@/lib/format";
import { dropDraft, keepDraft } from "@/lib/use-draft";
import type { Decision } from "./decisions";
import type { Inbox } from "./use-inbox";

export type SkipReason = "wrong_role" | "pay_too_low" | "posting_closed" | null;
type Action =
  | { action: "answer"; text: string; save: boolean }
  | { action: "clear"; code?: string; arrived?: boolean }
  | { action: "approve"; always: boolean }
  | { action: "applied" }
  | { action: "postpone" }
  | { action: "skip"; reason: SkipReason; never: boolean };

type Change = { undo: Schemas["Undo"] };

/** Every way to settle one decision. Each can be undone, and then the decision comes back on screen. */
export function useSettle(decision: Decision, inbox: Inbox) {
  const params = { path: { id: decision.id } }, who = names(decision.applications.map((a) => a.company));

  const change = useChange({
    run: (input: Action): Promise<Change> => {
      switch (input.action) {
        case "answer": return answer(api.POST("/attention/{id}/answer", { params, body: { answer: input.text, saveForReuse: input.save } }));
        case "clear": return answer(api.POST("/attention/{id}/clear", { params, body: { code: input.code ?? null, arrived: input.arrived ?? null } }));
        case "approve": return answer(api.POST("/attention/{id}/approve", { params, body: { alwaysSend: input.always } }));
        case "applied": return answer(api.POST("/applications/{id}/mark-submitted", { params: { path: { id: decision.applications[0].id } } }));
        case "postpone": return answer(api.POST("/attention/{id}/postpone", { params }));
        case "skip": return answer(api.POST("/attention/{id}/skip", { params, body: { reason: input.reason, neverApplyToCompany: input.never } }));
      }
    },
    done: (input) => {
      switch (input.action) {
        case "answer": return `Answered for ${who}.`;
        case "clear": return input.arrived ? `${who} is recorded as submitted.` : input.arrived === false ? `The agent will submit to ${who} once more.` : `Step done for ${who}.`;
        case "approve": return input.always ? "Approved. The agent won’t ask again." : `${who} is approved.`;
        case "applied": return `${who} is recorded as submitted by you.`;
        case "postpone": return "Moved to the end of the list.";
        case "skip": return input.never ? `Skipped. The agent won’t apply to ${who} again.` : `Skipped ${who}.`;
      }
    },
    onDone: (input) => { if (input.action === "answer") dropDraft(decision.id); inbox.settled(decision.id); },
    onUndone: (input) => { if (input.action === "answer") keepDraft(decision.id, { text: input.text, save: input.save }); inbox.reopen(decision.id); },
  });

  return { send: (input: Action) => { if (!change.isPending) change.mutate(input); }, sending: change.isPending ? change.variables.action : null };
}
export type Settle = ReturnType<typeof useSettle>;
