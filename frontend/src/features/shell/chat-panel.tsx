"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";

interface ChatPanel {
  open: boolean;
  /** Something to ask as soon as the chat opens. `n` tells two equal questions apart. */
  question: { text: string; n: number } | null;
  /** The button that opens it, for giving the focus back */
  trigger: RefObject<HTMLButtonElement | null>;
  toggle: () => void;
  close: () => void;
  /** Opens the chat and asks this */
  ask: (text: string) => void;
}

const Panel = createContext<ChatPanel | null>(null);

/** Whether the agent's chat is open. Any screen can open it with a question. */
export function useChatPanel() {
  const panel = useContext(Panel);
  if (!panel) throw new Error("useChatPanel needs a ChatPanelProvider above it.");
  return panel;
}

export function ChatPanelProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false), [question, setQuestion] = useState<ChatPanel["question"]>(null), trigger = useRef<HTMLButtonElement>(null);
  const toggle = useCallback(() => setOpen((was) => !was), []), close = useCallback(() => setOpen(false), []);
  const ask = useCallback((text: string) => { setOpen(true); setQuestion((was) => ({ text, n: (was?.n ?? 0) + 1 })); }, []);
  const value = useMemo(() => ({ open, question, trigger, toggle, close, ask }), [open, question, toggle, close, ask]);
  return <Panel value={value}>{children}</Panel>;
}
