"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LazyMotion, MotionConfig, domMax } from "motion/react";
import { useState, type ReactNode } from "react";
import { ApiError } from "@/api/client";
import { ToastProvider } from "@/components/toast/toast";

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 2_000,
        // Try again when the server or the connection failed. Asking again cannot fix "not found" or "not allowed".
        retry: (count, error) => count < 2 && (!(error instanceof ApiError) || error.status === 0 || error.status >= 500),
      },
    },
  }));
  return (
    <QueryClientProvider client={client}>
      <LazyMotion features={domMax} strict>
        <MotionConfig reducedMotion="user"><ToastProvider>{children}</ToastProvider></MotionConfig>
      </LazyMotion>
    </QueryClientProvider>
  );
}
