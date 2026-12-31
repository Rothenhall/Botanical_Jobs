import type { Metadata } from "next";
import { Suspense } from "react";
import { NeedsAttention, NeedsAttentionLoading } from "@/features/attention/needs-attention";

export const metadata: Metadata = { title: "Needs Attention" };

// Which decision is open is in the address, and that is only known in the browser
export default function Page() { return <Suspense fallback={<NeedsAttentionLoading />}><NeedsAttention /></Suspense>; }
