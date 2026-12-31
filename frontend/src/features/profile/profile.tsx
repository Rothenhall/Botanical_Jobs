"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { Adder } from "./adder";
import { DocumentList, KnowList, MoreList } from "./lists";
import styles from "./profile.module.css";
import { usePlace, type More } from "./use-place";
import { Windows, type At } from "./windows";

/** What the agent knows, what it may use, and the rules it follows */
export function Profile() {
  const place = usePlace(), [opened, setOpened] = useState<At | null>(null), [fresh, setFresh] = useState<string | null>(null), page = useRef<HTMLDivElement>(null);
  const { fact, closeFact } = place, asked = useMemo<At | null>(() => opened ?? (fact ? { kind: "fact", id: fact } : null), [opened, fact]);
  const close = useCallback(() => { setOpened(null); if (fact) closeFact(); }, [fact, closeFact]);
  // On a phone another panel takes over, with the same buttons. The one that was pressed keeps the focus.
  const setMore = (to: More) => {
    place.setMore(to);
    requestAnimationFrame(() => { if (!document.activeElement || document.activeElement === document.body) [...page.current!.querySelectorAll<HTMLElement>("[data-more-choice] [aria-pressed=true]")].find((it) => it.offsetParent)?.focus({ preventScroll: true }); });
  };
  return (
    <div ref={page} className={styles.profile} data-more={place.more}>
      <Adder onLink={() => place.setMore("links")} onRead={(source) => { setFresh(source.id); if (source.addedFacts || source.conflicts) place.setKnow("facts"); }} onOpen={(id) => setOpened({ kind: "source", id })} />
      <section className={styles.documents} aria-label="Documents" data-panel data-more-choice><DocumentList onMore={setMore} onOpen={setOpened} /></section>
      <section className={styles.know} aria-label="What the agent knows" data-panel><KnowList know={place.know} onKnow={place.setKnow} fresh={fresh} onOpen={setOpened} /></section>
      <section className={styles.more} aria-label="Answers and links" data-panel data-more-choice><MoreList more={place.more} onMore={setMore} onOpen={setOpened} /></section>
      <Windows at={asked} go={setOpened} close={close} />
    </div>
  );
}
