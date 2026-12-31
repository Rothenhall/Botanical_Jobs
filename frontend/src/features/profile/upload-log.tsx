"use client";

import { useState } from "react";
import type { Schemas } from "@/api/client";
import { IconButton } from "@/components/button/button";
import { when } from "@/lib/format";
import styles from "./upload-log.module.css";
import { resultOf } from "./words";

const SHOWN = 5;

/** What was added lately and what came of it, behind an info button. It opens when pointed at, focused or tapped, and Escape closes it. */
export function UploadLog({ sources, onOpen }: { sources: Schemas["Source"][] | undefined; onOpen: (id: string) => void }) {
  const [shut, setShut] = useState(false), open = () => setShut(false);
  return (
    <div className={styles.log} data-shut={shut || undefined} onPointerEnter={open} onPointerLeave={open} onBlur={open} onKeyDown={(event) => { if (event.key === "Escape") setShut(true); }}>
      <IconButton icon="info" label="What was added" data-tip={undefined} onClick={open} />
      <div className={styles.pop}>
        <h2>What was added</h2>
        {sources?.length ? (
          <ul>
            {sources.slice(0, SHOWN).map((source) => (
              <li key={source.id} data-fill data-status={source.status}>
                <button type="button" onClick={() => { setShut(true); onOpen(source.id); }}><b>{source.name}</b><span>{resultOf(source)}</span></button>
                <time dateTime={source.addedAt}>{when(source.addedAt)}</time>
              </li>
            ))}
          </ul>
        ) : <p>{sources ? "Files and notes you add show up here, with what the agent found in them." : "Loading"}</p>}
      </div>
    </div>
  );
}
