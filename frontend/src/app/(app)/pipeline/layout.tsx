import { Suspense } from "react";
import { Pipeline, PipelineLoading } from "@/features/pipeline/pipeline";

// The board stays in place while an application opens beside it, so it lives here and not in the pages.
// What it shows is in the address, and that is only known in the browser.
export default function Layout({ children }: LayoutProps<"/pipeline">) {
  return <><Suspense fallback={<PipelineLoading />}><Pipeline /></Suspense>{children}</>;
}
