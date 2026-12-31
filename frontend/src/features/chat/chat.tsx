"use client";

import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useEffectEvent, useLayoutEffect, useRef, type FormEvent, type MouseEvent } from "react";
import { queries } from "@/api/queries";
import { Button, IconButton } from "@/components/button/button";
import { CyclingHint } from "@/components/hint/cycling-hint";
import { Failed } from "@/components/notice/notice";
import { Ring } from "@/components/ring/ring";
import { Bone } from "@/components/skeleton/skeleton";
import { Spoken } from "@/components/spoken/spoken";
import { useChatPanel } from "@/features/shell/chat-panel";
import { statusName } from "@/lib/agent-status";
import { useDraft } from "@/lib/use-draft";
import { useSwipe } from "@/lib/use-swipe";
import { timing } from "@/styles/motion";
import styles from "./chat.module.css";
import { Answer, Yours } from "./message";
import { useConversation, type Conversation } from "./use-conversation";
import { useLooking } from "./use-looking";

const matches = (query: string) => window.matchMedia(query).matches;
const DRAFT = "chat", MOST = 4_000;

/** The agent's side panel, on every screen. The conversation goes on when it is closed. */
export function Chat() {
  const { open, question } = useChatPanel(), chat = useConversation(open), looking = useLooking();

  // Another part of the page asked something
  const asked = useRef(0), ask = useEffectEvent((text: string) => chat.send({ text, context: looking.context }));
  useEffect(() => { if (question && question.n !== asked.current) { asked.current = question.n; ask(question.text); } }, [question]);

  return <AnimatePresence initial={false} mode="popLayout">{open && <Panel key="chat" chat={chat} looking={looking} />}</AnimatePresence>;
}

function Panel({ chat, looking: { at, ask, context } }: { chat: Conversation; looking: ReturnType<typeof useLooking> }) {
  const { close, trigger } = useChatPanel(), status = useQuery(queries.agent()).data?.status, name = useQuery(queries.profile()).data?.profile.name.trim().split(" ")[0];
  const [{ text }, write] = useDraft(DRAFT, { text: "" });
  const panel = useRef<HTMLElement>(null), thread = useRef<HTMLDivElement>(null), field = useRef<HTMLTextAreaElement>(null);
  const leave = () => { close(); trigger.current?.focus({ preventScroll: true }); };
  const pull = useSwipe(panel, { axis: "y", can: (way) => way === 1, onSwipe: leave });
  const { items, onItsWay, thinking, notSent } = chat, many = (items?.length ?? 0) + (onItsWay ? 1 : 0);

  useEffect(() => { (matches("(min-width: 821px)") ? field.current : panel.current)?.focus({ preventScroll: true }); }, []);
  // The newest message comes into view, but never so far that the question above a long answer is lost
  useLayoutEffect(() => {
    const box = thread.current!, question = [...box.querySelectorAll<HTMLElement>("[data-question]")].at(-1);
    box.scrollTop = Math.min(box.scrollHeight, question ? question.offsetTop - box.offsetTop - 14 : Infinity);
  }, [many, thinking, notSent]);

  const send = (what: string) => { if (what.trim() && !thinking) chat.send({ text: what.trim(), context }); };
  const submit = (event?: FormEvent) => { event?.preventDefault(); if (!text.trim() || thinking) return; send(text); write({ text: "" }); };
  // Where the chat covers the page, following a link means the person wants to see the page
  const follow = (event: MouseEvent) => { if ((event.target as Element).closest("a") && matches("(max-width: 1000px)")) close(); };
  const phone = matches("(max-width: 699px)"), away = phone ? { opacity: 0, y: 48 } : { opacity: 0, x: 48 };

  return (
    <m.aside ref={panel} id="chat" className={styles.chat} aria-label="Chat with your agent" tabIndex={-1} onClick={follow}
      onKeyDown={(event) => { if (event.key === "Escape" && !event.defaultPrevented) { event.stopPropagation(); leave(); } }}
      initial={away} animate={{ opacity: 1, x: 0, y: 0, transition: timing.chat }} exit={{ ...away, transition: timing.side }}>
      <header onPointerDown={phone ? pull : undefined}>
        <Ring size={42} turning={status === "running"} />
        <div><h2>Your agent</h2><p data-sheen={thinking || undefined}>{thinking ? "Thinking" : status ? statusName[status] : ""}</p></div>
        {Boolean(items?.length) && <IconButton icon="trash" label="Clear the chat" disabled={thinking || chat.clearing} onClick={chat.clear} />}
        <IconButton icon="close" label="Close the chat" onClick={leave} />
      </header>

      <div ref={thread} className={styles.thread} role="log" tabIndex={0} aria-label="Conversation" aria-busy={!items && !chat.messages.isError ? true : undefined}>
        {chat.messages.isError && !items ? <Failed what="The conversation" error={chat.messages.error} retrying={chat.messages.isFetching} onRetry={() => chat.messages.refetch()} />
          : !items ? <div className={styles.loading}><Bone width="64%" height={46} radius={20} /><Bone width="88%" height={92} radius={20} /></div>
          : !many ? <div className={styles.hello}><Ring size={92} turning={status === "running"} /><h3><Spoken key={name}>{name ? `Ask me anything, ${name}` : "Ask me anything"}</Spoken></h3><p>What I’ve sent, what I know about you, or what I’d write on a form. Paste a job link and I’ll apply.</p></div>
          : items.map((message) => (message.from === "you" ? <Yours key={message.id} text={message.text} /> : <Answer key={message.id} message={message} arriving={message.id === chat.latest} onAsk={send} onUse={() => { if (matches("(max-width: 1000px)")) close(); }} />))}
        {onItsWay && <Yours text={onItsWay} arriving />}
        {thinking && <div className={styles.dots} role="img" aria-label="Thinking"><i /><i /><i /></div>}
        {notSent && <div className={styles.notSent} role="alert"><p>Not sent. {notSent.message}</p><Button size="small" icon="again" onClick={chat.again}>Try again</Button></div>}
      </div>

      <div className={styles.suggestions} data-talking={many > 0 || undefined} role="group" aria-label="Suggested questions">{ask.map((question) => <button key={question} type="button" data-fill className={styles.suggestion} aria-disabled={thinking || undefined} onClick={() => send(question)}>{question}</button>)}</div>
      <form onSubmit={submit}>
        <p className={styles.at}>Looking at <b>{at}</b></p>
        <div>
          <textarea ref={field} rows={1} value={text} maxLength={MOST} placeholder=" " aria-label="Message the agent" onChange={(event) => write({ text: event.target.value })}
            onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) submit(event); }} />
          <CyclingHint hints={["Ask, or paste a job link", ...ask, "Remember my notice period is 30 days"]} />
          <IconButton type="submit" icon="send" label="Send" className={styles.send} aria-disabled={thinking || !text.trim() || undefined} />
        </div>
      </form>
    </m.aside>
  );
}
