"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { answer, api } from "@/api/client";
import { queries } from "@/api/queries";
import { useAct } from "@/api/use-act";
import { useAdd } from "@/api/use-add";
import { stillPreferred } from "@/styles/play";

const NEXT_FACT_MS = 380;

/** The résumé the person starts with: sending it, following it while it is read, and what was found, one thing after another */
export function useResume() {
  const documents = useQuery(queries.documents()), facts = useQuery(queries.facts()), profile = useQuery(queries.profile());
  const [shown, setShown] = useState(Infinity); // how many findings have appeared
  const adding = useAdd({ onRead: ({ status }) => { if (status === "ready") setShown(stillPreferred() ? Infinity : 0); } });
  const makeDefault = useAct({ run: ({ id }: { id: string }) => answer(api.PATCH("/documents/{id}", { params: { path: { id } }, body: { isDefault: true } })), quiet: true });

  const all = documents.data?.items, now = all?.find((document) => document.isDefault), source = adding.sources.data?.items.find(({ id }) => id === now?.sourceId);
  const name = profile.data?.profile.name, found = [...(name ? [{ label: "Name", value: name }] : []), ...(facts.data?.items ?? [])], many = found.length;
  useEffect(() => {
    if (shown >= many) return;
    const next = setTimeout(() => setShown((n) => n + 1), NEXT_FACT_MS);
    return () => clearTimeout(next);
  }, [shown, many]);

  const sending = adding.file.isPending || makeDefault.isPending;
  const take = async (file: File) => {
    makeDefault.reset();
    const { document } = await adding.file.mutateAsync(file);
    // Another file than the first one: the agent starts from this one instead
    if (!document.isDefault) await makeDefault.mutateAsync(document);
  };
  const failed = [documents, facts, profile, adding.sources].find((query) => query.isError && !query.data);
  return {
    /** The file's name, once there is one */
    name: sending ? adding.file.variables?.name : now?.name,
    state: sending || source?.status === "processing" || (shown === 0 && facts.isFetching) ? "reading" as const : source?.status === "failed" ? "failed" as const : now ? "ready" as const : "none" as const,
    /** What to say when it couldn't be sent or read */
    problem: adding.file.error?.message ?? makeDefault.error?.message ?? (source?.status === "failed" ? source.error ?? "I couldn’t read that file." : null),
    found: found.slice(0, shown), revealing: shown < many,
    /** Whatever the page needs before it can show anything */
    loading: !failed && [documents, facts, profile, adding.sources].some((query) => query.isPending), failed,
    take: (file: File) => { take(file).catch(() => { /* `problem` says it */ }); },
  };
}
