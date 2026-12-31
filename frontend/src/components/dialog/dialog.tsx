"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { classes } from "@/lib/classes";
import { pressedMiddle } from "@/lib/last-press";
import { useSwipe } from "@/lib/use-swipe";
import { play } from "@/styles/play";
import { IconButton } from "../button/button";
import styles from "./dialog.module.css";

/** Grows out of the button that opened it, and its contents follow */
function arrive(dialog: HTMLDialogElement) {
  const box = dialog.getBoundingClientRect(), from = pressedMiddle(), transformOrigin = from ? `${from.x - box.left}px ${from.y - box.top}px` : "50% 60%";
  play(dialog, [{ opacity: 0, transformOrigin, transform: "scale(0.82)" }, { opacity: 1, offset: 0.3 }, { opacity: 1, transformOrigin, transform: "none" }], "menu");
  [...dialog.querySelectorAll("[data-inside] > :not(header), [data-inside] > form > *")].slice(0, 14)
    .forEach((part, i) => play(part, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], "content", { delay: 80 + i * 22 }));
}

/** A question in front of the page. Escape, the cross, a click outside and pulling it down on a phone all close it, and focus goes back where it was. */
export function Dialog({ open, onClose, title, size = "normal", children }: { open: boolean; onClose: () => void; title: string; size?: "normal" | "wide"; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null), id = useId();
  const pull = useSwipe(dialog, { axis: "y", can: (way) => way === 1, onSwipe: onClose });
  useEffect(() => {
    if (open && dialog.current && !dialog.current.open) { dialog.current.showModal(); arrive(dialog.current); }
    if (!open) dialog.current?.close();
  }, [open]);
  return (
    <dialog ref={dialog} className={classes(styles.dialog, size === "wide" && styles.wide)} aria-labelledby={id} onClose={onClose} onClick={(event) => { if (event.target === dialog.current) onClose(); }}>
      <div className={styles.inside} data-inside>
        <header onPointerDown={pull}><h2 id={id}>{title}</h2><IconButton icon="close" label="Close" onClick={onClose} /></header>
        {children}
      </div>
    </dialog>
  );
}
