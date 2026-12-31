"use client";

import { useEffect, useRef } from "react";
import { play } from "@/styles/play";
import styles from "./tooltip.module.css";

/** The first one waits, so moving across the page stays quiet. The next one comes almost at once. */
const FIRST_MS = 380, NEXT_MS = 40, GRACE_MS = 180;

/** What to say about an element: its `data-tip`, or the whole text of a `data-cut` that doesn't fit */
function tipOf(target: EventTarget | null) {
  const element = target instanceof Element ? target.closest<HTMLElement>("[data-tip], [data-cut]") : null;
  if (!element) return null;
  const text = element.dataset.tip ?? (element.scrollWidth > element.clientWidth + 1 ? element.textContent : null);
  return text ? { element, text } : null;
}

/** One small label for the whole app. It glides from one button to the next. Screen readers have the same words on the buttons themselves. */
export function Tooltip() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const tip = box.current!;
    let wait: ReturnType<typeof setTimeout>, on: Element | null = null;
    const show = (element: Element, text: string) => {
      const was = on ? tip.getBoundingClientRect() : null, at = element.getBoundingClientRect();
      on = element;
      tip.textContent = text;
      if (!tip.matches(":popover-open")) tip.showPopover();
      const x = Math.max(8, Math.min(window.innerWidth - tip.offsetWidth - 8, at.left + at.width / 2 - tip.offsetWidth / 2)), above = at.top - tip.offsetHeight - 10 > 6, y = above ? at.top - tip.offsetHeight - 10 : at.bottom + 10;
      Object.assign(tip.style, { left: `${x}px`, top: `${y}px`, transformOrigin: above ? "50% 100%" : "50% 0" });
      if (was) play(tip, [{ transform: `translate(${was.left - x}px, ${was.top - y}px)` }, { transform: "none" }], "follow");
      else play(tip, [{ opacity: 0, transform: `translateY(${above ? 6 : -6}px) scale(0.94)` }, { opacity: 1, transform: "none" }], "tip");
    };
    const hide = (after = 0) => { clearTimeout(wait); wait = setTimeout(() => { if (tip.matches(":popover-open")) tip.hidePopover(); on = null; }, after); };
    const over = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const next = event.buttons ? null : tipOf(event.target);
      if (!next) return hide(on ? GRACE_MS : 0);
      clearTimeout(wait);
      if (next.element !== on) wait = setTimeout(() => { if (next.element.isConnected) show(next.element, next.text); }, on ? NEXT_MS : FIRST_MS);
    };
    const focus = (event: FocusEvent) => { const next = event.target instanceof Element && event.target.matches(":focus-visible") ? tipOf(event.target) : null; if (next) { clearTimeout(wait); show(next.element, next.text); } };
    const gone = () => hide(), key = (event: KeyboardEvent) => { if (event.key === "Escape") hide(); };
    document.addEventListener("pointerover", over); document.addEventListener("pointerdown", gone, true); document.addEventListener("focusin", focus); document.addEventListener("focusout", gone); document.addEventListener("keydown", key, true);
    document.documentElement.addEventListener("pointerleave", gone);
    return () => {
      clearTimeout(wait);
      document.removeEventListener("pointerover", over); document.removeEventListener("pointerdown", gone, true); document.removeEventListener("focusin", focus); document.removeEventListener("focusout", gone); document.removeEventListener("keydown", key, true);
      document.documentElement.removeEventListener("pointerleave", gone);
    };
  }, []);
  return <div ref={box} className={styles.tip} popover="manual" aria-hidden="true" />;
}
