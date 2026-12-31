"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import type { Schemas } from "@/api/client";
import { queries } from "@/api/queries";
import { Button, ButtonLink } from "@/components/button/button";
import { Cover, CoverStack } from "@/components/cover/cover";
import { count, dayInSentence, isAhead, names } from "@/lib/format";
import { routes } from "@/lib/routes";
import { offerDraft } from "@/lib/use-draft";
import { STEP } from "@/styles/motion";
import { play } from "@/styles/play";
import styles from "./chat.module.css";

type Message = Schemas["ChatMessage"];
const WORD_MS = 19, LONGEST_MS = 1_500;
const told = new Set<string>(); // answers that have already arrived word by word

const screens: Record<NonNullable<Message["screen"]>, { href: string; words: string }> = {
  attention: { href: routes.attention, words: "Open Needs Attention" }, pipeline: { href: routes.pipeline, words: "Open Pipeline" }, results: { href: routes.results, words: "Open results" },
  profile: { href: routes.profile, words: "Open your profile" }, preferences: { href: routes.preferences, words: "Open your rules" }, formats: { href: routes.formats, words: "Open your formats" },
};

/** What the person wrote. `arriving` when they have just sent it. */
export function Yours({ text, arriving = false }: { text: string; arriving?: boolean }) {
  const bubble = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { if (arriving) play(bubble.current, [{ opacity: 0, transform: "translateY(14px) scale(0.96)" }, { opacity: 1, transform: "none" }], "message"); }, [arriving]);
  return <div ref={bubble} className={styles.yours} data-question><span className="visually-hidden">You: </span>{text}</div>;
}

const Words = ({ children: text }: { children: string }) => <p>{text.split(/(\s+)/).map((part, i) => (part.trim() ? <span key={i} data-word>{part}</span> : part))}</p>;

/** An answer. A new one arrives word by word, and what goes with it follows the words. */
export function Answer({ message: m, arriving, onAsk, onUse }: { message: Message; arriving: boolean; onAsk: (text: string) => void; onUse: () => void }) {
  const bubble = useRef<HTMLDivElement>(null), { id } = m;
  useLayoutEffect(() => {
    if (!arriving || told.has(id)) return;
    told.add(id);
    const words = bubble.current!.querySelectorAll("[data-word]"), step = Math.min(WORD_MS, LONGEST_MS / (words.length || 1));
    words.forEach((word, i) => play(word, [{ opacity: 0 }, { opacity: 1 }], "hoverIn", { delay: i * step }));
    bubble.current!.querySelectorAll("[data-card]").forEach((card, i) => play(card, [{ opacity: 0, transform: "translateY(10px)", filter: "blur(3px)" }, { opacity: 1, transform: "none", filter: "none" }], "content", { delay: words.length * step + i * STEP * 1_000 }));
  }, [arriving, id]);
  const wide = m.applications.length + m.decisions.length + m.facts.length > 0 || m.comparison;
  return (
    <div ref={bubble} className={styles.answer} data-wide={wide ? true : undefined}>
      <span className="visually-hidden">Your agent: </span>
      {m.text.split(/\n{2,}/).map((paragraph, i) => <Words key={i}>{paragraph}</Words>)}
      {m.comparison && <div className={styles.bars} data-card><p>{m.comparison.title}</p>{m.comparison.bars.map(({ label, percent }, i) => <p key={label}>{label}<b>{percent}%</b><i data-first={i === 0 || undefined} style={{ width: `${percent}%` }} /></p>)}</div>}
      {m.facts.length > 0 && <dl data-card>{m.facts.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
      {m.quote && <blockquote data-card>{m.quote}</blockquote>}
      {m.suggestedAnswer && <Suggested {...m.suggestedAnswer} onUse={onUse} />}
      {m.decisions.map((d) => <Card key={d.id} href={routes.decision(d.id)} picture={<CoverStack ids={d.applications.map((a) => a.id)} />} title={d.title}>{names(d.applications.map((a) => a.company))}</Card>)}
      {m.applications.map((a) => <Card key={a.id} href={routes.application(a.id)} picture={<Cover id={a.id} />} title={a.company}>{a.dueAt && isAhead(a.dueAt) ? `${a.note || a.role}, ${dayInSentence(a.dueAt)}` : a.submittedAt ? `${a.role}, sent ${dayInSentence(a.submittedAt)}` : a.role}</Card>)}
      {m.screen && <div data-card><ButtonLink size="small" href={screens[m.screen].href}>{screens[m.screen].words}</ButtonLink></div>}
      {m.suggestions.map((text) => <button key={text} type="button" data-fill data-card className={styles.suggestion} onClick={() => onAsk(text)}>{text}</button>)}
    </div>
  );
}

const Card = ({ href, picture, title, children }: { href: string; picture: ReactNode; title: string; children: ReactNode }) => (
  <Link data-fill data-card className={styles.card} href={href}>{picture}<span><b>{title}</b>{children}</span></Link>
);

/** An answer for an open question. It goes into the box in Needs Attention; the person still sends it. */
function Suggested({ decisionId, text, onUse }: { decisionId: string; text: string; onUse: () => void }) {
  const router = useRouter(), open = useQuery(queries.decisions({ pageSize: 100 })).data?.items, decision = open?.find((d) => d.id === decisionId);
  // On a phone the chat has to be out of the way first: a field that is covered can't take the focus
  const use = () => { onUse(); router.push(routes.decision(decisionId)); requestAnimationFrame(() => offerDraft(decisionId, { text })); };
  return (
    <>
      <blockquote data-card>{text}</blockquote>
      {open && !decision ? <p className={styles.settled}>This question is already settled.</p>
        : <div data-card><Button size="small" onClick={use}>Use this answer</Button>{decision && decision.applications.length > 1 && <span className={styles.settled}> Goes to {count(decision.applications.length, "application")}</span>}</div>}
    </>
  );
}
