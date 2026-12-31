"use client";

import { useCallback, useState } from "react";

const key = (id: string) => `draft:${id}`;
const read = <Draft,>(id: string): Draft | null => {
  try { return JSON.parse(sessionStorage.getItem(key(id)) ?? "null"); } catch { return null; }
};
export const keepDraft = (id: string, draft: unknown) => { try { sessionStorage.setItem(key(id), JSON.stringify(draft)); } catch { /* Storage is full or off. The draft still lives on the page. */ } };
export const dropDraft = (id: string) => { try { sessionStorage.removeItem(key(id)); } catch { /* as above */ } };

/**
 * Something half-written, kept while the person looks elsewhere and through a reload, until this tab closes.
 * Use it only in a component that has `key={id}`, after the page has loaded.
 */
export function useDraft<Draft extends object>(id: string, start: Draft) {
  const [draft, setDraft] = useState<Draft>(() => ({ ...start, ...read<Draft>(id) }));
  const change = useCallback((part: Partial<Draft>) => setDraft((before) => { const now = { ...before, ...part }; keepDraft(id, now); return now; }), [id]);
  return [draft, change] as const;
}
