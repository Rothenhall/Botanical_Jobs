import type { Metadata } from "next";
import { NotBuiltYet } from "@/features/shell/not-built-yet";

export const metadata: Metadata = { title: "Application details" };
export default function Page() { return <NotBuiltYet name="Application details" />; }
