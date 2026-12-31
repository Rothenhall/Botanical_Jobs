"use client";

import { useCallback, useEffect, useEffectEvent, useState } from "react";

const key = (id: string) => `draft:${id}`;
const read = <Draft,>(id: string): Draft | null => {
  try { return JSON.parse(sessionStorage.getItem(key(id)) ?? "null"); } catch { return null; }
};
export const keepDraft = (id: string, draft: unknown) => { try { sessionStorage.setItem(key(id), JSON.stringify(draft)); } catch { /* Storage is full or off. The draft still lives on the page. */ } };
export const dropDraft = (id: string) => { try { sessionStorage.removeItem(key(id)); } catch { /* as above */ } };

/* Words handed over from another part of the page, waiting for the field they are meant for */
let offered: { id: string; part: object } | null = null;
const fields = new Set<() => void>();

/** Fills a draft from elsewhere, such as an answer from the chat. The field takes it now, or as soon as it is on the page. */
export function offerDraft(id: string, part: object) { offered = { id, part }; fields.forEach((look) => look()); }

/**
 * Something half-written, kept while the person looks elsewhere and through a reload, until this tab closes.
 * Use it only in a component that has `key={id}`, after the page has loaded.
 * `onOffer` runs after another part of the page filled it in.
 */
export function useDraft<Draft extends object>(id: string, start: Draft, onOffer?: () => void) {
  const [draft, setDraft] = useState<Draft>(() => ({ ...start, ...read<Draft>(id) }));
  const change = useCallback((part: Partial<Draft>) => setDraft((before) => { const now = { ...before, ...part }; keepDraft(id, now); return now; }), [id]);
  const look = useEffectEvent(() => {
    if (offered?.id !== id) return;
    change(offered.part as Partial<Draft>); offered = null; onOffer?.();
  });
  useEffect(() => { const mine = () => look(); mine(); fields.add(mine); return () => { fields.delete(mine); }; }, []);
  return [draft, change] as const;
}
