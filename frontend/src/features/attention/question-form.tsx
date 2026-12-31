"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/button/button";
import { useChatPanel } from "@/features/shell/chat-panel";
import { classes } from "@/lib/classes";
import { useDraft } from "@/lib/use-draft";
import type { Question } from "./decisions";
import styles from "./needs-attention.module.css";
import type { Settle } from "./use-settle";

const wordsIn = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

/** The agent needs an answer, or found two that disagree. */
export function QuestionForm({ decision, next, settle }: { decision: Question; next: string; settle: Settle }) {
  const { title, detail, draft: suggestion, options, conflict, maxWords, factLabel } = decision, id = useId();
  const [problem, setProblem] = useState<string | null>(null), box = useRef<HTMLTextAreaElement>(null);
  // An answer from the chat lands here, ready to read and change
  const [{ text, save }, change] = useDraft(decision.id, { text: suggestion ?? "", save: factLabel !== null }, () => { setProblem(null); box.current?.focus({ preventScroll: true }); });
  const picks = conflict?.map(({ value, source }) => ({ value, from: source.name as string | null })) ?? options.map((value) => ({ value, from: null }));
  const { ask } = useChatPanel(); // its answer comes back into this box
  const words = wordsIn(text), over = maxWords !== null && words > maxWords, long = !picks.length;

  const write = (value: string) => { setProblem(null); change({ text: value }); };
  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    if (!text.trim()) return setProblem(picks.length ? "Pick an answer, or write your own." : "Write an answer first.");
    if (over) return setProblem(`The form takes ${maxWords} words at most. Take out ${words - maxWords}.`);
    settle.send({ action: "answer", text: text.trim(), save });
  };

  // 1 to 3 pick a suggested answer
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      const pick = /^[1-3]$/.test(event.key) && picks[Number(event.key) - 1];
      if (!pick || event.ctrlKey || event.metaKey || event.altKey || (event.target as Element).closest("input, textarea, select, dialog") || document.querySelector("dialog[open]")) return;
      event.preventDefault(); write(pick.value);
    };
    document.addEventListener("keydown", press);
    return () => document.removeEventListener("keydown", press);
  });

  return (
    <form className={styles.item} onSubmit={submit} noValidate>
      <h2 id={`${id}q`}>{title}</h2>
      <p>{detail}</p>
      {picks.length > 0 && (
        <div className={styles.picks} role="group" aria-label={conflict ? "The answers found" : "Suggested answers"}>
          {picks.map(({ value, from }) => <button key={value} type="button" aria-pressed={text === value} onClick={() => write(value)}><b>{value}</b>{from && <span>{from}</span>}</button>)}
        </div>
      )}
      <textarea ref={box} className={classes(styles.answer, long && styles.long)} rows={long ? 6 : 2} value={text} maxLength={5000} onChange={(event) => write(event.target.value)}
        onKeyDown={(event) => { if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && !event.nativeEvent.isComposing) submit(); }}
        placeholder={picks.length ? "Or write your own answer" : "Write your answer"} aria-labelledby={`${id}q`} aria-describedby={`${id}n`} aria-invalid={problem ? true : undefined} />
      <div className={styles.under}>
        <label className={styles.tick}><input type="checkbox" checked={save} onChange={(event) => change({ save: event.target.checked })} />Remember for next time</label>
        {maxWords !== null && <span className={classes(over && styles.wrong)}>{words} of {maxWords} words</span>}
      </div>
      <p id={`${id}n`} className={classes(styles.next, problem && styles.wrong)} role={problem ? "alert" : undefined}>{problem ?? next}</p>
      <div className={styles.actions}><Button type="submit" look="primary" busy={settle.sending === "answer"}>Answer &amp; continue</Button><Button onClick={() => ask("What would you put here?")}>Ask the agent</Button></div>
    </form>
  );
}
