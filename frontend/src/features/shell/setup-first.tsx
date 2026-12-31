"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { queries } from "@/api/queries";
import { routes } from "@/lib/routes";

/** Sends anyone who hasn't finished setting up to do that first. Everyone else never waits for this check. */
export function SetupFirst({ children }: { children: ReactNode }) {
  const router = useRouter(), missing = useQuery({ ...queries.profile(), select: (saved) => !saved.onboardedAt }).data;
  useEffect(() => { if (missing) router.replace(routes.welcome); }, [missing, router]);
  return missing ? null : children;
}
