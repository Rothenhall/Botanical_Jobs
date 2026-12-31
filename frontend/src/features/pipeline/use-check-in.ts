"use client";

import { answer, api, type Schemas } from "@/api/client";
import { useChange } from "@/api/use-change";

/** "Not yet", or "I followed up". The question comes back in five days. */
export const useCheckIn = () => useChange({
  run: ({ application: { id }, result }: { application: Schemas["Application"]; result: "no_reply" | "followed_up" }) => answer(api.POST("/applications/{id}/check-in", { params: { path: { id } }, body: { result } })),
  done: ({ application: { company }, result }) => (result === "followed_up" ? `Noted that you followed up with ${company}.` : `Asking about ${company} again in five days.`),
});
