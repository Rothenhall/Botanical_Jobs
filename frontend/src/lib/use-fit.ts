"use client";

import { useCallback, useState } from "react";

/**
 * How many rows of a given height fit in a box. Lists have pages instead of scrolling, so they ask for exactly this many.
 * Zero until the box has been measured, or while it is hidden.
 */
export function useFit(rowHeight: number) {
  const [rows, setRows] = useState(0);
  const ref = useCallback((box: HTMLElement | null) => {
    if (!box) return;
    const observer = new ResizeObserver(([entry]) => {
      const height = entry.contentRect.height;
      setRows(height ? Math.max(1, Math.floor(height / rowHeight)) : 0);
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [rowHeight]);
  return [ref, rows] as const;
}
