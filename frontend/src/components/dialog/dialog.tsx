"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { IconButton } from "../button/button";
import styles from "./dialog.module.css";

/** A question in front of the page. Escape, the cross and a click outside all close it, and focus goes back where it was. */
export function Dialog({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null), id = useId();
  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
    if (!open) dialog.current?.close();
  }, [open]);
  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby={id} onClose={onClose} onClick={(event) => { if (event.target === dialog.current) onClose(); }}>
      <div className={styles.inside}>
        <header><h2 id={id}>{title}</h2><IconButton icon="close" label="Close" onClick={onClose} /></header>
        {children}
      </div>
    </dialog>
  );
}
