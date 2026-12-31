"use client";

import { useEffect } from "react";
import type { Schemas } from "@/api/client";
import { Button, IconButton } from "../button/button";
import { Dialog } from "../dialog/dialog";
import { aboutFormat } from "./about";
import styles from "./formats.module.css";
import { Preview, usePreview } from "./preview";

interface Props {
  open: boolean;
  format: Schemas["Format"];
  /** Its place among the ones that were showing, and how many those are */
  at: number;
  of: number;
  picked: boolean;
  note: string | null;
  onStep: (by: 1 | -1) => void;
  onPick: () => void;
  onClose: () => void;
}

/** One format, as large as its picture allows. The arrows go through the ones that were showing. */
export function FormatWindow({ open, format, at, of, picked, note, onStep, onPick, onClose }: Props) {
  useEffect(() => {
    if (!open || of < 2) return;
    const press = (event: KeyboardEvent) => { if (event.key === "ArrowLeft") onStep(-1); if (event.key === "ArrowRight") onStep(1); };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [open, of, onStep]);
  const risks = [format.columns > 1 && "two columns", format.photo && "photos"].filter(Boolean).join(" and ");
  return (
    <Dialog open={open} onClose={onClose} title={format.name} size="wide">
      <div className={styles.window}>
        <Sheet key={format.id} format={format} />
        <div className={styles.about}>
          <p>{aboutFormat(format)}</p>
          <p className={styles.lead}>{format.description}</p>
          {format.pages > 1 && <p>This shows page 1 of {format.pages}.</p>}
          {risks && <p>Some hiring software misreads {risks}.</p>}
          {format.photo && <p>The photo is left off where it isn’t the custom, such as the US and the UK.</p>}
        </div>
      </div>
      <footer className={styles.foot}>
        {of > 1 && <><IconButton icon="left" label="Previous format" onClick={() => onStep(-1)} /><IconButton icon="right" label="Next format" onClick={() => onStep(1)} /><span>{at + 1} of {of}</span></>}
        <p role="status">{note}</p>
        <Button look={picked ? "plain" : "primary"} icon={picked ? "check" : undefined} aria-label={picked ? `${format.name} is picked. Remove it` : undefined} onClick={onPick}>{picked ? "Picked" : "Pick this format"}</Button>
      </footer>
    </Dialog>
  );
}

function Sheet({ format }: { format: Schemas["Format"] }) {
  const preview = usePreview();
  return <div className={styles.sheet}><Preview format={format} preview={preview} large /></div>;
}
