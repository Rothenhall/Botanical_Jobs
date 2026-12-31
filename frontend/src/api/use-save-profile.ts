"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { answer, api, type Schemas } from "./client";
import { queries, refreshAll } from "./queries";

type Saved = Schemas["ProfileResponse"];
export type Preferences = Schemas["Profile"]["preferences"];
type Part = { name?: string; timeZone?: string; preferences?: Partial<Preferences>; autoSubmit?: boolean; formats?: string[] };

/**
 * Changes one part of the profile. Saving replaces all of it, so this reads the newest one first and changes only what it was given.
 * Changes are sent one after another.
 */
export function useSaveProfile({ onSaved }: { onSaved?: () => void } = {}) {
  const client = useQueryClient();
  return useMutation({
    scope: { id: "profile" },
    mutationFn: async ({ preferences, autoSubmit, formats, ...person }: Part): Promise<Saved> => {
      const now = await answer(api.GET("/profile"));
      const profile = { ...now.profile, ...person, preferences: { ...now.profile.preferences, ...preferences } };
      return answer(api.PUT("/profile", { body: { profile, autoSubmit: autoSubmit ?? now.autoSubmit, formats: formats ?? now.formats } }));
    },
    onSuccess: (saved) => { client.setQueryData(queries.profile().queryKey, saved); onSaved?.(); return refreshAll(client); },
  });
}
