import { useState } from "react";

/**
 * Keeps the last value while a window closes, so its contents don't vanish before it does.
 * `time` grows with each new value: use it as `key` so every opening starts fresh.
 */
export function useWhileClosing<Value>(value: Value | null) {
  const [kept, keep] = useState({ last: value, time: 0 });
  if (value !== null && value !== kept.last) keep({ last: value, time: kept.time + 1 });
  return kept;
}
