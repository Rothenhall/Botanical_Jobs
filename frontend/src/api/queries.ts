import { infiniteQueryOptions, queryOptions, type QueryClient } from "@tanstack/react-query";
import { answer, api, ApiError, fileUrl, openFile } from "./client";
import type { operations } from "./generated/types";

type Filter<Id extends keyof operations> = NonNullable<operations[Id]["parameters"]["query"]>;

/** How often an open page asks again, in milliseconds. */
const times = { agent: 4_000, stopping: 1_000, reading: 1_000, lists: 6_000 };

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
  /** Every application that matches, thirty at a time, for a column that scrolls */
  column: (query: Omit<Filter<"listApplications">, "page" | "pageSize">) => infiniteQueryOptions({
    queryKey: ["applications", "column", query],
    queryFn: ({ pageParam }) => answer(api.GET("/applications", { params: { query: { ...query, page: pageParam, pageSize: 30 } } })),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page * last.pageSize < last.total ? last.page + 1 : undefined),
    refetchInterval: every(times.lists),
  }),
  application: (id: string) => queryOptions({
    queryKey: ["application", id],
    queryFn: () => answer(api.GET("/applications/{id}", { params: { path: { id } } })),
    refetchInterval: every(times.agent),
  }),
  followUp: (id: string) => queryOptions({
    queryKey: ["follow-up", id],
    queryFn: () => answer(api.GET("/applications/{id}/follow-up", { params: { path: { id } } })),
    staleTime: Infinity, // a new draft would replace what the person is editing
  }),
  preparation: (id: string) => queryOptions({
    queryKey: ["preparation", id],
    queryFn: () => answer(api.GET("/applications/{id}/preparation", { params: { path: { id } } })),
  }),
  results: (query: Filter<"getResults">) => queryOptions({
    queryKey: ["results", query],
    queryFn: () => answer(api.GET("/results", { params: { query } })),
  }),
  profile: () => queryOptions({ queryKey: ["profile"], queryFn: () => answer(api.GET("/profile")) }),
  facts: () => queryOptions({ queryKey: ["facts"], queryFn: () => answer(api.GET("/facts")) }),
  answers: () => queryOptions({ queryKey: ["answers"], queryFn: () => answer(api.GET("/answers")) }),
  links: () => queryOptions({ queryKey: ["links"], queryFn: () => answer(api.GET("/links")) }),
  documents: () => queryOptions({ queryKey: ["documents"], queryFn: () => answer(api.GET("/documents")) }),
  /** What was added. Asks often while something is still being read. */
  sources: () => queryOptions({
    queryKey: ["sources"],
    queryFn: () => answer(api.GET("/sources")),
    refetchInterval: (query) => (query.state.data?.items.some((source) => source.status === "processing") ? times.reading : false),
  }),
  source: (id: string) => queryOptions({ queryKey: ["source", id], queryFn: () => answer(api.GET("/sources/{id}", { params: { path: { id } } })) }),
  formats: () => queryOptions({ queryKey: ["formats"], queryFn: () => answer(api.GET("/formats")), staleTime: Infinity }),
  /** `null` when there is none, which is normal */
  photo: () => queryOptions({
    queryKey: ["photo"],
    queryFn: (): Promise<Blob | null> => openFile(fileUrl.photo()).catch((error) => { if (error instanceof ApiError && error.code === "not_found") return null; throw error; }),
    staleTime: Infinity,
  }),
  /** The first jobs that fit, for the last step of setting up. It looks again each time that step opens after a change. */
  firstMatches: () => queryOptions({ queryKey: ["first-matches"], queryFn: () => answer(api.POST("/onboarding/matches")), staleTime: Infinity }),
  messages: () => queryOptions({ queryKey: ["messages"], queryFn: () => answer(api.GET("/chat/messages")) }),
  decisions: (query: Filter<"listDecisions">) => queryOptions({
    queryKey: ["decisions", query],
    queryFn: () => answer(api.GET("/attention", { params: { query } })),
    refetchInterval: every(times.lists),
  }),
};

/** After any change, ask again for whatever is on the page: one change can move counts, lists and the agent. */
export const refreshAll = (client: QueryClient) => client.invalidateQueries();
