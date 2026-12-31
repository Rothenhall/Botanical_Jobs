"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { queries } from "@/api/queries";
import { filtered, type Decision, type Show } from "./decisions";

// One call for all of them: the counts, the time left and "next" need the whole list, and it is short.
export const everyDecision = queries.decisions({ pageSize: 100 });

const isShow = (value: string | null): value is Show => value === "all" || value === "questions" || value === "steps";

/** The open decisions, and which one is on screen. The choice lives in the address, so a link or a reload shows the same one. */
export function useInbox() {
  const list = useQuery(everyDecision), client = useQueryClient(), address = useSearchParams();
  const asked = address.get("decision"), showing = address.get("show"), show: Show = isShow(showing) ? showing : "all";
  const [last, setLast] = useState({ place: 0, from: 1 });

  const all = list.data?.items ?? [], decisions = filtered(all, show), found = decisions.findIndex((d) => d.id === asked);
  // When the one on screen goes away, the next one takes its place
  const at = found >= 0 ? found : asked ? Math.min(last.place, Math.max(0, decisions.length - 1)) : 0;

  const go = (id: string | null, to: Show = show) => {
    const next = new URLSearchParams();
    if (to !== "all") next.set("show", to);
    if (id) next.set("decision", id);
    window.history.replaceState(null, "", next.size ? `?${next}` : window.location.pathname);
  };

  const select = (place: number) => {
    const decision = decisions[place];
    if (!decision) return;
    setLast({ place, from: place >= at ? 1 : -1 });
    go(decision.id);
  };

  /** Takes a settled decision off the list at once, and shows the next */
  const settled = (id: string) => {
    const place = decisions.findIndex((d) => d.id === id), next = decisions[place + 1] ?? decisions[place - 1];
    client.setQueryData(everyDecision.queryKey, (before) => before && { ...before, items: before.items.filter((d) => d.id !== id), total: before.total - 1 });
    setLast({ place, from: 1 });
    go(next?.id ?? null);
  };

  return {
    list, all, decisions, show, at, current: decisions[at] as Decision | undefined, from: last.from,
    /** The link pointed at one that is no longer open */
    gone: Boolean(list.data && asked && found < 0 && !all.some((d) => d.id === asked)),
    select, settled, setShow: (to: Show) => { setLast({ place: 0, from: 1 }); go(null, to); }, reopen: (id: string) => go(id),
  };
}
export type Inbox = ReturnType<typeof useInbox>;
