"use client";

import { useCallback, useState } from "react";

/** The least height of a row, in pixels */
const ROW = 60;

/**
 * How many rows fit in a box. Lists have pages instead of scrolling, so they ask for exactly this many.
 * Zero until the box has been measured, or while it is hidden.
 */
export function useFit() {
  const [rows, setRows] = useState(0);
  const ref = useCallback((box: HTMLElement | null) => {
    if (!box) return;
    const observer = new ResizeObserver(([entry]) => {
      const height = entry.contentRect.height;
      setRows(height ? Math.max(1, Math.floor(height / ROW)) : 0);
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);
  return [ref, rows] as const;
}
