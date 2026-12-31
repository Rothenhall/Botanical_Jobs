"use client";

import { useEffect } from "react";
import { notePress, pressedAt } from "@/lib/last-press";
import { play } from "@/styles/play";

const SEED = 18; // the fill starts as a sliver this wide, under the cursor
const isChosen = (element: Element) => element.matches("[aria-current], [aria-pressed='true'], [data-current]");

/** The colour of anything marked `data-fill`, or of an application's card, grows from one point until it covers the whole thing */
function grow(element: Element, x: number) {
  const box = element.getBoundingClientRect();
  if (!box.width) return;
  const seed = Math.min(SEED, box.width), left = Math.max(0, Math.min(box.width - seed, x - box.left - seed / 2)), top = Math.min(5, box.height / 4), round = getComputedStyle(element).borderTopLeftRadius;
  play(element, [{ clipPath: `inset(${top}px ${box.width - left - seed}px ${top}px ${left}px round ${round})` }, { clipPath: `inset(0 0 0 0 round ${round})` }], "glide", { pseudoElement: "::before" });
}

/** Hover and selection grow from the cursor, and a soft light follows it across main buttons. Used once, at the top of the app. */
export function PointerMotion() {
  useEffect(() => {
    const over = (event: PointerEvent) => {
      const target = event.pointerType !== "touch" && (event.target as Element).closest?.("[data-fill], [data-application]");
      if (target && !isChosen(target) && !target.contains(event.relatedTarget as Node | null)) grow(target, event.clientX);
    };
    const move = (event: PointerEvent) => {
      const button = (event.target as Element).closest?.<HTMLElement>("[data-light]");
      if (!button) return;
      const box = button.getBoundingClientRect();
      button.style.setProperty("--light-x", `${event.clientX - box.left}px`);
      button.style.setProperty("--light-y", `${event.clientY - box.top}px`);
    };
    const chosen = new MutationObserver((changes) => {
      for (const { target } of changes) {
        const element = target as Element;
        if (!element.matches("[data-fill], [data-application]") || !isChosen(element)) continue;
        const press = pressedAt(), box = element.getBoundingClientRect();
        grow(element, press?.x ?? box.left + box.width / 2);
      }
    });
    chosen.observe(document.body, { subtree: true, attributeFilter: ["aria-current", "aria-pressed", "data-current"] });
    document.addEventListener("pointerdown", notePress, true);
    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("pointermove", move, { passive: true });
    return () => {
      chosen.disconnect();
      document.removeEventListener("pointerdown", notePress, true); document.removeEventListener("pointerover", over); document.removeEventListener("pointermove", move);
    };
  }, []);
  return null;
}
