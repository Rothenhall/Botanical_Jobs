"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { answer, api } from "./client";
import { refreshAll } from "./queries";

/** Saves an answer the agent may use again: a new one, or a change to the one with this `id` */
export function useSaveAnswer(onSaved: () => void) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, title, text }: { id: string | null; title?: string; text: string }) =>
      id ? answer(api.PATCH("/answers/{id}", { params: { path: { id } }, body: { title, text } })) : answer(api.POST("/answers", { body: { title: title!, text } })),
    onSuccess: () => { onSaved(); return refreshAll(client); },
  });
}
