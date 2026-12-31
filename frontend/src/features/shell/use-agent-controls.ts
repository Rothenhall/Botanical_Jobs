"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { answer, api, type Schemas } from "@/api/client";
import { queries, refreshAll } from "@/api/queries";

type Agent = Schemas["Agent"];
export type Control = "pause" | "resume" | "run" | "stop";

const controls: Record<Control, { send: () => Promise<Agent>; result: string; atOnce?: Agent["status"] }> = {
  pause: { send: () => answer(api.POST("/agent/pause")), result: "Paused", atOnce: "paused" },
  resume: { send: () => answer(api.POST("/agent/resume")), result: "Resumed", atOnce: "running" },
  run: { send: () => answer(api.POST("/agent/runs")), result: "Run started" },
  // Never shown as stopped before the backend says so
  stop: { send: () => answer(api.POST("/agent/stop")), result: "", atOnce: "stopping" },
};

/** The buttons that control the agent, and the short result shown beside its status. */
export function useAgentControls() {
  const client = useQueryClient(), key = queries.agent().queryKey;
  const [result, setResult] = useState<{ text: string; failed: boolean } | null>(null);

  const change = useMutation({
    mutationFn: (control: Control) => controls[control].send(),
    onMutate: async (control) => {
      setResult(null);
      await client.cancelQueries({ queryKey: key });
      const before = client.getQueryData(key), status = controls[control].atOnce;
      if (before && status) client.setQueryData(key, { ...before, status });
      return { before };
    },
    onSuccess: (agent, control) => { client.setQueryData(key, agent); setResult({ text: controls[control].result, failed: false }); },
    onError: (error, _, context) => { if (context?.before) client.setQueryData(key, context.before); setResult({ text: error.message, failed: true }); },
    onSettled: () => refreshAll(client),
  });

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(null), result.failed ? 10_000 : 5_000);
    return () => clearTimeout(timer);
  }, [result]);

  return { send: change.mutate, sending: change.isPending ? change.variables : null, result };
}
