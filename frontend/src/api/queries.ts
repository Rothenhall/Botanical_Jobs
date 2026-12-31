import { queryOptions, type QueryClient } from "@tanstack/react-query";
import { answer, api } from "./client";
import type { operations } from "./generated/types";

type Filter<Id extends keyof operations> = NonNullable<operations[Id]["parameters"]["query"]>;

/** How often an open page asks again, in milliseconds. */
const times = { agent: 4_000, stopping: 1_000, lists: 6_000 };

/** Keeps asking, unless there is nothing to show but an error. Then it waits for "Try again", so the message doesn't flicker. */
const every = (ms: number) => (query: { state: { status: string; data: unknown } }) => (query.state.status === "error" && !query.state.data ? false : ms);

/**
 * Every read, with its cache key, in one place. Two screens that ask for the same thing share one answer.
 * Use them as `useQuery(queries.agent())`.
 */
export const queries = {
  agent: () => queryOptions({
    queryKey: ["agent"],
    queryFn: () => answer(api.GET("/agent")),
    refetchInterval: (query) => every(query.state.data?.status === "stopping" ? times.stopping : times.agent)(query),
  }),
  overview: () => queryOptions({
    queryKey: ["overview"],
    queryFn: () => answer(api.GET("/overview")),
    refetchInterval: every(times.agent),
  }),
  activity: (query: Filter<"listActivity">) => queryOptions({
    queryKey: ["activity", query],
    queryFn: () => answer(api.GET("/activity", { params: { query } })),
    refetchInterval: every(times.lists),
  }),
  applications: (query: Filter<"listApplications">) => queryOptions({
    queryKey: ["applications", query],
    queryFn: () => answer(api.GET("/applications", { params: { query } })),
    refetchInterval: every(times.lists),
  }),
  decisions: (query: Filter<"listDecisions">) => queryOptions({
    queryKey: ["decisions", query],
    queryFn: () => answer(api.GET("/attention", { params: { query } })),
    refetchInterval: every(times.lists),
  }),
};

/** After any change, ask again for whatever is on the page: one change can move counts, lists and the agent. */
export const refreshAll = (client: QueryClient) => client.invalidateQueries();
