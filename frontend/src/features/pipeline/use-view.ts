"use client";

import { usePathname, useRouter, useSearchParams, useSelectedLayoutSegment } from "next/navigation";
import { useEffect, useState } from "react";
import type { operations } from "@/api/generated/types";
import { routes } from "@/lib/routes";
import { boardStages, type BoardStage } from "@/lib/stages";

export type Layout = "board" | "list" | "finished" | "results";
export type Show = "attention" | "today" | null;
export type Sort = "updated" | "company" | "match";
type Filter = Pick<NonNullable<operations["listApplications"]["parameters"]["query"]>, "q" | "needsAttention" | "submitted">;

const one = <T extends string>(value: string | null, all: readonly T[]) => all.find((x) => x === value);

/** What the Pipeline shows. It lives in the address, so a link, a reload or the back button shows the same. */
export function useView() {
  const address = useSearchParams(), path = usePathname(), router = useRouter(), segment = useSelectedLayoutSegment();
  const open = segment && segment !== "results" ? decodeURIComponent(segment) : null;
  const layout: Layout = segment === "results" ? "results" : one(address.get("view"), ["list", "finished"] as const) ?? "board";
  const asked = address.get("show"), show: Show = one(asked, ["attention", "today"] as const) ?? null;
  const stage: BoardStage = one(address.get("stage"), boardStages.map((s) => s.id)) ?? (show === "today" ? "applied" : "applying");
  const sort: Sort = one(address.get("sort"), ["company", "match"] as const) ?? "updated";
  const q = address.get("q") ?? "";

  const searchWith = (part: Record<string, string | null>) => {
    const next = new URLSearchParams(address);
    for (const [key, value] of Object.entries(part)) if (value) next.set(key, value); else next.delete(key);
    return next.size ? `?${next}` : "";
  };
  const set = (part: Record<string, string | null>) => window.history.replaceState(null, "", `${path}${searchWith(part)}`);

  // Typing shows at once, and asks the backend a moment later
  const [typed, setTyped] = useState(q), [sent, setSent] = useState(q), [seen, setSeen] = useState(q);
  // The address changed by itself, such as with the back button, so the field follows
  if (q !== seen) { setSeen(q); if (q !== sent) { setSent(q); setTyped(q); } }
  useEffect(() => {
    if (typed.trim() === q) return;
    const wait = setTimeout(() => { setSent(typed.trim()); set({ q: typed.trim() || null }); }, 250);
    return () => clearTimeout(wait);
  });

  const filter: Filter = { q: q || undefined, needsAttention: show === "attention" || undefined, submitted: show === "today" ? "today" : undefined };
  return {
    layout, open, stage, show, sort, typed, filter, filtered: Boolean(q || show),
    search: setTyped,
    setShow: (to: Show) => set({ show: to, stage: null }),
    setStage: (to: BoardStage) => set({ stage: to, ...(asked === "applying" && { show: null }) }),
    setSort: (to: Sort) => set({ sort: to === "updated" ? null : to }),
    setLayout: (to: Layout) => {
      const view = to === "list" || to === "finished" ? to : null;
      if (to === "results") router.push(`${routes.results}${searchWith({})}`);
      else if (layout === "results") router.push(`${routes.pipeline}${searchWith({ view })}`);
      else set({ view });
    },
    clear: () => { setTyped(""); setSent(""); set({ q: null, show: null }); },
    /** Opens the details beside whatever is on the page now */
    hrefOf: (id: string) => `${routes.application(id)}${searchWith({})}`,
    close: () => router.push(`${routes.pipeline}${searchWith({})}`, { scroll: false }),
  };
}
export type View = ReturnType<typeof useView>;
