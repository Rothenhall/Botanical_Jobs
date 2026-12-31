"use client";

import { useEffect } from "react";

/** Notes where the cursor entered a button, so its hover colour can grow from there. Used once, in the app shell. */
export function HoverOrigin() {
  useEffect(() => {
    const enter = (event: PointerEvent) => {
      const target = (event.target as Element).closest?.<HTMLElement>("button, a");
      if (!target || target.contains(event.relatedTarget as Node | null)) return;
      const box = target.getBoundingClientRect();
      target.style.setProperty("--from-x", `${event.clientX - box.left}px`);
      target.style.setProperty("--from-y", `${event.clientY - box.top}px`);
    };
    document.addEventListener("pointerover", enter, { passive: true });
    return () => document.removeEventListener("pointerover", enter);
  }, []);
  return null;
}
