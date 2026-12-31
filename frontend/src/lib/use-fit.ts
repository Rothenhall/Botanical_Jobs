"use client";

import { useCallback, useState } from "react";

/** The least height of a row, in pixels */
const ROW = 60, CELL = 66;

/**
 * How many rows fit in a box. Lists have pages instead of scrolling, so they ask for exactly this many.
 * `cells` come two in a row. Zero until the box has been measured, or while it is hidden.
 */
export function useFit(look: "rows" | "cells" = "rows") {
  const [rows, setRows] = useState(0);
  const ref = useCallback((box: HTMLElement | null) => {
    if (!box) return;
    const observer = new ResizeObserver(([entry]) => {
      const height = entry.contentRect.height;
      setRows(!height ? 0 : look === "cells" ? Math.max(1, Math.floor((height + 8) / (CELL + 8))) * 2 : Math.max(1, Math.floor(height / ROW)));
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [look]);
  return [ref, rows] as const;
}
