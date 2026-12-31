"use client";

import type { ReactNode } from "react";
import { MakeRoom } from "@/components/make-room";
import styles from "./app-shell.module.css";
import { useChatPanel } from "./chat-panel";

/** Places the parts of the shell, and makes room beside the page while the chat is open */
export function Layout({ children }: { children: ReactNode }) {
  const { open } = useChatPanel();
  return <MakeRoom when={open}><div className={styles.app} data-chat={open || undefined}>{children}</div></MakeRoom>;
}
