"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useId, useState } from "react";
import type { Schemas } from "@/api/client";
import { queries } from "@/api/queries";
import { useSaveAnswer } from "@/api/use-save-answer";
import { AnswerDialog } from "@/components/answer-dialog";
import { Button } from "@/components/button/button";
import { Icon } from "@/components/icon/icon";
import { Failed } from "@/components/notice/notice";
import { Bone } from "@/components/skeleton/skeleton";
import { useToast } from "@/components/toast/toast";
import { useChatPanel } from "@/features/shell/chat-panel";
import { classes } from "@/lib/classes";
import { routes } from "@/lib/routes";
import styles from "./details.module.css";

/** What an interviewer asks about most, so it should be told the same way twice */
const KNOWN = ["Notice period", "Expected salary", "Experience"];
type Editing = { id: string | null; title: string; text: string };

/** Getting ready for an interview: likely questions, the answers already saved, and what the employer was told */
export function Prepare({ application: a }: { application: Schemas["ApplicationDetail"] }) {
  const likely = useQuery(queries.preparation(a.id)), facts = useQuery(queries.facts()), { ask } = useChatPanel(), toast = useToast();
  const [open, setOpen] = useState<string | null>(null), [editing, setEditing] = useState<Editing | null>(null);
  const saving = useSaveAnswer(() => { setEditing(null); toast.show("Answer saved."); });
  const known = facts.data?.items.filter((fact) => KNOWN.includes(fact.label)) ?? [];

  return (
    <div className={styles.reading}>
      <h3>They’ll probably ask</h3>
      {likely.isError && !likely.data ? <Failed what="The questions" error={likely.error} retrying={likely.isFetching} onRetry={() => likely.refetch()} />
        : !likely.data ? <div className={styles.likely} aria-busy="true">{[0, 1, 2, 3].map((i) => <Bone key={i} height={46} radius={12} />)}</div>
        : <ul className={styles.likely}>{likely.data.questions.map((q) => <Question key={q.question} {...q} open={open === q.question} onToggle={() => setOpen(open === q.question ? null : q.question)} onEdit={() => { saving.reset(); setEditing({ id: q.answerId, title: q.question, text: q.answerText ?? "" }); }} />)}</ul>}
      <div><Button onClick={() => ask(`Help me prepare for ${a.company}`)}>Practise with the agent</Button></div>
      <h3>What they already know</h3>
      <dl className={styles.facts}>
        <div><dt>Résumé</dt><dd>{a.resume ? `${a.resume.formatName}, written for this job` : "Not recorded"}</dd></div>
        {known.map(({ id, label, value, conflict }) => <div key={id}><dt>{label}</dt><dd>{conflict ? <>{value} or {conflict.value}. <Link href={routes.fact(id)}>Settle it first</Link></> : value}</dd></div>)}
      </dl>
      <AnswerDialog fixed heading={editing?.id ? "Change your answer" : "Write an answer"} start={editing} saving={saving.isPending} problem={saving.error?.message} onClose={() => setEditing(null)} onSave={(title, text) => saving.mutate(editing?.id ? { id: editing.id, text } : { id: null, title, text })}>
        <p>The agent can use this on forms too.</p>
      </AnswerDialog>
    </div>
  );
}

function Question({ question, answerText, open, onToggle, onEdit }: { question: string; answerText: string | null; open: boolean; onToggle: () => void; onEdit: () => void }) {
  const id = useId();
  return (
    <li>
      <button type="button" data-fill aria-expanded={open} aria-controls={id} onClick={onToggle}><b>{question}</b><Icon name="right" /></button>
      <div id={id} className={classes(styles.fold, open && styles.unfolded)}>
        <div inert={!open}><p>{answerText ?? "Nothing saved for this yet."}</p><button type="button" className={styles.link} onClick={onEdit}>{answerText ? "Edit this answer" : "Write an answer"}</button></div>
      </div>
    </li>
  );
}
