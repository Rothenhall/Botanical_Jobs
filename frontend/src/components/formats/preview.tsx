"use client";

import { useState } from "react";
import { fileUrl, type Schemas } from "@/api/client";
import { classes } from "@/lib/classes";
import { Button } from "../button/button";
import styles from "./formats.module.css";

/** How one picture is doing. Asking again makes a new one, because a browser won't retry by itself. */
export function usePreview() {
  const [{ state, tries }, set] = useState<{ state: "loading" | "ready" | "failed"; tries: number }>({ state: "loading", tries: 0 });
  return { state, tries, settle: (to: "ready" | "failed") => set({ state: to, tries }), again: () => set({ state: "loading", tries: tries + 1 }) };
}

/** Page 1 of a format. It loads when it is nearly on screen. */
export function Preview({ format: { id, name }, preview: { state, tries, settle, again }, large = false }: { format: Schemas["Format"]; preview: ReturnType<typeof usePreview>; large?: boolean }) {
  return (
    <span className={classes(styles.preview, styles[state])}>
      {state === "failed" ? <><b>Preview didn’t load</b><Button size="small" aria-label={`Load the ${name} preview again`} onClick={again}>Try again</Button></>
        // The backend makes these pictures at the right size, so there is nothing for next/image to do
        // eslint-disable-next-line @next/next/no-img-element
        : <img key={tries} src={fileUrl.formatPreview(id)} alt={large ? `Page 1 of the ${name} format` : ""} width={476} height={674} loading={large ? "eager" : "lazy"} decoding="async" onLoad={() => settle("ready")} onError={() => settle("failed")} />}
    </span>
  );
}
