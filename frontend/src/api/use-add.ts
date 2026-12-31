"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useEffectEvent, useRef } from "react";
import { answer, api, type Schemas } from "./client";
import { queries, refreshAll } from "./queries";

type Source = Schemas["Source"];

/**
 * Gives the agent files and notes, and follows each one until it has been read.
 * `onRead` runs once for each, whether it worked or not: look at `status`.
 */
export function useAdd({ onRead }: { onRead?: (source: Source) => void } = {}) {
  const client = useQueryClient(), sources = useQuery(queries.sources()), reading = useRef(new Set<string>());

  const settle = useEffectEvent((all: Source[]) => {
    const read = all.filter((source) => source.status !== "processing" && reading.current.delete(source.id));
    for (const source of all) if (source.status === "processing") reading.current.add(source.id);
    if (!read.length) return;
    void refreshAll(client);
    read.forEach((source) => onRead?.(source));
  });
  useEffect(() => { if (sources.data) settle(sources.data.items); }, [sources.data]);

  /** Shows it as being read at once, without waiting to ask again */
  const follow = (source: Source) => {
    if (source.status === "processing") reading.current.add(source.id);
    client.setQueryData(queries.sources().queryKey, (now) => ({ items: [source, ...(now?.items ?? []).filter((x) => x.id !== source.id)] }));
    return refreshAll(client);
  };
  const file = useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.set("file", file);
      return answer(api.POST("/documents", { body: form as never }));
    },
    onSuccess: ({ source }) => follow(source),
  });
  const note = useMutation({ mutationFn: (text: string) => answer(api.POST("/sources", { body: { text } })), onSuccess: follow });
  const link = useMutation({ mutationFn: (link: { url: string; label?: string }) => answer(api.POST("/links", { body: link })), onSuccess: () => refreshAll(client) });

  return { sources, file, note, link, /** What the agent is reading now */ now: sources.data?.items.find((source) => source.status === "processing") ?? null };
}
