import type { Metadata } from "next";
import { Suspense } from "react";
import { PointerMotion } from "@/components/pointer-motion";
import { Tooltip } from "@/components/tooltip/tooltip";
import { Onboarding } from "@/features/onboarding/onboarding";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Welcome" };

/** Outside the app's frame: there is nothing to steer until setup is finished */
export default function Page() {
  return (
    <div className={styles.page}>
      <div id="screen" className={styles.frame}><Suspense><Onboarding /></Suspense></div>
      <PointerMotion />
      <Tooltip />
    </div>
  );
}
