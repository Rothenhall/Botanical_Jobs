"use client";

import { useQuery } from "@tanstack/react-query";
import { usePathname, useSearchParams } from "next/navigation";
import type { operations } from "@/api/generated/types";
import { queries } from "@/api/queries";
import { decisionAt } from "@/lib/open-decision";
import { routes } from "@/lib/routes";

type Context = operations["sendMessage"]["requestBody"]["content"]["application/json"]["context"];
interface Looking { context: Context; /** What the person sees, by name */ at: string; /** Questions that fit it */ ask: string[] }

/** What the person is looking at, so "this one" means something, and what they may want to ask about it */
export function useLooking(): Looking {
  const pathname = usePathname(), address = useSearchParams();
  const inPipeline = pathname.startsWith(routes.pipeline), id = inPipeline && pathname !== routes.results ? decodeURIComponent(pathname.slice(routes.pipeline.length + 1)) || null : null;
  const application = useQuery({ ...queries.application(id ?? ""), enabled: Boolean(id) }).data;
  const onAttention = pathname.startsWith(routes.attention), decisions = useQuery({ ...queries.decisions({ pageSize: 100 }), enabled: onAttention }).data?.items;
  const decision = onAttention && decisions ? decisionAt(decisions, address) : undefined;

  if (id && application) {
    const { company, stage, submittedAt } = application;
    const first = stage === "reply" || stage === "interview" ? `Help me prepare for ${company}` : submittedAt ? `What did you send ${company}?` : `What’s happening with ${company}?`;
    return { context: { screen: "pipeline", applicationId: id, decisionId: null }, at: `${company} application`, ask: [first, `Why did you pick ${company}?`] };
  }
  if (inPipeline) return { context: { screen: "pipeline", applicationId: id, decisionId: null }, at: pathname === routes.results ? "Results" : "Pipeline", ask: ["Why am I getting rejected?", "What was the last one you sent?"] };
  if (onAttention) return {
    context: { screen: "attention", applicationId: null, decisionId: decision?.id ?? null }, at: decision?.title ?? "Needs Attention",
    ask: !decision ? ["What are you doing now?", "What’s coming up this week?"] : decision.kind === "question" ? ["What would you put here?", "Why did you stop?"] : ["Why did you stop?", "What should I clear first?"],
  };
  if (pathname.startsWith(routes.profile)) return { context: { screen: "profile", applicationId: null, decisionId: null }, at: pathname === routes.formats ? "Résumé formats" : "Your profile", ask: ["What do you know about me?", "What’s missing from my profile?"] };
  return { context: { screen: "live", applicationId: null, decisionId: null }, at: "Live Activity", ask: ["What’s coming up this week?", "What was the last one you sent?", "Where can I improve?"] };
}
