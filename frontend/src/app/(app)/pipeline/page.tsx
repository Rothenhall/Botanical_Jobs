import type { Metadata } from "next";
import { NotBuiltYet } from "@/features/shell/not-built-yet";

export const metadata: Metadata = { title: "Pipeline" };
export default function Page() { return <NotBuiltYet name="Pipeline" />; }
