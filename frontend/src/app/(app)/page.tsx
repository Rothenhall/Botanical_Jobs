import type { Metadata } from "next";
import { LiveActivity } from "@/features/live/live-activity";

export const metadata: Metadata = { title: "Live Activity" };
export default function Page() { return <LiveActivity />; }
