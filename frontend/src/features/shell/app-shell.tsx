import Image from "next/image";
import type { ReactNode } from "react";
import ground from "@/assets/ground.webp";
import { HoverOrigin } from "@/components/hover-origin";
import styles from "./app-shell.module.css";
import { Navigation } from "./navigation";
import { TopBar } from "./top-bar";

/** What stays put around every screen: the agent's status and controls, and the way to the other screens. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a className={styles.skip} href="#screen">Skip to the screen</a>
      <Image className={styles.ground} src={ground} alt="" fill sizes="100vw" />
      <div className={styles.app}>
        <TopBar />
        <Navigation />
        <div className={styles.frame}><main id="screen" className={styles.screen} tabIndex={-1}>{children}</main></div>
      </div>
      <HoverOrigin />
    </>
  );
}
