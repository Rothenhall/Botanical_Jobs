"use client";

import { AnimatePresence, type PanInfo } from "motion/react";
import * as m from "motion/react-m";
import { createContext, useCallback, useContext, useEffect, useEffectEvent, useMemo, useRef, useState, type ReactNode } from "react";
import { Button, IconButton } from "../button/button";
import { classes } from "@/lib/classes";
import { timing } from "@/styles/motion";
import styles from "./toast.module.css";

interface Options {
  tone?: "normal" | "error";
  /** Adds an Undo button */
  undo?: () => void;
  /** When undoing stops working, in milliseconds. The message goes away a second earlier. */
  until?: number;
}
interface Message extends Options { id: number; text: string }

const Toasts = createContext<{ show: (text: string, options?: Options) => void } | null>(null);
export function useToast() {
  const toasts = useContext(Toasts);
  if (!toasts) throw new Error("useToast needs a ToastProvider above it.");
  return toasts;
}

const SHOWN_MS = 7_000, MOST = 3;

/** Short messages about what just happened. They pile up, and spread out when pointed at. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<Message[]>([]), next = useRef(0), [held, setHeld] = useState(false);
  const hide = useCallback((id: number) => { setMessages((all) => all.filter((x) => x.id !== id)); setHeld(false); }, []);
  const show = useCallback((text: string, options: Options = {}) => {
    setMessages((all) => [{ id: next.current++, text, ...options }, ...all].slice(0, MOST));
  }, []);
  const value = useMemo(() => ({ show }), [show]);

  return (
    <Toasts value={value}>
      {children}
      <ol className={styles.pile} aria-label="Messages" aria-live="polite" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
        <AnimatePresence>
          {messages.map((message, depth) => (
            <Toast key={message.id} message={message} depth={depth} held={held} onHide={() => hide(message.id)} />
          ))}
        </AnimatePresence>
      </ol>
    </Toasts>
  );
}

function Toast({ message, depth, held, onHide }: { message: Message; depth: number; /** Someone is reading it */ held: boolean; onHide: () => void }) {
  const left = useRef(SHOWN_MS), hide = useEffectEvent(onHide), { until } = message;
  useEffect(() => {
    if (held) return;
    const since = Date.now(), timer = setTimeout(() => hide(), left.current);
    return () => { clearTimeout(timer); left.current = Math.max(1_500, left.current - (Date.now() - since)); };
  }, [held]);
  // Never longer than undoing works
  useEffect(() => {
    if (!until) return;
    const timer = setTimeout(() => hide(), until - Date.now() - 1_000);
    return () => clearTimeout(timer);
  }, [until]);

  const swiped = (_: unknown, { offset, velocity }: PanInfo) => { if (Math.abs(offset.x) > 80 || Math.abs(velocity.x) > 500) onHide(); };
  return (
    <m.li className={styles.slot} style={{ "--depth": depth } as React.CSSProperties} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={timing.leave}>
      <m.div className={classes(styles.toast, message.tone === "error" && styles.error)} drag="x" dragSnapToOrigin dragElastic={0.6} onDragEnd={swiped} initial={{ y: window.matchMedia("(max-width: 699px)").matches ? -16 : 16, scale: 0.96 }} animate={{ y: 0, scale: 1 }} transition={timing.list}>
        <span>{message.text}</span>
        {message.undo && <Button className={styles.undo} onClick={() => { message.undo?.(); onHide(); }}>Undo</Button>}
        <IconButton icon="close" label="Close message" className={styles.close} onClick={onHide} />
      </m.div>
    </m.li>
  );
}
