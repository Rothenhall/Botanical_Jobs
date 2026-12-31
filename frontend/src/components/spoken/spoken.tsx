"use client";

import { useLayoutEffect, useRef } from "react";
import { play } from "@/styles/play";
import styles from "./spoken.module.css";

const NEXT_WORD_MS = 50;

/** Something the agent says: it arrives word by word. Give it `key={text}` where the text can change. */
export function Spoken({ children: text }: { children: string }) {
  const words = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    [...words.current!.children].forEach((word, i) => play(word, [{ opacity: 0, transform: "translateY(-12px)", filter: "blur(8px)" }, { opacity: 1, transform: "none", filter: "none" }], "intro", { delay: i * NEXT_WORD_MS }));
  }, []);
  return <span ref={words} className={styles.spoken}>{text.split(" ").flatMap((word, i) => [i ? " " : "", <span key={i}>{word}</span>])}</span>;
}
