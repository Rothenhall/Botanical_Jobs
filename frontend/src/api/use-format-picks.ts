"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { answer, api } from "./client";
import { queries } from "./queries";

const WAIT_MS = 500;

/** The picked résumé formats. Shows a change at once and saves it a moment later, together with the ones made right after it. */
export function useFormatPicks() {
  const client = useQueryClient(), [picks, setPicks] = useState<string[] | null>(null), [waiting, setWaiting] = useState(false), unsent = useRef<string[] | null>(null), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { mutate, isPending, isError } = useMutation({
    scope: { id: "profile" },
    mutationFn: (formats: string[]) => answer(api.PUT("/formats", { body: { formats } })),
    onSettled: () => client.invalidateQueries({ queryKey: queries.profile().queryKey }),
  });
  // Leaving the page doesn't lose the last tick
  useEffect(() => () => { clearTimeout(timer.current); if (unsent.current) mutate(unsent.current); unsent.current = null; }, [mutate]);
  const change = (to: string[]) => {
    setPicks(to); setWaiting(true);
    unsent.current = to;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { setWaiting(false); unsent.current = null; mutate(to); }, WAIT_MS);
  };
  return { /** `null` until something changes here */ picks, saving: waiting || isPending, failed: isError && !waiting, change, again: () => { if (picks) mutate(picks); } };
}
