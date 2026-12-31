import type { Metadata } from "next";
import { Formats } from "@/features/profile/formats/formats";

export const metadata: Metadata = { title: "Résumé formats" };
export default function Page() { return <Formats />; }
