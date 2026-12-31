"use client";

import { useSearchParams } from "next/navigation";
import { routes } from "@/lib/routes";

export type Know = "facts" | "preferences";
export type More = "answers" | "links" | "documents";

const one = <T extends string>(value: string | null, all: readonly T[]) => all.find((x) => x === value);

/** Which lists are showing. It lives in the address, so a reload or the back button shows the same. */
export function usePlace() {
  const address = useSearchParams();
  const set = (part: Record<string, string | null>) => {
    const next = new URLSearchParams(address);
    for (const [key, value] of Object.entries(part)) if (value) next.set(key, value); else next.delete(key);
    window.history.replaceState(null, "", next.size ? `${routes.profile}?${next}` : routes.profile);
  };
  return {
    know: one(address.get("know"), ["preferences"] as const) ?? "facts" as Know,
    more: one(address.get("more"), ["links", "documents"] as const) ?? "answers" as More,
    /** A fact that another screen asked to open */
    fact: address.get("fact"),
    setKnow: (to: Know) => set({ know: to === "facts" ? null : to }),
    setMore: (to: More) => set({ more: to === "answers" ? null : to }),
    closeFact: () => set({ fact: null }),
  };
}
