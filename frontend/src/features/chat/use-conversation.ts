"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { answer, api } from "@/api/client";
import type { operations } from "@/api/generated/types";
import { queries, refreshAll } from "@/api/queries";
import { useChange } from "@/api/use-change";

type Asked = operations["sendMessage"]["requestBody"]["content"]["application/json"];
const { queryKey } = queries.messages();

/** The conversation, and the message on its way. It goes on while the chat is closed. */
export function useConversation(open: boolean) {
  const client = useQueryClient(), messages = useQuery({ ...queries.messages(), enabled: open });
  const sending = useMutation({
    mutationFn: (asked: Asked) => answer(api.POST("/chat/messages", { body: asked })),
    onSuccess: async ({ question, reply }) => {
      await client.cancelQueries({ queryKey }); // an older answer must not put the list back
      client.setQueryData(queryKey, (before) => ({ items: [...(before?.items ?? []), question, reply] }));
      void refreshAll(client); // the agent may have saved or started something
    },
  });
  const clearing = useChange({
    run: () => answer(api.DELETE("/chat/messages")),
    done: () => "Chat cleared.",
    onDone: () => { sending.reset(); client.setQueryData(queryKey, { items: [] }); },
  });
  return {
    messages, items: messages.data?.items,
    /** The person's message, until the reply is here */
    onItsWay: sending.isPending || sending.isError ? sending.variables.text : null,
    thinking: sending.isPending, notSent: sending.error, latest: sending.data?.reply.id,
    send: (asked: Asked) => { if (!sending.isPending) sending.mutate(asked); },
    again: () => { if (sending.variables) sending.mutate(sending.variables); },
    clear: () => clearing.mutate(undefined), clearing: clearing.isPending,
  };
}
export type Conversation = ReturnType<typeof useConversation>;
