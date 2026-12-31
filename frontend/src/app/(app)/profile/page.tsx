import type { Metadata } from "next";
import { Suspense } from "react";
import { Profile } from "@/features/profile/profile";

export const metadata: Metadata = { title: "Profile & Sources" };
export default function Page() { return <Suspense><Profile /></Suspense>; }
