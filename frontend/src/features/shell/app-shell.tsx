import Image from "next/image";
import { Suspense, type ReactNode } from "react";
import ground from "@/assets/ground.webp";
import { PointerMotion } from "@/components/pointer-motion";
import { Tooltip } from "@/components/tooltip/tooltip";
import styles from "./app-shell.module.css";
import { Chat } from "@/features/chat/chat";
import { ChatPanelProvider } from "./chat-panel";
import { Layout } from "./layout";
import { Navigation } from "./navigation";
import { PageTurn } from "./page-turn";
import { SetupFirst } from "./setup-first";
import { TopBar } from "./top-bar";

/** What stays put around every screen: the agent's status and controls, and the way to the other screens. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <SetupFirst><ChatPanelProvider>
      <a className={styles.skip} href="#screen">Skip to the screen</a>
      <div className={styles.ground}><Image src={ground} alt="" fill sizes="100vw" /></div>
      <Layout>
        <TopBar />
        <Navigation />
        <div className={styles.frame}><main id="screen" className={styles.screen} tabIndex={-1}>{children}</main></div>
        <Suspense><PageTurn /></Suspense>
        <Suspense><Chat /></Suspense>
      </Layout>
      <PointerMotion />
      <Tooltip />
    </ChatPanelProvider></SetupFirst>
  );
}
