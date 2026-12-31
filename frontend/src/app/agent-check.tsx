"use client";

import { useQuery } from "@tanstack/react-query";
import { answer, api } from "@/api/client";
import styles from "./page.module.css";

// Temporary, like the page it is on. It shows how a screen reads data.
export function AgentCheck() {
  const agent = useQuery({ queryKey: ["agent"], queryFn: () => answer(api.GET("/agent")), refetchInterval: 4_000 });

  if (agent.isPending) return <p className={styles.check} aria-busy="true">Asking the agent…</p>;
  if (agent.isError) return <p className={styles.check} role="alert">{agent.error.message} <button type="button" onClick={() => agent.refetch()}>Try again</button></p>;
  const { status, task, today } = agent.data;
  return <p className={styles.check} data-status={status}>Agent {status}{task ? `, working on ${task.company}` : ""}. {today.submitted} of {today.limit} sent today.</p>;
}
