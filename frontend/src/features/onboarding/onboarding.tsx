"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { queries } from "@/api/queries";
import { routes } from "@/lib/routes";
import { Flow } from "./flow";
import { LAST, questions } from "./content";
import { Welcome } from "./welcome";

/** Setting up, for someone new. The step is in the address, so Back and a reload work. */
export function Onboarding() {
  const router = useRouter(), asked = Number(useSearchParams().get("step")), profile = useQuery(queries.profile()).data;
  const documents = useQuery(queries.documents()).data?.items, facts = useQuery(queries.facts()).data?.items;
  const done = Boolean(profile?.onboardedAt);
  useEffect(() => { if (done) router.replace(routes.live); }, [done, router]);

  const step = Number.isInteger(asked) && asked >= 1 && asked <= LAST ? asked : 0;
  if (step) return <Flow step={step} />;
  // Someone who left halfway carries on where something is still missing
  const started = Boolean(documents?.length), answered = facts?.some((fact) => questions.some(({ label }) => label === fact.label));
  const next = !started ? 1 : profile?.profile.preferences.targetRoles.length ? 5 : answered ? 4 : 2;
  return <Welcome next={routes.setup(next)} started={started} />;
}
